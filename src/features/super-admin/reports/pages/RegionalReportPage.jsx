import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { BarChart3, Building2, Globe2, Loader2, Search } from "lucide-react";

import api from "@/lib/axios";

const rupiah = (nilai) => `Rp ${Number(nilai || 0).toLocaleString("id-ID")}`;

/**
 * Rekap per regional dan per pesantren. Nominal diambil dari `total_amount`
 * (sudah memperhitungkan diskon bundling), bukan `lunas × htm`.
 */
export default function RegionalReportPage() {
  const [tab, setTab] = useState("regional");
  const [q, setQ] = useState("");

  const regional = useQuery({
    queryKey: ["report-regional"],
    queryFn: async () => {
      const res = await api.get("/reports/regional");
      return res.data;
    },
    enabled: tab === "regional",
  });

  const pesantren = useQuery({
    queryKey: ["report-institutions", q],
    queryFn: async () => {
      const res = await api.get("/reports/institutions", {
        params: { per_page: 100, ...(q ? { q } : {}) },
      });
      return res.data;
    },
    enabled: tab === "pesantren",
  });

  const barisRegional = regional.data?.data?.regions || [];
  const barisPesantren = pesantren.data?.data || [];
  const totalRegional = regional.data?.data?.total || {};

  const memuat = tab === "regional" ? regional.isLoading : pesantren.isLoading;

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
          <BarChart3 className="h-3.5 w-3.5" /> Rekap
        </div>
        <h1 className="text-2xl font-bold text-slate-900">
          Rekap regional &amp; pesantren
        </h1>
        <p className="text-sm text-slate-600">
          Pendaftaran, lomba, dan pendapatan bersih setelah diskon bundling.
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setTab("regional")}
          className={[
            "inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition",
            tab === "regional"
              ? "bg-emerald-600 text-white"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
          ].join(" ")}
        >
          <Globe2 className="h-4 w-4" /> Per regional
        </button>
        <button
          type="button"
          onClick={() => setTab("pesantren")}
          className={[
            "inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition",
            tab === "pesantren"
              ? "bg-emerald-600 text-white"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
          ].join(" ")}
        >
          <Building2 className="h-4 w-4" /> Per pesantren
        </button>

        {tab === "pesantren" && (
          <div className="ml-auto flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari nama / NIP / kota"
              className="w-56 bg-transparent text-sm outline-none"
            />
          </div>
        )}
      </div>

      {memuat ? (
        <p className="flex items-center gap-2 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" /> Memuat rekap…
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[560px] text-sm">
            {tab === "regional" ? (
              <>
                <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Regional</th>
                    <th className="px-4 py-3">Lembaga</th>
                    <th className="px-4 py-3">Pendaftaran</th>
                    <th className="px-4 py-3 text-right">Pendapatan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {barisRegional.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-4 py-6 text-center text-slate-500">
                        Belum ada data regional.
                      </td>
                    </tr>
                  )}
                  {barisRegional.map((row) => (
                    <tr key={row.region}>
                      <td className="px-4 py-3 font-medium text-slate-800">
                        {row.region}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{row.lembaga}</td>
                      <td className="px-4 py-3 text-slate-600">
                        {row.pendaftaran}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-slate-900">
                        {rupiah(row.pendapatan)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                {barisRegional.length > 0 && (
                  <tfoot className="bg-slate-50 text-sm font-semibold text-slate-900">
                    <tr>
                      <td className="px-4 py-3" colSpan={2}>
                        Total
                      </td>
                      <td className="px-4 py-3">{totalRegional.pendaftaran ?? "-"}</td>
                      <td className="px-4 py-3 text-right">
                        {rupiah(totalRegional.pendapatan ?? 0)}
                      </td>
                    </tr>
                  </tfoot>
                )}
              </>
            ) : (
              <>
                <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Pesantren</th>
                    <th className="px-4 py-3">Regional</th>
                    <th className="px-4 py-3">Lomba</th>
                    <th className="px-4 py-3">Lunas</th>
                    <th className="px-4 py-3 text-right">Pendapatan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {barisPesantren.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-4 py-6 text-center text-slate-500">
                        Tidak ada pesantren pada filter ini.
                      </td>
                    </tr>
                  )}
                  {barisPesantren.map((row) => (
                    <tr key={row.institution_id}>
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-800">{row.nama}</div>
                        <div className="text-xs text-slate-500">
                          {row.nip || "-"} · {row.kota || "-"}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {row.region || "(tidak diisi)"}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{row.lomba}</td>
                      <td className="px-4 py-3 text-slate-600">{row.lunas}</td>
                      <td className="px-4 py-3 text-right font-semibold text-slate-900">
                        {rupiah(row.pendapatan)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </>
            )}
          </table>
        </div>
      )}
    </div>
  );
}
