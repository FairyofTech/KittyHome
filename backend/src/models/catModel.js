import pool from '../config/database.js';
import { recalculatePreferences } from '../services/preferenceService.js';

const catColumns = 'id, name, age, sex, breed, color, description, personality, image_url, status, created_at';

export async function findAvailableCats(filters) {
  const conditions = ['status = $1'];
  const values = ['AVAILABLE'];

  if (filters.name) {
    const pattern = filters.name.replace(/[!%_]/g, '!$&');
    values.push(`%${pattern}%`);
    conditions.push(`name ILIKE $${values.length} ESCAPE '!'`);
  }
  if (filters.breed) {
    values.push(filters.breed);
    conditions.push(`lower(breed) = lower($${values.length})`);
  }
  if (filters.sex !== undefined) {
    values.push(filters.sex);
    conditions.push(`sex = $${values.length}`);
  }
  if (filters.minAge !== undefined) {
    values.push(filters.minAge);
    conditions.push(`age >= $${values.length}`);
  }
  if (filters.maxAge !== undefined) {
    values.push(filters.maxAge);
    conditions.push(`age <= $${values.length}`);
  }

  const result = await pool.query(
    `SELECT ${catColumns} FROM cats WHERE ${conditions.join(' AND ')} ORDER BY id ASC`,
    values,
  );
  return result.rows;
}

export async function findCatById(id) {
  const result = await pool.query(
    `SELECT ${catColumns} FROM cats WHERE id = $1`,
    [id],
  );
  return result.rows[0];
}

export async function createCat(cat) {
  const result = await pool.query(
    `INSERT INTO cats (name, age, sex, breed, color, description, personality, image_url, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING ${catColumns}`,
    [cat.name, cat.age, cat.sex, cat.breed, cat.color, cat.description, cat.personality, cat.image_url, cat.status],
  );
  return result.rows[0];
}

export async function updateCat(id, cat) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    await client.query('LOCK TABLE favorites IN SHARE ROW EXCLUSIVE MODE');

    const previousResult = await client.query(
      'SELECT age, sex, breed FROM cats WHERE id = $1 FOR UPDATE',
      [id],
    );
    const previous = previousResult.rows[0];
    if (!previous) {
      await client.query('ROLLBACK');
      return undefined;
    }

    const relevantChange = previous.age !== cat.age || previous.sex !== cat.sex || previous.breed !== cat.breed;
    const affectedUsers = relevantChange
      ? await client.query('SELECT user_id FROM favorites WHERE cat_id = $1 ORDER BY user_id', [id])
      : { rows: [] };

    const result = await client.query(
      `UPDATE cats SET name = $1, age = $2, sex = $3, breed = $4, color = $5,
       description = $6, personality = $7, image_url = $8, status = $9
       WHERE id = $10 RETURNING ${catColumns}`,
      [cat.name, cat.age, cat.sex, cat.breed, cat.color, cat.description, cat.personality, cat.image_url, cat.status, id],
    );

    for (const user of affectedUsers.rows) {
      await recalculatePreferences(client, user.user_id);
    }

    await client.query('COMMIT');
    return result.rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export async function deleteCat(id) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    await client.query('LOCK TABLE favorites IN SHARE ROW EXCLUSIVE MODE');

    const cat = await client.query('SELECT id FROM cats WHERE id = $1 FOR UPDATE', [id]);
    if (cat.rows.length === 0) {
      await client.query('ROLLBACK');
      return undefined;
    }

    const affectedUsers = await client.query(
      'SELECT user_id FROM favorites WHERE cat_id = $1 ORDER BY user_id',
      [id],
    );
    const result = await client.query('DELETE FROM cats WHERE id = $1 RETURNING id', [id]);

    for (const user of affectedUsers.rows) {
      await recalculatePreferences(client, user.user_id);
    }

    await client.query('COMMIT');
    return result.rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
