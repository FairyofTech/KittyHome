export function formatAge(age) {
  return `${age} ${Number(age) === 1 ? 'mes' : 'meses'}`
}

export function formatAgeRange(min, max) {
  if (min == null && max == null) return 'Sin preferencia'
  if (min == null) return `Hasta ${formatAge(max)}`
  if (max == null) return `Desde ${formatAge(min)}`
  if (Number(min) === Number(max)) return formatAge(min)
  return `De ${min} a ${max} meses`
}
