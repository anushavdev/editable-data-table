import {
  memo,
  startTransition,
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useState
} from 'react';
import { FixedSizeList as List } from 'react-window';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CheckCircle2,
  Database,
  Download,
  Eye,
  FileText,
  Filter,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Trash2,
  X
} from 'lucide-react';
import { TableProvider, useTableStore } from '../context/TableContext';
import { columns, PAGE_SIZE_OPTIONS, ROW_HEIGHT, TABLE_HEIGHT } from '../constants';
import { downloadCsv } from '../utils/csv';
import { compareBySorts, formatCompactNumber, matchesFilters } from '../utils/tableHelpers';

const shellCard =
  'rounded-[30px] border border-white/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(248,250,252,0.96))] shadow-[0_20px_45px_rgba(15,23,42,0.08)] backdrop-blur';
const softButton =
  'inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-teal-300 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-45';
const iconButton =
  'inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-600 transition hover:border-teal-300 hover:text-teal-700 disabled:cursor-not-allowed disabled:opacity-45';
const inputClass =
  'h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-[15px] text-slate-700 outline-none placeholder:text-slate-400 focus:border-teal-300 focus:ring-4 focus:ring-teal-100';

export default function App() {
  return (
    <TableProvider>
      <EditableDataTable />
    </TableProvider>
  );
}

