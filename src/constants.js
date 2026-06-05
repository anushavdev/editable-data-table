export const ROW_HEIGHT = 54;
export const TABLE_HEIGHT = 590;
export const PAGE_SIZE_OPTIONS = [25, 50, 100, 250];

export const columns = [
  { key: 'name', label: 'Name', type: 'text', width: '1.35fr' },
  { key: 'email', label: 'Email', type: 'text', width: '1.8fr' },
  { key: 'department', label: 'Department', type: 'text', width: '1fr' },
  { key: 'salary', label: 'Salary', type: 'number', width: '0.85fr' },
  { key: 'quantity', label: 'Quantity', type: 'number', width: '0.7fr' },
  { key: 'status', label: 'Status', type: 'text', width: '0.8fr' }
];

export const departments = ['Engineering', 'Sales', 'Finance', 'Support', 'Design', 'Marketing'];
export const statuses = ['Active', 'Pending', 'On Leave', 'Inactive'];
