import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MessageSquareHeart, Star } from "lucide-react";
import { toast } from "sonner";

import { feedbackApi } from "../api/feedbackApi";
import BintangInput from "./BintangInput";

const MAKS = 1000;

function Ringkas({ ulasan, onUbah }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0 text-sm text-slate-600">
        <p className="font-semibold text-slate-800">Terima kasih, ulasan Anda sudah kami terima.</p>
        <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="inline-flex items-center gap-1">
            Festival <Star aria-hidden="true" size={14} className="fill-[#e4b93a] text-[#c88f1e]" />
            <strong className="text-slate-800">{ulasan.rating_festival}</strong>/5
          </span>
          <span className="inline-flex items-center gap-1">
            Aplikasi <Star aria-hidden="true" size={14} className="fill-[#e4b93a] text-[#c88f1e]" />
            <strong className="text-slate-800">{ulasan.rating_aplikasi}</strong>/5
          </span>
        </p>
        {ulasan.saran && (
          <p className="mt-2 whitespace-pre-line wrap-anywhere italic text-slate-500">“{ulasan.saran}”</p>
        )}
      </div>

      <button
        type="button"
        onClick={onUbah}
        className="min-h-11 shrink-0 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 active:bg-slate-100"
      >
        Ubah ulasan
      </button>
    </div>
  );
}

function Formulir({ awal, onBatal, onSelesai }) {
  const [festival, setFestival] = useState(awal?.rating_festival ?? 0);
  const [aplikasi, setAplikasi] = useState(awal?.rating_aplikasi ?? 0);
  const [saran, setSaran] = useState(awal?.saran ?? "");
  const [galat, setGalat] = useState("");

  const kirim = useMutation({
    mutationFn: feedbackApi.kirim,
    onSuccess: (res) => {
      toast.success(res?.message || "Ulasan terkirim.");
      onSelesai();
    },
    onError: (err) => {
      const pesan = err?.response?.data?.message || "Ulasan gagal dikirim, coba lagi.";
      setGalat(pesan);
      toast.error(pesan);
    },
  });

  const submit = (e) => {
    e.preventDefault();
    if (!festival || !aplikasi) {
      setGalat("Pilih bintang untuk festival dan aplikasi dulu.");
      return;
    }
    setGalat("");
    kirim.mutate({ rating_festival: festival, rating_aplikasi: aplikasi, saran });
  };

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <BintangInput name="rating_festival" label="Penilaian untuk festival" value={festival} onChange={setFestival} disabled={kirim.isPending} />
        <BintangInput name="rating_aplikasi" label="Penilaian untuk aplikasi MPJ Fest" value={aplikasi} onChange={setAplikasi} disabled={kirim.isPending} />
      </div>

      <div>
        <label htmlFor="saran-festival" className="text-sm font-semibold text-slate-800">
          Kritik dan saran <span className="font-normal text-slate-500">(boleh dikosongkan)</span>
        </label>
        <textarea
          id="saran-festival"
          rows={3}
          maxLength={MAKS}
          value={saran}
          onChange={(e) => setSaran(e.target.value)}
          disabled={kirim.isPending}
          placeholder="Apa yang sudah baik, apa yang perlu diperbaiki?"
          className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-[#2a7d4b] focus:ring-2 focus:ring-[#2a7d4b]/20 disabled:bg-slate-50"
        />
        <p className="mt-1 text-right text-xs text-slate-500">{saran.length}/{MAKS}</p>
      </div>

      {galat && (
        <p role="alert" className="text-sm font-medium text-red-700">{galat}</p>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={kirim.isPending}
          className="min-h-11 rounded-xl bg-[#2a7d4b] px-5 text-sm font-semibold text-white transition hover:bg-[#236a3f] active:bg-[#1d5834] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {kirim.isPending ? "Mengirim…" : awal ? "Simpan perubahan" : "Kirim ulasan"}
        </button>
        {onBatal && (
          <button
            type="button"
            onClick={onBatal}
            disabled={kirim.isPending}
            className="min-h-11 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Batal
          </button>
        )}
      </div>
    </form>
  );
}

/**
 * Kartu kritik & saran di dashboard peserta. Muncul hanya setelah tiket
 * peserta dipindai panitia di festival aktif.
 */
export default function UlasanFestivalCard() {
  const queryClient = useQueryClient();
  const [ubah, setUbah] = useState(false);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["festival-feedback", "mine"],
    queryFn: feedbackApi.mine,
    staleTime: 60_000,
  });

  const info = data?.data;
  if (isLoading || isError || !info?.boleh_isi) return null;

  const ulasan = info.ulasan;
  const selesai = () => {
    setUbah(false);
    queryClient.invalidateQueries({ queryKey: ["festival-feedback", "mine"] });
  };

  return (
    <section
      aria-labelledby="judul-ulasan"
      className="rounded-2xl border border-[#e4b93a]/50 bg-[#fdf8ea] p-4 sm:p-5"
    >
      <h2 id="judul-ulasan" className="flex items-center gap-2 text-base font-bold text-slate-900">
        <MessageSquareHeart aria-hidden="true" size={18} className="text-[#c88f1e]" />
        Bagaimana pengalaman Anda di {info.festival?.nama || "festival"}?
      </h2>
      {!ulasan && (
        <p className="mt-1 text-sm text-slate-600">
          Kehadiran Anda{info.event ? ` di ${info.event}` : ""} sudah tercatat. Beri bintang dan
          sampaikan kritik atau saran supaya festival berikutnya lebih baik.
        </p>
      )}

      <div className="mt-4">
        {ulasan && !ubah ? (
          <Ringkas ulasan={ulasan} onUbah={() => setUbah(true)} />
        ) : (
          <Formulir key={ulasan?.diperbarui || "baru"} awal={ulasan} onBatal={ulasan ? () => setUbah(false) : null} onSelesai={selesai} />
        )}
      </div>
    </section>
  );
}
