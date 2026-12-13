import { findUserById } from '../models/userModel.js';

export async function authMiddleware(req, res, next) {
  if (!Number.isInteger(req.session?.userId) || req.session.userId <= 0) {
    return res.status(401).json({ message: 'Sesión no válida. Inicia sesión.' });
  }

  const user = await findUserById(req.session.userId);

  if (!user) {
    return req.session.destroy((error) => {
      if (error) return next(error);

      res.clearCookie('kittyhome.sid', {
        path: '/',
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
      });
      return res.status(401).json({ message: 'Sesión no válida. Inicia sesión.' });
    });
  }

  req.user = user;
  return next();
}
