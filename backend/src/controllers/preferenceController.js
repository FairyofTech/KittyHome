import { findPreferencesByUser } from '../models/preferenceModel.js';

export async function getPreferences(req, res) {
  const preferences = await findPreferencesByUser(req.user.id);
  return res.status(200).json({
    preferences: preferences || {
      preferred_sex: null,
      min_age: null,
      max_age: null,
      preferred_breed: null,
      updated_at: null,
    },
  });
}
