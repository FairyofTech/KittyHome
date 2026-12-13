import { findAvailableCats, findCatById, createCat, updateCat, deleteCat } from '../models/catModel.js';

function parseCatId(value) {
  if (!/^\d+$/.test(value)) return null;
  const id = Number(value);
  return Number.isInteger(id) && id > 0 && id <= 2147483647 ? id : null;
}

function validateCat(body, requireStatus) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Envía un objeto JSON con los campos del gatito.' };
  }

  const textFields = ['name', 'breed', 'color', 'description', 'personality', 'image_url'];
  for (const field of textFields) {
    if (typeof body[field] !== 'string' || !body[field].trim()) {
      return { error: `El campo ${field} es obligatorio y debe ser texto no vacío.` };
    }
  }

  const cat = {
    name: body.name.trim(),
    age: body.age,
    sex: body.sex,
    breed: body.breed.trim(),
    color: body.color.trim(),
    description: body.description.trim(),
    personality: body.personality.trim(),
    image_url: body.image_url.trim(),
    status: body.status === undefined && !requireStatus ? 'AVAILABLE' : body.status,
  };

  if ([...cat.name].length > 100 || [...cat.breed].length > 100 || [...cat.color].length > 50) {
    return { error: 'Nombre y raza admiten hasta 100 caracteres; color admite hasta 50.' };
  }
  if (typeof cat.age !== 'number' || !Number.isInteger(cat.age) || cat.age < 0 || cat.age > 2147483647) {
    return { error: 'La edad debe ser un número entero entre 0 y 2147483647 meses.' };
  }
  if (!['MALE', 'FEMALE'].includes(cat.sex)) {
    return { error: 'El sexo debe ser MALE o FEMALE.' };
  }
  if (!['AVAILABLE', 'ADOPTED'].includes(cat.status)) {
    return { error: 'El estado debe ser AVAILABLE o ADOPTED; es obligatorio en PUT.' };
  }

  try {
    const imageUrl = new URL(cat.image_url);
    if (!/^https?:\/\//i.test(cat.image_url) || !['http:', 'https:'].includes(imageUrl.protocol)
        || !imageUrl.hostname || imageUrl.username || imageUrl.password) {
      return { error: 'La fotografía debe tener una URL HTTP o HTTPS válida y sin credenciales.' };
    }
  } catch {
    return { error: 'La fotografía debe tener una URL HTTP o HTTPS válida y sin credenciales.' };
  }

  return { cat };
}

export async function listCats(req, res) {
  const allowedFilters = ['name', 'sex', 'minAge', 'maxAge', 'breed'];
  for (const key of Object.keys(req.query)) {
    if (!allowedFilters.includes(key) || typeof req.query[key] !== 'string') {
      return res.status(400).json({ message: 'Los filtros deben ser conocidos y no pueden repetirse.' });
    }
  }

  const filters = {};
  if (req.query.name !== undefined) {
    filters.name = req.query.name.trim();
    if ([...filters.name].length > 100) {
      return res.status(400).json({ message: 'El filtro de nombre admite hasta 100 caracteres.' });
    }
  }
  if (req.query.breed !== undefined) {
    filters.breed = req.query.breed.trim();
    if ([...filters.breed].length > 100) {
      return res.status(400).json({ message: 'El filtro de raza admite hasta 100 caracteres.' });
    }
  }
  if (req.query.sex !== undefined) {
    if (!['MALE', 'FEMALE'].includes(req.query.sex)) {
      return res.status(400).json({ message: 'El filtro de sexo debe ser MALE o FEMALE.' });
    }
    filters.sex = req.query.sex;
  }
  for (const key of ['minAge', 'maxAge']) {
    if (req.query[key] !== undefined) {
      const value = Number(req.query[key]);
      if (!/^\d+$/.test(req.query[key]) || !Number.isInteger(value) || value > 2147483647) {
        return res.status(400).json({ message: 'Los límites de edad deben ser enteros entre 0 y 2147483647.' });
      }
      filters[key] = value;
    }
  }
  if (filters.minAge !== undefined && filters.maxAge !== undefined && filters.minAge > filters.maxAge) {
    return res.status(400).json({ message: 'La edad mínima no puede superar la edad máxima.' });
  }

  const cats = await findAvailableCats(filters);
  return res.status(200).json({ cats });
}

export async function getCat(req, res) {
  const id = parseCatId(req.params.id);
  if (id === null) {
    return res.status(400).json({ message: 'El ID debe ser un entero positivo válido.' });
  }

  const cat = await findCatById(id);
  if (!cat) return res.status(404).json({ message: 'Gatito no encontrado.' });
  return res.status(200).json({ cat });
}

export async function registerCat(req, res) {
  const result = validateCat(req.body, false);
  if (result.error) return res.status(400).json({ message: result.error });

  const cat = await createCat(result.cat);
  return res.status(201).json({ message: 'Gatito registrado correctamente.', cat });
}

export async function editCat(req, res) {
  const id = parseCatId(req.params.id);
  if (id === null) {
    return res.status(400).json({ message: 'El ID debe ser un entero positivo válido.' });
  }

  const result = validateCat(req.body, true);
  if (result.error) return res.status(400).json({ message: result.error });

  const cat = await updateCat(id, result.cat);
  if (!cat) return res.status(404).json({ message: 'Gatito no encontrado.' });
  return res.status(200).json({ message: 'Gatito actualizado correctamente.', cat });
}

export async function removeCat(req, res) {
  const id = parseCatId(req.params.id);
  if (id === null) {
    return res.status(400).json({ message: 'El ID debe ser un entero positivo válido.' });
  }

  const cat = await deleteCat(id);
  if (!cat) return res.status(404).json({ message: 'Gatito no encontrado.' });
  return res.status(204).end();
}
