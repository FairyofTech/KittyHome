import bcrypt from 'bcrypt';
import { createUser, findUserByEmail } from '../models/userModel.js';

export async function register(req, res, next) {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return res.status(400).json({ message: 'Envía un objeto JSON con los campos requeridos.' });
  }

  const { name, email, password, confirmPassword } = req.body;

  if ([name, email, password, confirmPassword].some((value) => typeof value !== 'string')) {
    return res.status(400).json({ message: 'Nombre, correo y contraseñas son obligatorios y deben ser texto.' });
  }

  const normalizedName = name.trim();
  const normalizedEmail = email.trim().toLowerCase();

  if (!normalizedName || [...normalizedName].length > 100) {
    return res.status(400).json({ message: 'El nombre debe tener entre 1 y 100 caracteres.' });
  }

  if ([...normalizedEmail].length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return res.status(400).json({ message: 'Ingresa un correo válido de hasta 150 caracteres.' });
  }

  if (!password.trim() || [...password].length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
    return res.status(400).json({ message: 'La contraseña debe tener al menos 8 caracteres y como máximo 72 bytes UTF-8.' });
  }

  if (password !== confirmPassword) {
    return res.status(400).json({ message: 'Las contraseñas no coinciden.' });
  }

  try {
    const existingUser = await findUserByEmail(normalizedEmail);

    if (existingUser) {
      return res.status(409).json({ message: 'El correo ya está registrado.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await createUser(normalizedName, normalizedEmail, hashedPassword);

    return res.status(201).json({ message: 'Usuario registrado correctamente.', user });
  } catch (error) {
    if (error.code === '23505' && error.constraint === 'users_email_key') {
      return res.status(409).json({ message: 'El correo ya está registrado.' });
    }
    return next(error);
  }
}

export async function login(req, res, next) {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return res.status(400).json({ message: 'Envía un objeto JSON con los campos requeridos.' });
  }

  const { email, password } = req.body;

  if (typeof email !== 'string' || typeof password !== 'string' || !password.trim()) {
    return res.status(400).json({ message: 'Correo y contraseña son obligatorios y deben ser texto.' });
  }

  const normalizedEmail = email.trim().toLowerCase();

  if ([...normalizedEmail].length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return res.status(400).json({ message: 'Ingresa un correo válido de hasta 150 caracteres.' });
  }

  if (Buffer.byteLength(password, 'utf8') > 72) {
    return res.status(400).json({ message: 'La contraseña no puede superar 72 bytes UTF-8.' });
  }

  const user = await findUserByEmail(normalizedEmail);

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: 'Correo o contraseña incorrectos.' });
  }

  return req.session.regenerate((error) => {
    if (error) return next(error);

    req.session.userId = user.id;
    return req.session.save((error) => {
      if (error) {
        return req.session.destroy(() => next(error));
      }

      return res.status(200).json({
        message: 'Sesión iniciada correctamente.',
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
      });
    });
  });
}

export function logout(req, res, next) {
  return req.session.destroy((error) => {
    if (error) return next(error);

    res.clearCookie('kittyhome.sid', {
      path: '/',
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
    });
    return res.status(200).json({ message: 'Sesión cerrada correctamente.' });
  });
}

export function getCurrentUser(req, res) {
  return res.status(200).json({ user: req.user });
}
