import { findFavoriteTraits, savePreferences } from '../models/preferenceModel.js';

function mostFrequent(counts) {
  let winner = null;
  let highest = 0;
  let tied = false;

  for (const [value, count] of counts) {
    if (count > highest) {
      winner = value;
      highest = count;
      tied = false;
    } else if (count === highest) {
      tied = true;
    }
  }

  return tied ? null : winner;
}

export async function recalculatePreferences(client, userId) {
  const favorites = await findFavoriteTraits(client, userId);
  const sexes = new Map();
  const breeds = new Map();
  let minAge = null;
  let maxAge = null;

  for (const cat of favorites) {
    const breed = cat.breed.trim().toLowerCase();
    sexes.set(cat.sex, (sexes.get(cat.sex) || 0) + 1);
    breeds.set(breed, (breeds.get(breed) || 0) + 1);
    minAge = minAge === null ? cat.age : Math.min(minAge, cat.age);
    maxAge = maxAge === null ? cat.age : Math.max(maxAge, cat.age);
  }

  return savePreferences(client, userId, {
    preferred_sex: mostFrequent(sexes),
    min_age: minAge,
    max_age: maxAge,
    preferred_breed: mostFrequent(breeds),
  });
}
