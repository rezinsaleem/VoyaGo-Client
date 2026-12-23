import { useMemo, useState } from 'react';
import { FaSearch, FaSort, FaSortDown, FaSortUp } from 'react-icons/fa';

export interface Column<T> {
  key: string;
  header: string;
  render: (row: T) => React.ReactNode;
  /** Makes the column sortable. */
  sort?: (a: T, b: T) => number;
  className?: string;
}

interface Props<T> {
  label: string;
  rows: T[];
  columns: Column<T>[];
  rowKey: (row: T) => string;
  pageSize?: number;
  loading?: boolean;
  empty: React.ReactNode;
  search?: { placeholder: string; match: (row: T, query: string) => boolean };
}

/** A painted, sortable, searchable, paginated table for the admin desk. */
export default function DataTable<T>({
  label,
  rows,
  columns,
  rowKey,
  pageSize = 8,
  loading,
  empty,
  search,
}: Props<T>) {
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<{ key: string; dir: 1 | -1 } | null>(null);
  const [page, setPage] = useState(1);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = search && q ? rows.filter((r) => search.match(r, q)) : rows;
    const col = sortBy && columns.find((c) => c.key === sortBy.key);
    return col?.sort ? [...filtered].sort((a, b) => col.sort!(a, b) * sortBy!.dir) : filtered;
  }, [rows, query, search, sortBy, columns]);

  const pages = Math.max(1, Math.ceil(visible.length / pageSize));
  const current = Math.min(page, pages);
  const shown = visible.slice((current - 1) * pageSize, current * pageSize);

  const toggleSort = (key: string) => {
    setSortBy((s) => (s?.key === key ? (s.dir === 1 ? { key, dir: -1 } : null) : { key, dir: 1 }));
    setPage(1);
  };

  return (
    <div>
      {search && (
        <label className="mb-4 flex max-w-md items-center gap-3 border-[3px] border-tar bg-chalk px-3">
          <FaSearch aria-hidden className="text-tar/60" />
          <span className="sr-only">Search {label}</span>
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder={search.placeholder}
            className="w-full bg-transparent py-2.5 focus:outline-none"
          />
        </label>
      )}

      <div className="panel overflow-x-auto">
        <table className="w-full min-w-[40rem] border-collapse text-left">
          <caption className="sr-only">{label}</caption>
          <thead>
            <tr className="border-b-[3px] border-tar bg-chalk-deep">
              {columns.map((c) => {
                const dir = sortBy?.key === c.key ? sortBy.dir : 0;
                return (
                  <th
                    key={c.key}
                    scope="col"
                    aria-sort={
                      dir === 1
                        ? 'ascending'
                        : dir === -1
                          ? 'descending'
                          : c.sort
                            ? 'none'
                            : undefined
                    }
                    className={`field-label px-4 pb-2 pt-3 ${c.className ?? ''}`}
                  >
                    {c.sort ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(c.key)}
                        className="inline-flex items-center gap-1.5 uppercase hover:text-tar"
                      >
                        {c.header}
                        {dir === 1 ? (
                          <FaSortUp aria-hidden />
                        ) : dir === -1 ? (
                          <FaSortDown aria-hidden />
                        ) : (
                          <FaSort aria-hidden className="opacity-40" />
                        )}
                      </button>
                    ) : (
                      c.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              [0, 1, 2].map((i) => (
                <tr key={i} className="border-b-2 border-tar/10">
                  <td colSpan={columns.length} className="px-4 py-3">
                    <div className="h-6 animate-pulse bg-chalk-deep motion-reduce:animate-none" />
                  </td>
                </tr>
              ))
            ) : shown.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-10 text-center text-tar/70">
                  {query ? `Nothing matches "${query}".` : empty}
                </td>
              </tr>
            ) : (
              shown.map((row) => (
                <tr
                  key={rowKey(row)}
                  className="border-b-2 border-tar/10 last:border-b-0 hover:bg-chalk-deep/60"
                >
                  {columns.map((c) => (
                    <td key={c.key} className={`px-4 py-3 align-middle ${c.className ?? ''}`}>
                      {c.render(row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <nav aria-label={`${label} pages`} className="mt-4 flex items-center justify-between gap-4">
          <p className="figures text-sm text-tar/70">
            {(current - 1) * pageSize + 1}–{Math.min(current * pageSize, visible.length)} of{' '}
            {visible.length}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Previous page"
              disabled={current <= 1}
              onClick={() => setPage(current - 1)}
              className="letter border-[3px] border-tar px-3 pt-1 text-letter-xs hover:bg-marigold disabled:opacity-40 disabled:hover:bg-transparent"
            >
              Prev
            </button>
            <span className="figures px-2 text-sm">
              {current} / {pages}
            </span>
            <button
              type="button"
              aria-label="Next page"
              disabled={current >= pages}
              onClick={() => setPage(current + 1)}
              className="letter border-[3px] border-tar px-3 pt-1 text-letter-xs hover:bg-marigold disabled:opacity-40 disabled:hover:bg-transparent"
            >
              Next
            </button>
          </div>
        </nav>
      )}
    </div>
  );
}
