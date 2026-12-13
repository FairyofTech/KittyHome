import pool from '../config/database.js';
import { recalculatePreferences } from '../services/preferenceService.js';

const catColumns = 'id, name, age, sex, breed, color, description, personality, image_url, status, created_at';

export async function findFavoritesByUser(userId) {
  const result = await pool.query(
    `SELECT f.id AS favorite_id, f.created_at AS added_at,
     c.id, c.name, c.age, c.sex, c.breed, c.color,
     c.description, c.personality, c.image_url, c.status, c.created_at
     FROM favorites f
     JOIN cats c ON c.id = f.cat_id
     WHERE f.user_id = $1
     ORDER BY f.created_at DESC, f.id DESC`,
    [userId],
  );

  return result.rows.map(({ favorite_id, added_at, ...cat }) => ({
    id: favorite_id,
    added_at,
    cat,
  }));
}

export async function createFavorite(userId, catId) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    await client.query('LOCK TABLE favorites IN SHARE ROW EXCLUSIVE MODE');

    const catResult = await client.query(
      `SELECT ${catColumns} FROM cats WHERE id = $1 FOR UPDATE`,
      [catId],
    );
    const cat = catResult.rows[0];

    if (!cat) {
      await client.query('ROLLBACK');
      return { error: 'not_found' };
    }
    if (cat.status !== 'AVAILABLE') {
      await client.query('ROLLBACK');
      return { error: 'not_available' };
    }

    const result = await client.query(
      `INSERT INTO favorites (user_id, cat_id)
       VALUES ($1, $2)
       ON CONFLICT (user_id, cat_id) DO NOTHING
       RETURNING id, created_at AS added_at`,
      [userId, catId],
    );

    if (result.rows.length === 0) {
      await client.query('ROLLBACK');
      return { error: 'duplicate' };
    }

    await recalculatePreferences(client, userId);
    await client.query('COMMIT');
    return { favorite: { ...result.rows[0], cat } };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export async function deleteFavorite(userId, catId) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    await client.query('LOCK TABLE favorites IN SHARE ROW EXCLUSIVE MODE');

    const result = await client.query(
      'DELETE FROM favorites WHERE user_id = $1 AND cat_id = $2 RETURNING id',
      [userId, catId],
    );

    if (result.rows.length === 0) {
      await client.query('ROLLBACK');
      return undefined;
    }

    await recalculatePreferences(client, userId);
    await client.query('COMMIT');
    return result.rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
