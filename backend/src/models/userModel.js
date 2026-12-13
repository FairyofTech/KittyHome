import pool from '../config/database.js';

export async function findUserByEmail(email) {
  const result = await pool.query(
    'SELECT id, name, email, password, role FROM users WHERE email = $1',
    [email],
  );
  return result.rows[0];
}

export async function createUser(name, email, hashedPassword) {
  const result = await pool.query(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role`,
    [name, email, hashedPassword, 'USER'],
  );
  return result.rows[0];
}

export async function findUserById(id) {
  const result = await pool.query(
    'SELECT id, name, email, role FROM users WHERE id = $1',
    [id],
  );
  return result.rows[0];
}
