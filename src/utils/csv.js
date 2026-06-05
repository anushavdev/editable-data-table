export function downloadCsv(rows, csvColumns) {
  const header = ['id', ...csvColumns.map((column) => column.key)];
  const csv = [header.join(',')]
    .concat(rows.map((row) => header.map((key) => escapeCsv(row[key])).join(',')))
    .join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'editable-table-export.csv';
  anchor.click();
  URL.revokeObjectURL(url);
}

function escapeCsv(value) {
  const stringValue = String(value ?? '');
  return /[",\n]/.test(stringValue) ? `"${stringValue.replaceAll('"', '""')}"` : stringValue;
}
