import { useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  CheckCircle2,
  ImageIcon,
  Loader2,
  Send,
  ShieldCheck,
} from "lucide-react";

import { uploadBukti } from "../api/uploadBukti";

/**
 * Panel unggah bukti transfer untuk satu invoice.
 *
 * Satu invoice bisa berisi beberapa lomba (sekali transfer), jadi bukti yang
 * diunggah di sini berlaku untuk seluruh tagihan di dalamnya.
 */
const KETERANGAN_BUKTI = {
  menunggu_verifikasi: {
    judul: "Bukti sudah dikirim, menunggu verifikasi panitia",
    saran: "Salah berkas? Unggah ulang di bawah. Berkas lama otomatis diganti.",
    kotak: "border-indigo-100 bg-indigo-50/50",
    teks: "text-indigo-700",
  },
  pending: {
    judul: "Bukti belum diterima panitia",
    saran:
      "Periksa nominal dan kejelasan foto, lalu unggah bukti yang benar di bawah.",
    kotak: "border-red-200 bg-red-50",
    teks: "text-red-700",
  },
  expired: {
    judul: "Tagihan hangus, bukti ini belum diproses",
    saran: "Aktifkan kembali tagihan di atas, lalu unggah ulang bukti transfer.",
    kotak: "border-amber-200 bg-amber-50",
    teks: "text-amber-800",
  },
};

export default function BuktiTransferCard({ orderId, bukti, lunas }) {
  const queryClient = useQueryClient();
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [pesan, setPesan] = useState(null);

  const mutation = useMutation({
    mutationFn: () => uploadBukti(orderId, file),
    onSuccess: (res) => {
      setPesan({ jenis: "sukses", teks: res?.message || "Bukti terkirim." });
      setFile(null);
      if (inputRef.current) inputRef.current.value = "";
      queryClient.invalidateQueries({ queryKey: ["invoice", orderId] });
      queryClient.invalidateQueries({ queryKey: ["payments-pending"] });
      queryClient.invalidateQueries({ queryKey: ["payments"] });
    },
    onError: (err) => {
      setPesan({
        jenis: "gagal",
        teks:
          err?.response?.data?.message ||
          "Bukti gagal dikirim. Periksa ukuran/format berkas lalu coba lagi.",
      });
    },
  });

  const pilihBerkas = (e) => {
    const berkas = e.target.files?.[0] || null;
    setPesan(null);

    if (!berkas) {
      setFile(null);
      return;
    }

    if (berkas.size > 4 * 1024 * 1024) {
      setPesan({ jenis: "gagal", teks: "Ukuran bukti maksimal 4 MB." });
      e.target.value = "";
      setFile(null);
      return;
    }

    setFile(berkas);
  };

  const keteranganBukti =
    KETERANGAN_BUKTI[bukti?.status === "expire" ? "expired" : bukti?.status] ||
    KETERANGAN_BUKTI.menunggu_verifikasi;

  if (lunas) {
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-green-200 bg-green-50 p-5">
        <CheckCircle2 className="mt-0.5 shrink-0 text-green-600" size={20} />
        <div>
          <p className="font-semibold text-green-800">Pembayaran lunas</p>
          <p className="mt-1 text-sm text-green-700">
            Tidak perlu mengunggah bukti lagi. Simpan halaman ini sebagai tanda
            pembayaran.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="rounded-xl bg-emerald-50 p-2 text-emerald-600">
          <ShieldCheck size={18} />
        </span>
        <div className="min-w-0">
          <h2 className="text-base font-bold text-slate-900">Unggah bukti transfer</h2>
          <p className="mt-1 text-sm text-slate-500">
            Sudah transfer{" "}
            <span className="font-semibold text-slate-700">
              sesuai total di atas
            </span>
            ? Unggah foto/screenshot bukti di sini. Satu bukti cukup untuk semua
            lomba dalam tagihan ini.
          </p>
        </div>
      </div>

      {bukti?.url && (
        <div className={`mt-4 rounded-xl border p-4 ${keteranganBukti.kotak}`}>
          <p className={`text-sm font-semibold ${keteranganBukti.teks}`}>
            {bukti.alasan_tolak ? "Bukti ditolak panitia" : keteranganBukti.judul}
          </p>
          {bukti.alasan_tolak && (
            <p className={`mt-1 text-sm wrap-anywhere ${keteranganBukti.teks}`}>
              Alasan: {bukti.alasan_tolak}
            </p>
          )}
          <a href={bukti.url} target="_blank" rel="noreferrer">
            <img
              src={bukti.url}
              alt="Bukti transfer yang sudah diunggah"
              className="mt-3 max-h-52 rounded-lg border border-indigo-100 bg-white object-contain"
            />
          </a>
          <p className={`mt-2 text-sm ${keteranganBukti.teks}`}>
            {keteranganBukti.saran}
          </p>
        </div>
      )}

      <label
        className={`relative mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-4 text-center text-sm font-semibold transition focus-within:ring-2 focus-within:ring-green-600 ${
          file
            ? "border-green-400 bg-green-50 text-green-700"
            : "border-emerald-300 bg-emerald-50/40 text-emerald-700 hover:border-emerald-400 hover:bg-emerald-50"
        }`}
      >
        <ImageIcon size={18} />
        {file ? file.name : "Pilih foto bukti (JPG/PNG, maks 4 MB)"}
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          onChange={pilihBerkas}
          disabled={mutation.isPending}
        />
      </label>

      {file && (
        <button
          type="button"
          onClick={() => mutation.mutate()}
          disabled={mutation.isPending}
          className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-60"
        >
          {mutation.isPending ? (
            <>
              <Loader2 size={16} className="animate-spin" /> Mengirim bukti…
            </>
          ) : (
            <>
              <Send size={16} /> Kirim Bukti Transfer
            </>
          )}
        </button>
      )}

      {pesan && (
        <p
          className={`mt-3 flex items-start gap-2 text-sm ${
            pesan.jenis === "sukses" ? "text-green-700" : "text-red-600"
          }`}
        >
          {pesan.jenis === "sukses" ? (
            <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
          ) : (
            <AlertTriangle size={16} className="mt-0.5 shrink-0" />
          )}
          {pesan.teks}
        </p>
      )}
    </div>
  );
}
