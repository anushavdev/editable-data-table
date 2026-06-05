export function matchesFilters(row, filters, columns) {
  return columns.every((column) => {
    const rawFilter = String(filters[column.key] ?? '').trim();
    if (!rawFilter) return true;

    const value = row[column.key];
    if (column.type === 'number') return numberFilter(Number(value), rawFilter);

    return String(value).toLowerCase().includes(rawFilter.toLowerCase());
  });
}

export function numberFilter(value, filter) {
  const match = filter.match(/^(>=|<=|>|<|=)?\s*(-?\d+(?:\.\d+)?)$/);
  if (!match) return String(value).includes(filter);

  const operator = match[1] ?? '=';
  const target = Number(match[2]);

  if (operator === '>') return value > target;
  if (operator === '<') return value < target;
  if (operator === '>=') return value >= target;
  if (operator === '<=') return value <= target;
  return value === target;
}

export function compareBySorts(a, b, sorts) {
  for (const sort of sorts) {
    const left = a[sort.key];
    const right = b[sort.key];
    const direction = sort.direction === 'asc' ? 1 : -1;

    if (typeof left === 'number' && typeof right === 'number') {
      if (left !== right) return (left - right) * direction;
    } else {
      const result = String(left).localeCompare(String(right), undefined, {
        numeric: true,
        sensitivity: 'base'
      });

      if (result !== 0) return result * direction;
    }
  }

  return a.id - b.id;
}

export function formatCompactNumber(value) {
  return new Intl.NumberFormat(undefined, {
    notation: 'compact',
    maximumFractionDigits: 1
  }).format(value);
}
