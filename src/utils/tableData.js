import { departments, statuses } from '../constants';

export function createRows(count = 12000) {
  return Array.from({ length: count }, (_, index) => {
    const id = index + 1;
    const department = departments[index % departments.length];

    return {
      id,
      name: `Employee ${id}`,
      email: `employee.${id}@example.com`,
      department,
      salary: 42000 + ((index * 1379) % 98000),
      quantity: 1 + ((index * 17) % 900),
      status: statuses[index % statuses.length]
    };
  });
}

export function omitKey(obj, key) {
  const copy = { ...obj };
  delete copy[key];
  return copy;
}
