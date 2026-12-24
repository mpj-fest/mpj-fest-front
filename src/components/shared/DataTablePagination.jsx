import { ChevronLeft, ChevronRight } from "lucide-react";

export default function DataTablePagination({
  page,
  totalPages,
  perPage,
  total,
  onPageChange,
  onPerPageChange,
}) {
  const start = (page - 1) * perPage + 1;
  const end = Math.min(page * perPage, total);

  return (
    <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">
      <div className="flex flex-wrap items-center gap-3">
        <span className="whitespace-nowrap text-sm text-slate-600">
          Tampilkan per halaman:
        </span>
        <select
          aria-label="Jumlah data per halaman"
          value={perPage}
          onChange={(e) => onPerPageChange(Number(e.target.value))}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium outline-none focus:border-emerald-500"
        >
          <option value={10}>10</option>
          <option value={25}>25</option>
          <option value={50}>50</option>
          <option value={100}>100</option>
        </select>
      </div>

      <div className="w-full text-center text-sm text-slate-600 sm:w-auto sm:text-left">
        Menampilkan <strong>{start}</strong> hingga <strong>{end}</strong> dari{" "}
        <strong>{total}</strong> data
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page === 1}
          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 min-h-11 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ChevronLeft size={16} />
          Sebelumnya
        </button>

        <div className="flex items-center gap-1.5">
          {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
            let pageNum;
            if (totalPages <= 5) {
              pageNum = i + 1;
            } else if (page <= 3) {
              pageNum = i + 1;
            } else if (page >= totalPages - 2) {
              pageNum = totalPages - 4 + i;
            } else {
              pageNum = page - 2 + i;
            }

            return (
              <button
                key={pageNum}
                aria-current={page === pageNum ? "page" : undefined}
                onClick={() => onPageChange(pageNum)}
                className={`h-11 w-11 rounded-lg font-semibold transition ${
                  page === pageNum
                    ? "bg-emerald-600 text-white"
                    : "border border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                {pageNum}
              </button>
            );
          })}
        </div>

        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page === totalPages}
          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 min-h-11 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Berikutnya
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
