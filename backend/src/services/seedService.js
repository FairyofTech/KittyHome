import 'dotenv/config';
import bcrypt from 'bcrypt';
import pool from '../config/database.js';

async function seedAdmin() {
  const name = process.env.ADMIN_NAME?.trim();
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!name || !email || !password || !password.trim()) {
    throw new Error('Definir ADMIN_NAME, ADMIN_EMAIL y ADMIN_PASSWORD en backend/.env.');
  }

  if (Buffer.byteLength(password, 'utf8') > 72) {
    throw new Error('ADMIN_PASSWORD debe tener como máximo 72 bytes UTF-8.');
  }

  const existingUser = await pool.query(
    'SELECT role FROM users WHERE email = $1',
    [email],
  );

  if (existingUser.rows.length > 0) {
    if (existingUser.rows[0].role !== 'ADMIN') {
      throw new Error('El correo configurado pertenece a un usuario que no es ADMIN.');
    }

    console.log('El administrador ya existe. No se modificaron sus datos.');
    return;
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const result = await pool.query(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (email) DO NOTHING
     RETURNING id`,
    [name, email, hashedPassword, 'ADMIN'],
  );

  if (result.rows.length === 0) {
    const user = await pool.query(
      'SELECT role FROM users WHERE email = $1',
      [email],
    );

    if (user.rows[0]?.role !== 'ADMIN') {
      throw new Error('No se pudo crear el administrador con el correo configurado.');
    }

    console.log('El administrador ya existe. No se modificaron sus datos.');
    return;
  }

  console.log('Administrador inicial creado correctamente.');
}

try {
  await seedAdmin();
} catch (error) {
  if (error.code) {
    console.error('No se pudo inicializar el administrador. Verificar la conexión y las tablas.');
  } else {
    console.error(error.message);
  }
  process.exitCode = 1;
} finally {
  await pool.end();
}