function EditableDataTable() {
  const { state, dispatch } = useTableStore();
  const [sorts, setSorts] = useState([]);
  const [filters, setFilters] = useState({});
  const [usePagination, setUsePagination] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const unsavedCount = Object.keys(state.drafts).length;

  const deferredFilters = useDeferredValue(filters);
  const deferredSorts = useDeferredValue(sorts);

  useEffect(() => {
    const handler = (event) => {
      if (unsavedCount > 0) {
        event.preventDefault();
        event.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [unsavedCount]);

  const rowsWithDrafts = useMemo(
    () => state.rows.map((row) => state.drafts[row.id] ?? row),
    [state.rows, state.drafts]
  );

  const filteredSortedRows = useMemo(() => {
    let result = rowsWithDrafts.filter((row) => matchesFilters(row, deferredFilters, columns));
    if (deferredSorts.length) {
      result = [...result].sort((a, b) => compareBySorts(a, b, deferredSorts));
    }
    return result;
  }, [rowsWithDrafts, deferredFilters, deferredSorts]);

  useEffect(() => {
    setPage(1);
  }, [filters, sorts, pageSize, usePagination]);

  const totalPages = Math.max(1, Math.ceil(filteredSortedRows.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const visibleRows = usePagination
    ? filteredSortedRows.slice((currentPage - 1) * pageSize, currentPage * pageSize)
    : filteredSortedRows;

  const gridTemplateColumns =
    '78px 1.4fr 1.9fr 1.45fr 1fr 1fr 1.1fr 168px';

  const toggleSort = useCallback((key, event) => {
    startTransition(() => {
      setSorts((current) => {
        const existing = current.find((sort) => sort.key === key);
        const others = event.shiftKey ? current.filter((sort) => sort.key !== key) : [];

        if (!existing) return [...others, { key, direction: 'asc' }];
        if (existing.direction === 'asc') return [...others, { key, direction: 'desc' }];
        return others;
      });
    });
  }, []);

  const handleFilterChange = useCallback((key, value) => {
    startTransition(() => {
      setFilters((current) => ({ ...current, [key]: value }));
    });
  }, []);

  const clearFilters = useCallback(() => {
    startTransition(() => setFilters({}));
  }, []);

  const exportCsvRows = useCallback(() => {
    downloadCsv(filteredSortedRows, columns);
  }, [filteredSortedRows]);

  const virtualListData = useMemo(
    () => ({
      rows: visibleRows,
      gridTemplateColumns,
      drafts: state.drafts,
      history: state.history,
      dispatch
    }),
    [visibleRows, gridTemplateColumns, state.drafts, state.history, dispatch]
  );

  const showingFrom = filteredSortedRows.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const showingTo = usePagination
    ? Math.min(currentPage * pageSize, filteredSortedRows.length)
    : filteredSortedRows.length;

  return (
    <main className="mx-auto w-[min(1720px,calc(100vw-32px))] py-6 max-[900px]:w-[min(1720px,calc(100vw-18px))]">
      <section className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.68fr)_repeat(3,minmax(230px,0.62fr))]">
        <div className={`${shellCard} relative overflow-hidden px-8 py-8 lg:px-10 lg:py-9`}>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(45,212,191,0.14),transparent_30%),radial-gradient(circle_at_bottom_left,rgba(59,130,246,0.08),transparent_28%),linear-gradient(135deg,rgba(255,255,255,0.98),rgba(240,253,250,0.92))]" />
          <div className="relative grid items-center gap-8 lg:grid-cols-[minmax(0,1.1fr)_240px]">
            <div>
              <p className="mb-4 text-[12px] font-extrabold uppercase tracking-[0.22em] text-teal-700">
                Data Management Dashboard
              </p>
              <h1 className="max-w-2xl text-[clamp(2.7rem,3.9vw,4.35rem)] font-semibold leading-[0.95] tracking-[-0.07em] text-slate-900">
                Editable Data Table
              </h1>
            </div>

            <HeroIllustration />
          </div>
        </div>

        <StatCard
          icon={<Eye size={28} />}
          iconTone="bg-emerald-50 text-teal-700"
          value={filteredSortedRows.length.toLocaleString()}
          label="Visible rows"
          hint="Rows match current filters"
          valueTone="text-teal-700"
        />
        <StatCard
          icon={<Database size={28} />}
          iconTone="bg-violet-50 text-violet-500"
          value={formatCompactNumber(state.rows.length).toUpperCase()}
          label="Total records"
          hint="Total records in dataset"
          valueTone="text-violet-500"
        />
        <StatCard
          icon={<FileText size={28} />}
          iconTone="bg-orange-50 text-orange-500"
          value={unsavedCount}
          label="Unsaved drafts"
          hint={unsavedCount ? 'Pending local changes' : 'All changes saved'}
          valueTone="text-orange-500"
        />
      </section>

      <section className={`${shellCard} mt-5 p-5`}>
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-teal-700">
              <SlidersHorizontal size={22} />
            </div>
          <div>
            <h2 className="text-[18px] font-semibold text-slate-900">Table controls</h2>
          </div>
          </div>

          <span className="inline-flex items-center rounded-full bg-emerald-50 px-5 py-3 text-sm font-bold text-teal-700">
            {unsavedCount} unsaved row{unsavedCount === 1 ? '' : 's'}
          </span>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-teal-700 to-emerald-500 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_12px_24px_rgba(13,148,136,0.2)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-45"
            onClick={() => dispatch({ type: 'saveAll' })}
            disabled={!unsavedCount}
          >
            <CheckCircle2 size={18} /> Save all changes
          </button>
          <button className={softButton} onClick={() => dispatch({ type: 'discardAll' })} disabled={!unsavedCount}>
            <X size={18} /> Discard all
          </button>
          <button className={softButton} onClick={clearFilters}>
            <Filter size={18} /> Clear filters
          </button>
          <button className={softButton} onClick={exportCsvRows}>
            <Download size={18} /> Export CSV
          </button>
          <button
            className={usePagination ? `${softButton} border-teal-200 bg-teal-50 text-teal-700` : softButton}
            onClick={() => setUsePagination((value) => !value)}
          >
            <SlidersHorizontal size={18} /> Pagination fallback
          </button>
        </div>
      </section>

      <section className={`${shellCard} mt-5 overflow-hidden`}>
        <div className="overflow-x-auto">
          <div className="min-w-[1560px]">
            <div
              className="grid border-b border-slate-200 px-6 py-4 text-[15px] font-semibold text-slate-700"
              style={{ gridTemplateColumns }}
              role="row"
            >
              <div className="flex items-center gap-2">ID <ArrowUpDown size={16} className="text-slate-400" /></div>
              {columns.map((column) => {
                const sort = sorts.find((item) => item.key === column.key);

                return (
                  <button
                    key={column.key}
                    className="flex items-center gap-2 text-left transition hover:text-slate-900"
                    onClick={(event) => toggleSort(column.key, event)}
                    title="Click to sort. Shift-click to add another sort column."
                  >
                    {column.label}
                    {sort?.direction === 'asc' ? (
                      <ArrowUp size={16} className="text-slate-400" />
                    ) : sort?.direction === 'desc' ? (
                      <ArrowDown size={16} className="text-slate-400" />
                    ) : (
                      <ArrowUpDown size={16} className="text-slate-400" />
                    )}
                  </button>
                );
              })}
              <div className="flex items-center justify-start">Actions</div>
            </div>

            <div
              className="grid border-b border-slate-200 bg-slate-50/50 px-6 py-3"
              style={{ gridTemplateColumns }}
            >
              <div className="flex items-center">
                <div className="flex h-10 w-[72px] items-center rounded-2xl border border-slate-200 bg-white px-4 text-slate-500">
                  <Search size={18} />
                </div>
              </div>
              {columns.map((column) => (
                <FilterInput
                  key={column.key}
                  column={column}
                  value={filters[column.key] ?? ''}
                  onChange={handleFilterChange}
                />
              ))}
              <div className="flex items-center text-sm text-slate-500">Use &gt;, &lt;, = for numbers</div>
            </div>

            {visibleRows.length === 0 ? (
              <div className="px-6 py-16 text-center text-slate-500">
                <strong className="mb-2 block text-slate-900">No rows match the current filters.</strong>
                <p>Try clearing filters or relaxing a numeric rule to bring records back into view.</p>
              </div>
            ) : (
              usePagination ? (
                <div>
                  {visibleRows.map((row) => (
                    <MemoizedTableRow
                      key={row.id}
                      row={row}
                      gridTemplateColumns={gridTemplateColumns}
                      isDirty={Boolean(state.drafts[row.id])}
                      canUndo={Boolean(state.history[row.id])}
                      dispatch={dispatch}
                    />
                  ))}
                </div>
              ) : (
                <List
                  height={TABLE_HEIGHT}
                  itemCount={visibleRows.length}
                  itemSize={ROW_HEIGHT}
                  width="100%"
                  itemData={virtualListData}
                >
                  {VirtualRow}
                </List>
              )
            )}

            <div className="flex items-center justify-between gap-4 border-t border-slate-200 px-6 py-4 max-lg:flex-col">
              <div className="flex items-center gap-3 text-[15px] text-slate-600">
                <select
                  className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-slate-700 outline-none focus:border-teal-300"
                  value={pageSize}
                  onChange={(event) => setPageSize(Number(event.target.value))}
                  aria-label="Rows per page"
                >
                  {PAGE_SIZE_OPTIONS.map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
                <span>rows per page</span>
              </div>

              <div className="text-[15px] text-slate-500">
                Showing {showingFrom} to {showingTo} of {filteredSortedRows.length.toLocaleString()} rows
              </div>

              <nav className={`flex items-center gap-2 ${usePagination ? '' : 'opacity-50'}`} aria-label="Pagination">
                <button className={iconButton} onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={currentPage === 1}>
                  <ArrowDown size={16} className="-rotate-90" />
                </button>
                <PageButton active={currentPage === 1} onClick={() => setPage(1)}>
                  1
                </PageButton>
                <PageButton active={currentPage === 2} onClick={() => setPage(2)} disabled={totalPages < 2}>
                  2
                </PageButton>
                <PageButton active={currentPage === 3} onClick={() => setPage(3)} disabled={totalPages < 3}>
                  3
                </PageButton>
                <PageButton disabled>...</PageButton>
                <PageButton onClick={() => setPage(totalPages)}>{totalPages}</PageButton>
                <button
                  className={iconButton}
                  onClick={() => setPage((value) => Math.min(totalPages, value + 1))}
                  disabled={currentPage === totalPages}
                >
                  <ArrowDown size={16} className="rotate-90" />
                </button>
              </nav>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

function VirtualRow({ index, style, data }) {
  const row = data.rows[index];

  return (
    <div style={style}>
      <MemoizedTableRow
        row={row}
        gridTemplateColumns={data.gridTemplateColumns}
        isDirty={Boolean(data.drafts[row.id])}
        canUndo={Boolean(data.history[row.id])}
        dispatch={data.dispatch}
      />
    </div>
  );
}

const MemoizedTableRow = memo(function TableRow({
  row,
  gridTemplateColumns,
  isDirty,
  canUndo,
  dispatch
}) {
  return (
    <div
      className={`grid items-center border-b border-slate-100 px-6 py-3 ${
        isDirty ? 'bg-amber-50/60' : 'bg-white'
      }`}
      style={{ gridTemplateColumns }}
      role="row"
    >
      <div className="text-[15px] font-semibold text-slate-700">#{row.id}</div>
      <EditableCell row={row} column={columns[0]} dispatch={dispatch} />
      <EditableCell row={row} column={columns[1]} dispatch={dispatch} />
      <DepartmentCell row={row} dispatch={dispatch} />
      <EditableCell row={row} column={columns[3]} dispatch={dispatch} />
      <EditableCell row={row} column={columns[4]} dispatch={dispatch} />
      <StatusCell row={row} dispatch={dispatch} />
      <div className="flex items-center gap-2">
        <button
          className={`${iconButton} border-emerald-200 text-teal-700`}
          onClick={() => dispatch({ type: 'saveRow', id: row.id })}
          disabled={!isDirty}
          aria-label={`Save row ${row.id}`}
        >
          <CheckCircle2 size={17} />
        </button>
        <button
          className={`${iconButton} border-rose-200 text-rose-500`}
          onClick={() => dispatch({ type: 'cancelRow', id: row.id })}
          disabled={!isDirty}
          aria-label={`Cancel row ${row.id}`}
        >
          <Trash2 size={17} />
        </button>
        <button
          className={iconButton}
          onClick={() => dispatch({ type: 'undoRow', id: row.id })}
          disabled={!canUndo}
          aria-label={`Undo row ${row.id}`}
        >
          <RotateCcw size={17} />
        </button>
      </div>
    </div>
  );
}, areRowsEqual);

function EditableCell({ row, column, dispatch }) {
  return (
    <div className="pr-4">
      <input
        className={inputClass}
        aria-label={`${column.label} for row ${row.id}`}
        type={column.type === 'number' ? 'number' : 'text'}
        value={formatValueForInput(row[column.key], column.type)}
        onChange={(event) =>
          dispatch({
            type: 'editCell',
            row,
            key: column.key,
            value: column.type === 'number' ? Number(event.target.value) : event.target.value
          })
        }
      />
    </div>
  );
}

function DepartmentCell({ row, dispatch }) {
  const tone = getDepartmentTone(row.department);
  return (
    <div className="pr-4">
      <input
        className={`${inputClass} font-medium ${tone.field}`}
        aria-label={`Department for row ${row.id}`}
        type="text"
        value={row.department}
        onChange={(event) =>
          dispatch({
            type: 'editCell',
            row,
            key: 'department',
            value: event.target.value
          })
        }
      />
    </div>
  );
}

function StatusCell({ row, dispatch }) {
  const tone = getStatusTone(row.status);
  return (
    <div className="pr-4">
      <div className="relative">
        <select
          className={`${inputClass} appearance-none pr-10 font-medium ${tone.field}`}
          aria-label={`Status for row ${row.id}`}
          value={row.status}
          onChange={(event) =>
            dispatch({
              type: 'editCell',
              row,
              key: 'status',
              value: event.target.value
            })
          }
        >
          <option>Active</option>
          <option>Pending</option>
          <option>On Leave</option>
          <option>Inactive</option>
        </select>
        <span className={`pointer-events-none absolute left-4 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full ${tone.dot}`} />
        <ArrowDown size={16} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" />
      </div>
    </div>
  );
}

function FilterInput({ column, value, onChange }) {
  const isStatus = column.key === 'status';
  return (
    <div className="pr-4">
      {isStatus ? (
        <div className="relative">
          <select
            className={`${inputClass} appearance-none pr-10`}
            aria-label={`Filter ${column.label}`}
            value={value}
            onChange={(event) => onChange(column.key, event.target.value)}
          >
            <option value="">Filter Status</option>
            <option value="Active">Active</option>
            <option value="Pending">Pending</option>
            <option value="On Leave">On Leave</option>
            <option value="Inactive">Inactive</option>
          </select>
          <ArrowDown size={16} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" />
        </div>
      ) : (
        <input
          className={inputClass}
          aria-label={`Filter ${column.label}`}
          value={value}
          placeholder={getFilterPlaceholder(column)}
          onChange={(event) => onChange(column.key, event.target.value)}
        />
      )}
    </div>
  );
}

function StatCard({ icon, iconTone, value, label, hint, valueTone, className = '' }) {
  return (
    <div className={`${shellCard} relative min-h-[240px] overflow-hidden p-7 ${className}`}>
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-white via-slate-100 to-transparent" />
      <div className={`mb-6 flex h-15 w-15 items-center justify-center rounded-[24px] ${iconTone}`}>
        {icon}
      </div>
      <div className={`text-[clamp(2.7rem,2.8vw,3.8rem)] font-semibold leading-none tracking-[-0.06em] ${valueTone}`}>
        {value}
      </div>
      <div className="mt-4 text-[12px] font-extrabold uppercase tracking-[0.2em] text-slate-500">
        {label}
      </div>
      <div className="mt-3 max-w-[18ch] text-[15px] leading-6 text-slate-500">{hint}</div>
    </div>
  );
}

function HeroIllustration() {
  return (
    <div className="relative mx-auto flex h-[210px] w-[210px] items-center justify-center">
      <div className="absolute h-[160px] w-[160px] rounded-full border border-teal-100/80 bg-teal-50/20" />
      <div className="absolute h-[204px] w-[204px] rounded-full border border-teal-100/60" />
      <div className="absolute left-7 top-7 h-3 w-3 rounded-full border-2 border-teal-300 bg-white" />
      <div className="absolute right-6 top-11 h-3 w-3 rounded-full border-2 border-teal-300 bg-white" />
      <div className="absolute bottom-8 right-5 h-3 w-3 rounded-full border-2 border-teal-300 bg-white" />
      <div className="absolute left-1/2 top-1 h-9 w-px bg-teal-100" />
      <div className="absolute bottom-6 left-1/2 h-px w-16 -translate-x-1/2 bg-teal-100" />
      <div className="relative rotate-[18deg] rounded-[30px] bg-gradient-to-br from-teal-300 via-cyan-200 to-sky-100 p-3 shadow-[0_24px_50px_rgba(45,212,191,0.26)]">
        <div className="rounded-[26px] border border-white/80 bg-white/95 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
          <div className="mb-4 flex items-center justify-between">
            <div className="h-8 w-8 rounded-xl bg-teal-100" />
            <div className="flex gap-2">
              <span className="h-2 w-8 rounded-full bg-slate-200" />
              <span className="h-2 w-8 rounded-full bg-slate-200" />
            </div>
          </div>
          <div className="space-y-3">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="flex items-center gap-3">
                <span className="h-8 w-8 rounded-lg bg-teal-50" />
                <span className="h-2 w-16 rounded-full bg-slate-200" />
                <span className="h-2 w-10 rounded-full bg-teal-300" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}


function PageButton({ active = false, children, ...props }) {
  return (
    <button
      className={`inline-flex h-11 min-w-11 items-center justify-center rounded-2xl border px-4 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-45 ${
        active
          ? 'border-teal-700 bg-gradient-to-r from-teal-700 to-emerald-500 text-white shadow-[0_10px_20px_rgba(13,148,136,0.2)]'
          : 'border-slate-200 bg-white text-slate-700 hover:border-teal-300'
      }`}
      {...props}
    >
      {children}
    </button>
  );
}

function areRowsEqual(previousProps, nextProps) {
  return (
    previousProps.row === nextProps.row &&
    previousProps.gridTemplateColumns === nextProps.gridTemplateColumns &&
    previousProps.isDirty === nextProps.isDirty &&
    previousProps.canUndo === nextProps.canUndo &&
    previousProps.dispatch === nextProps.dispatch
  );
}

function getFilterPlaceholder(column) {
  if (column.type === 'number') return 'e.g. >50000';
  if (column.key === 'name') return 'Filter Name';
  if (column.key === 'email') return 'Filter Email';
  if (column.key === 'department') return 'Filter Department';
  return `Filter ${column.label}`;
}

function getDepartmentTone(value) {
  const tones = {
    Engineering: {
      field: 'border-emerald-100 bg-emerald-50 text-teal-700'
    },
    Sales: {
      field: 'border-violet-100 bg-violet-50 text-violet-500'
    },
    Finance: {
      field: 'border-blue-100 bg-blue-50 text-blue-600'
    },
    Support: {
      field: 'border-rose-100 bg-rose-50 text-rose-500'
    },
    Design: {
      field: 'border-amber-100 bg-amber-50 text-amber-600'
    },
    Marketing: {
      field: 'border-cyan-100 bg-cyan-50 text-cyan-700'
    }
  };

  return tones[value] ?? { field: 'border-slate-200 bg-slate-50 text-slate-700' };
}

function getStatusTone(value) {
  const tones = {
    Active: {
      field: 'border-emerald-100 bg-emerald-50 pl-9 text-emerald-700',
      dot: 'bg-emerald-500'
    },
    Pending: {
      field: 'border-amber-100 bg-amber-50 pl-9 text-amber-600',
      dot: 'bg-amber-500'
    },
    'On Leave': {
      field: 'border-blue-100 bg-blue-50 pl-9 text-blue-600',
      dot: 'bg-blue-500'
    },
    Inactive: {
      field: 'border-slate-200 bg-slate-100 pl-9 text-slate-500',
      dot: 'bg-slate-400'
    }
  };

  return tones[value] ?? { field: 'border-slate-200 bg-slate-50 pl-9 text-slate-700', dot: 'bg-slate-400' };
}

function formatValueForInput(value, type) {
  if (type === 'number') {
    return Number(value).toLocaleString('en-US').replaceAll(',', '');
  }
  return value;
}
