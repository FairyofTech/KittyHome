export function adminMiddleware(req, res, next) {
  if (req.user.role !== 'ADMIN') {
    return res.status(403).json({ message: 'Se requiere un usuario ADMIN para esta operación.' });
  }
  return next();
}
