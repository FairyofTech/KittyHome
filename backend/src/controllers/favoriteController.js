import { findFavoritesByUser, createFavorite, deleteFavorite } from '../models/favoriteModel.js';

export async function listFavorites(req, res) {
  const favorites = await findFavoritesByUser(req.user.id);
  return res.status(200).json({ favorites });
}

export async function addFavorite(req, res) {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return res.status(400).json({ message: 'Envía un objeto JSON con catId.' });
  }

  const { catId } = req.body;
  if (typeof catId !== 'number' || !Number.isInteger(catId) || catId < 1 || catId > 2147483647) {
    return res.status(400).json({ message: 'catId debe ser un número entero entre 1 y 2147483647.' });
  }

  const result = await createFavorite(req.user.id, catId);

  if (result.error === 'not_found') {
    return res.status(404).json({ message: 'Gatito no encontrado.' });
  }
  if (result.error === 'not_available') {
    return res.status(409).json({ message: 'El gatito no está disponible para adopción.' });
  }
  if (result.error === 'duplicate') {
    return res.status(409).json({ message: 'El gatito ya está en tus favoritos.' });
  }

  return res.status(201).json({ message: 'Gatito agregado a favoritos.', favorite: result.favorite });
}

export async function removeFavorite(req, res) {
  const value = req.params.catId;
  const catId = Number(value);

  if (!/^\d+$/.test(value) || !Number.isInteger(catId) || catId < 1 || catId > 2147483647) {
    return res.status(400).json({ message: 'catId debe ser un entero positivo válido.' });
  }

  const favorite = await deleteFavorite(req.user.id, catId);
  if (!favorite) {
    return res.status(404).json({ message: 'Favorito no encontrado para este usuario.' });
  }

  return res.status(204).end();
}
