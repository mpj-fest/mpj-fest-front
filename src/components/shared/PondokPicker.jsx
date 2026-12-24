import { useEffect, useRef, useState } from "react";
import { Building2, Loader2, MapPin, School, Search, X } from "lucide-react";

import { searchPesantren } from "@/features/auth/api/pesantrenApi";

/**
 * Pemilih Asal Pondok — pencarian via API publik MPJ (tanpa NIAM).
 * value: { name, region, alamat } | null → onChange(picked | null)
 */
export default function PondokPicker({ value, onChange }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const boxRef = useRef(null);

  useEffect(() => {
    const term = query.trim();
    if (term.length < 3) {
      setResults([]);
      return;
    }

    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        setResults((await searchPesantren(term)) || []);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const onClick = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) {
        setShowResults(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const pick = (p) => {
    onChange(p);
    setQuery("");
    setShowResults(false);
    setResults([]);
  };

  if (value) {
    return (
      <div className="mt-3 flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
            <Building2 size={18} />
          </div>
          <div className="min-w-0">
            <p className="font-bold text-slate-900">{value.name}</p>
            {value.region && (
              <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-emerald-700">
                <MapPin size={11} />
                {value.region}
              </p>
            )}
            {value.alamat && (
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                {value.alamat}
              </p>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => onChange(null)}
          aria-label="Hapus pilihan pondok"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-slate-500 shadow-sm transition hover:text-red-500"
        >
          <X size={14} />
        </button>
      </div>
    );
  }

  return (
    <div ref={boxRef} className="relative mt-3">
      <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
      <input
        aria-label="Cari nama pondok atau pesantren"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setShowResults(true);
        }}
        onFocus={() => setShowResults(true)}
        placeholder="Cari nama pondok/pesantren…"
        className="h-12 w-full rounded-2xl border border-slate-200 bg-white pl-11 pr-4 text-sm shadow-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
      />

      {showResults && query.trim().length >= 3 && (
        <div className="absolute z-20 mt-2 max-h-60 w-full overflow-auto rounded-2xl border border-slate-100 bg-white p-2 shadow-xl">
          {loading ? (
            <p className="flex items-center justify-center gap-2 py-4 text-sm text-slate-500">
              <Loader2 size={14} className="animate-spin" />
              Mencari…
            </p>
          ) : results.length === 0 ? (
            <p className="py-4 text-center text-sm text-slate-500">
              Pondok tidak ditemukan. Kamu bisa kosongkan atau tulis manual
              nanti.
            </p>
          ) : (
            results.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => pick(p)}
                className="flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-emerald-50"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
                  <Building2 size={16} />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-800">{p.name}</p>
                  <p className="text-xs text-slate-500">
                    {p.region || "-"} · {p.alamat || "-"}
                  </p>
                </div>
              </button>
            ))
          )}
        </div>
      )}

      <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
        <School size={12} />
        Data dari database pondok MPJ, tanpa mencantumkan NIAM.
      </p>
    </div>
  );
}
