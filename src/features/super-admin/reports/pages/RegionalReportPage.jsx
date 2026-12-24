import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { BarChart3, Building2, Download, Globe2, Loader2, Search } from "lucide-react";

import api from "@/lib/axios";
import { downloadRegionalReportXlsx } from "@/utils/regionalReportExcel";

const rupiah = (nilai) => `Rp ${Number(nilai || 0).toLocaleString("id-ID")}`;

const TANPA_REGION = "(tidak diisi)";

/**
 * Rekap per regional dan per pesantren. Nominal diambil dari `total_amount`
 * (sudah memperhitungkan diskon bundling), bukan `lunas × htm`.
 * Bisa diunduh sebagai Excel: ringkasan regional + daftar pondok beserta
 * kegiatan/lomba yang diikuti.
 */
export default function RegionalReportPage() {
  const [tab, setTab] = useState("regional");
  const [q, setQ] = useState("");
  const [region, setRegion] = useState("");
  const [mengunduh, setMengunduh] = useState(false);

  const regional = useQuery({
    queryKey: ["report-regional"],
    queryFn: async () => {
      const res = await api.get("/reports/regional");
      return res.data;
    },
  });

  const pesantren = useQuery({
    queryKey: ["report-institutions", q, region],
    queryFn: async () => {
      const res = await api.get("/reports/institutions", {
        params: { per_page: 200, ...(q ? { q } : {}), ...(region ? { region } : {}) },
      });
      return res.data;
    },
    enabled: tab === "pesantren",
  });

  const barisRegional = regional.data?.data?.regions || [];
  const barisPesantren = pesantren.data?.data || [];
  const totalRegional = regional.data?.data?.total || {};

  const memuat = tab === "regional" ? regional.isLoading : pesantren.isLoading;

  const ambilSemuaPesantren = async () => {
    let halaman = 1;
    let semua = [];

    // Ambil seluruh halaman agar file Excel tidak terpotong 200 baris.
    for (let putaran = 0; putaran < 50; putaran++) {
      const res = await api.get("/reports/institutions", {
        params: {
          per_page: 500,
          page: halaman,
          ...(q ? { q } : {}),
          ...(region ? { region } : {}),
        },
      });
      semua = semua.concat(res.data?.data || []);
      const meta = res.data?.meta;
      if (!meta || halaman >= meta.last_page) break;
      halaman += 1;
    }

    return semua;
  };

  const unduhExcel = async () => {
    setMengunduh(true);
    try {
      const semuaPesantren = await ambilSemuaPesantren();
      await downloadRegionalReportXlsx({
        regions: barisRegional,
        institutions: semuaPesantren,
        region,
        namaFestival: "MPJ Fest",
      });
      toast.success("Laporan regional diunduh sebagai Excel.");
    } catch (err) {
      toast.error("Gagal menyiapkan Excel: " + (err?.response?.data?.message || err?.message || "coba lagi"));
    } finally {
      setMengunduh(false);
    }
  };

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
          <BarChart3 className="h-3.5 w-3.5" /> Rekap
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Rekap regional &amp; pesantren</h1>
        <p className="text-sm text-slate-600">
          Pendaftaran, lomba, dan pendapatan bersih setelah diskon bundling. Klik regional untuk melihat daftar pondoknya.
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
          <>
            <select aria-label="Saring menurut wilayah"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none"
            >
              <option value="">Semua regional</option>
              {barisRegional.map((r) => (
                <option key={r.region} value={r.region}>
                  {r.region}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
              <Search className="h-4 w-4 text-slate-500" />
              <input aria-label="Cari nama / NIP / kota"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Cari nama / NIP / kota"
                className="w-56 bg-transparent text-sm outline-none"
              />
            </div>
          </>
        )}

        <button
          type="button"
          onClick={unduhExcel}
          disabled={mengunduh}
          className="ml-auto inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-50"
        >
          <Download size={15} />
          {mengunduh ? "Menyiapkan Excel…" : "Unduh Excel"}
        </button>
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
                    <tr
                      key={row.region}
                      onClick={() => {
                        setRegion(row.region === TANPA_REGION ? TANPA_REGION : row.region);
                        setTab("pesantren");
                      }}
                      className="cursor-pointer transition hover:bg-emerald-50/40"
                      title="Lihat daftar pondok di regional ini"
                    >
                      <td className="px-4 py-3 font-medium text-emerald-800 underline decoration-emerald-200 underline-offset-4">
                        {row.region}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{row.lembaga}</td>
                      <td className="px-4 py-3 text-slate-600">{row.pendaftaran}</td>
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
                      <td className="px-4 py-3 text-right">{rupiah(totalRegional.pendapatan ?? 0)}</td>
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
                    <th className="px-4 py-3">Kegiatan / Lomba</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {barisPesantren.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-6 text-center text-slate-500">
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
                      <td className="px-4 py-3 text-slate-600">{row.region || TANPA_REGION}</td>
                      <td className="px-4 py-3 text-slate-600">{row.lomba}</td>
                      <td className="px-4 py-3 text-slate-600">{row.lunas}</td>
                      <td className="px-4 py-3 text-right font-semibold text-slate-900">
                        {rupiah(row.pendapatan)}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {(row.kegiatan || []).join(", ") || "-"}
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
