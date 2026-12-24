import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { KeyRound, RefreshCw, Copy, Check, ShieldAlert, MessageCircle } from "lucide-react";
import { toast } from "sonner";

import { passwordResetApi } from "../api/passwordResetApi";
import LoadingState from "@/components/shared/LoadingState";
import ListEmpty from "@/components/shared/ListEmpty";

/**
 * Antrean "lupa sandi".
 *
 * Aplikasi ini tidak punya kanal email maupun WhatsApp otomatis, jadi
 * permintaan peserta tidak bisa diproses mesin. Panitia menyetel sandi baru
 * di sini (server yang mengacak), lalu meneruskannya sendiri ke peserta.
 */
export default function PasswordResetsPage() {
  const [filter, setFilter] = useState("pending");
  const [sandiBaru, setSandiBaru] = useState(null);
  const [tersalin, setTersalin] = useState(false);

  const queryClient = useQueryClient();

  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: ["password-resets", filter],
    queryFn: () => passwordResetApi.list(filter),
  });

  const selesaikan = useMutation({
    mutationFn: ({ id, action }) => passwordResetApi.resolve(id, { action }),
    onSuccess: (res, vars) => {
      if (vars.action === "selesai" && res?.data?.sandi_baru) {
        setSandiBaru(res.data);
        setTersalin(false);
      } else {
        toast.success(res?.message || "Pengajuan ditolak.");
      }

      queryClient.invalidateQueries({ queryKey: ["password-resets"] });
    },
    onError: (err) =>
      toast.error(err?.response?.data?.message || "Gagal memproses permintaan."),
  });

  const daftar = data?.data || [];
  const jumlah = data?.jumlah || {};

  const salin = async () => {
    try {
      await navigator.clipboard.writeText(sandiBaru.sandi_baru);
      setTersalin(true);
    } catch {
      toast.error("Gagal menyalin, catat sandinya secara manual.");
    }
  };

  const tombolKecil =
    "rounded-xl px-3 py-2 text-xs font-semibold transition disabled:opacity-50";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
            <KeyRound size={22} className="text-[#2a7d4b]" />
            Permintaan Setel Ulang Sandi
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Peserta yang lupa sandi mengajukan lewat halaman <em>Lupa Sandi</em>. Karena
            belum ada email/WhatsApp otomatis, Anda menyetel sandinya di sini lalu
            meneruskannya sendiri.
          </p>
        </div>

        <div className="flex gap-2">
          <select aria-label="Saring menurut status"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="h-11 rounded-2xl border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="pending">Menunggu ({jumlah.pending ?? 0})</option>
            <option value="selesai">Selesai ({jumlah.selesai ?? 0})</option>
            <option value="ditolak">Ditolak ({jumlah.ditolak ?? 0})</option>
            <option value="">Semua</option>
          </select>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw size={15} className={isFetching ? "animate-spin" : ""} />
            Muat ulang
          </button>
        </div>
      </div>

      {/* Sandi baru — ditampilkan sekali */}
      {sandiBaru && (
        <div className="rounded-2xl border border-[#e4b93a]/50 bg-[#fdf8ea] p-5">
          <p className="flex items-center gap-2 text-sm font-bold text-slate-800">
            <ShieldAlert size={16} className="text-[#c88f1e]" />
            Sandi baru untuk {sandiBaru.nama}
          </p>

          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Sandi ini hanya tampil sekali. Salin dan kirim sekarang
            {sandiBaru.whatsapp ? ` ke WhatsApp ${sandiBaru.whatsapp}` : " ke peserta"},
            lalu tutup panel ini.
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <code className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 font-mono text-sm font-bold tracking-wider text-slate-800">
              {sandiBaru.sandi_baru}
            </code>

            <button
              type="button"
              onClick={salin}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] px-4 py-2.5 text-sm font-semibold text-white"
            >
              {tersalin ? <Check size={15} /> : <Copy size={15} />}
              {tersalin ? "Tersalin" : "Salin sandi"}
            </button>

            {sandiBaru.whatsapp && (
              <a
                href={`https://wa.me/${String(sandiBaru.whatsapp).replace(/[^0-9]/g, "").replace(/^0/, "62")}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700"
              >
                <MessageCircle size={15} />
                Buka WhatsApp
              </a>
            )}

            <button
              type="button"
              onClick={() => setSandiBaru(null)}
              className="text-xs font-medium text-slate-500 underline"
            >
              tutup
            </button>
          </div>
        </div>
      )}

      {/* Daftar */}
      {isLoading ? (
        <LoadingState bentuk="daftar" compact label="Memuat permintaan…" />
      ) : daftar.length === 0 ? (
        <ListEmpty
          title="Tidak ada permintaan"
          description={
            filter === "pending"
              ? "Tidak ada peserta yang sedang menunggu setel ulang sandi."
              : "Belum ada data pada filter ini."
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <ul className="divide-y divide-slate-100">
            {daftar.map((r) => (
              <li key={r.id} className="p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-800">{r.identifier}</p>

                    {r.akun ? (
                      <p className="mt-0.5 text-xs text-slate-500">
                        Cocok dengan <strong className="text-slate-600">{r.akun.nama}</strong>
                        {r.akun.pesantren ? ` · ${r.akun.pesantren}` : ""}
                        {r.akun.whatsapp ? ` · WA ${r.akun.whatsapp}` : ""}
                      </p>
                    ) : (
                      <p className="mt-0.5 text-xs font-medium text-[#c88f1e]">
                        Tidak ada akun yang cocok dengan email/NIP/NIAM ini, minta peserta
                        memperbaikinya.
                      </p>
                    )}

                    {r.catatan && (
                      <p className="mt-1 text-xs italic text-slate-500">“{r.catatan}”</p>
                    )}

                    <p className="mt-1 text-[11px] text-slate-500">
                      Diajukan {r.dibuat_lokal}
                      {r.ditangani_oleh ? ` · ditangani ${r.ditangani_oleh}` : ""}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {r.status === "pending" ? (
                      <>
                        <button
                          type="button"
                          disabled={selesaikan.isPending}
                          onClick={() => {
                            if (
                              window.confirm(
                                `Setel sandi baru untuk ${r.akun?.nama || r.identifier}? Sandi lama langsung tidak berlaku.`
                              )
                            ) {
                              selesaikan.mutate({ id: r.id, action: "selesai" });
                            }
                          }}
                          className={`${tombolKecil} bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] text-white`}
                        >
                          Setel sandi baru
                        </button>

                        <button
                          type="button"
                          disabled={selesaikan.isPending}
                          onClick={() => selesaikan.mutate({ id: r.id, action: "tolak" })}
                          className={`${tombolKecil} border border-slate-200 bg-white text-slate-600`}
                        >
                          Tolak
                        </button>
                      </>
                    ) : (
                      <span
                        className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                          r.status === "selesai"
                            ? "bg-[#eef7f0] text-[#2a7d4b] ring-1 ring-[#2a7d4b]/20"
                            : "bg-slate-100 text-slate-500 ring-1 ring-slate-200"
                        }`}
                      >
                        {r.status === "selesai" ? "Selesai" : "Ditolak"}
                      </span>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
