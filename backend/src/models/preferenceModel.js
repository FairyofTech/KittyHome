import pool from '../config/database.js';

export async function findPreferencesByUser(userId) {
  const result = await pool.query(
    `SELECT preferred_sex, min_age, max_age, preferred_breed, updated_at
     FROM user_preferences WHERE user_id = $1`,
    [userId],
  );
  return result.rows[0];
}

export async function findFavoriteTraits(client, userId) {
  const result = await client.query(
    `SELECT c.sex, c.breed, c.age
     FROM favorites f JOIN cats c ON c.id = f.cat_id
     WHERE f.user_id = $1`,
    [userId],
  );
  return result.rows;
}

export async function savePreferences(client, userId, preferences) {
  const result = await client.query(
    `INSERT INTO user_preferences
     (user_id, preferred_sex, min_age, max_age, preferred_breed, updated_at)
     VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP)
     ON CONFLICT (user_id) DO UPDATE SET
       preferred_sex = EXCLUDED.preferred_sex,
       min_age = EXCLUDED.min_age,
       max_age = EXCLUDED.max_age,
       preferred_breed = EXCLUDED.preferred_breed,
       updated_at = EXCLUDED.updated_at
     RETURNING preferred_sex, min_age, max_age, preferred_breed, updated_at`,
    [userId, preferences.preferred_sex, preferences.min_age, preferences.max_age, preferences.preferred_breed],
  );
  return result.rows[0];
}
