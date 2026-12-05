import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  ArrowLeft,
  ImageIcon,
  Landmark,
  Loader2,
  Plus,
  QrCode,
  Save,
  Settings2,
  Sparkles,
  Trash2,
  Wallet,
} from "lucide-react";
import { Link } from "react-router-dom";
import api from "@/lib/axios";

import {
  usePaymentConfig,
  useSavePaymentConfig,
} from "@/features/payments/hooks/useManualPayment";
import { Field } from "@/components/shared/ListItemCard";
import CountBadge from "@/components/shared/CountBadge";
import { inputClass } from "@/lib/formStyles";

const KOSONG = {
  bank_name: "",
  account_number: "",
  account_holder: "",
};

export default function PaymentSettingsPage() {
  const { data: config, isLoading } = usePaymentConfig();
  const saveMutation = useSavePaymentConfig();

  const [banks, setBanks] = useState([]);
  const [qrisFile, setQrisFile] = useState(null);
  const [removeQris, setRemoveQris] = useState(false);
  const [midtransEnabled, setMidtransEnabled] = useState(false);
  const [refundEnabled, setRefundEnabled] = useState(false);
  const [cashbackEnabled, setCashbackEnabled] = useState(false);
  const [cashbackAmount, setCashbackAmount] = useState("");
  const [batasBayarJam, setBatasBayarJam] = useState("24");
  const [paymenkuMode, setPaymenkuMode] = useState("mati");
  const [menerapkan, setMenerapkan] = useState(false);

  useEffect(() => {
    if (!config) return;
    setBanks(config.bank_accounts?.length ? config.bank_accounts : []);
    setMidtransEnabled(!!config.midtrans_enabled);
    setRefundEnabled(!!config.refund_enabled);
    setCashbackEnabled(!!config.cashback_enabled);
    setCashbackAmount(
      config.cashback_amount == null ? "" : String(config.cashback_amount),
    );
    setBatasBayarJam(
      config.batas_bayar_jam == null ? "24" : String(config.batas_bayar_jam),
    );
    setPaymenkuMode(config.paymenku_mode || "mati");
  }, [config]);

  const updateBank = (i, field, value) => {
    setBanks((prev) => prev.map((b, idx) => (idx === i ? { ...b, [field]: value } : b)));
  };

  const handleSave = () => {
    const validBanks = banks.filter(
      (b) => b.bank_name?.trim() && b.account_number?.trim(),
    );

    if (banks.length > 0 && validBanks.length === 0) {
      toast.error("Isi nama bank & nomor rekening dengan benar.");
      return;
    }

    const formData = new FormData();
    formData.append("midtrans_enabled", midtransEnabled ? "1" : "0");
    formData.append("refund_enabled", refundEnabled ? "1" : "0");
    formData.append("cashback_enabled", cashbackEnabled ? "1" : "0");
    if (cashbackAmount !== "") {
      formData.append("cashback_amount", String(Number(cashbackAmount) || 0));
    }
    formData.append("batas_bayar_jam", String(Number(batasBayarJam) || 0));
    formData.append("paymenku_mode", paymenkuMode);
    formData.append("remove_qris", removeQris ? "1" : "0");
    validBanks.forEach((b, i) => {
      formData.append(`bank_accounts[${i}][bank_name]`, b.bank_name);
      formData.append(`bank_accounts[${i}][account_number]`, b.account_number);
      formData.append(`bank_accounts[${i}][account_holder]`, b.account_holder || "");
    });
    if (qrisFile) formData.append("qris_image", qrisFile);

    saveMutation.mutate(formData, {
      onSuccess: (res) => {
        toast.success(res?.message || "Pengaturan pembayaran disimpan.");
        setQrisFile(null);
        setRemoveQris(false);
      },
      onError: (err) => {
        toast.error(err?.response?.data?.message || "Gagal menyimpan.");
      },
    });
  };

  const terapkanKePendaftaranLama = async () => {
    setMenerapkan(true);
    try {
      const { data } = await api.post("/payment-config/terapkan-batas-bayar");
      toast.success(data?.message || "Tenggat diterapkan.");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Gagal menerapkan tenggat.");
    } finally {
      setMenerapkan(false);
    }
  };

  if (isLoading) {
    return <div className="py-16 text-center">Memuat pengaturan…</div>;
  }

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white" />

        <div className="relative">
          <Link
            to="/super-admin/payments"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-green-700"
          >
            <ArrowLeft size={16} />
            Kembali ke Pembayaran
          </Link>

          <span className="mt-3 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
            <Settings2 size={12} />
            Payment Settings
          </span>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            Pengaturan Pembayaran Manual
          </h1>

          <p className="mt-2 max-w-2xl text-slate-500">
            Kelola QRIS & rekening bank tujuan pembayaran peserta. Verifikasi
            bukti transfer dilakukan secara manual di halaman Pembayaran.
          </p>
        </div>
      </div>

      {/* INFO MIDTRANS DORMANT */}
      <div className="flex items-start gap-3 rounded-3xl border border-sky-200 bg-sky-50/70 p-5 text-sm text-sky-800">
        <Sparkles size={18} className="mt-0.5 shrink-0" />
        <p>
          <b>Mode manual aktif.</b> Midtrans tetap tersedia sebagai cadangan —
          centang opsi di bawah untuk mengaktifkannya sewaktu-waktu (pembayaran
          otomatis via snap akan muncul di halaman peserta).
        </p>
      </div>

      {/* PEMBAYARAN ONLINE (QRIS) — saklar publikasi */}
      <div className="rounded-3xl border-2 border-emerald-200 bg-emerald-50/50 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <QrCode size={18} className="text-emerald-700" />
            <h3 className="font-semibold text-emerald-900">
              Pembayaran Online (QRIS) — Vote Berbayar
            </h3>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              config?.paymenku_siap
                ? "bg-emerald-100 text-emerald-700"
                : "bg-slate-200 text-slate-600"
            }`}
          >
            {config?.paymenku_siap
              ? "Kunci pembayaran terpasang"
              : "Kunci pembayaran belum terpasang"}
          </span>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {[
            {
              value: "mati",
              judul: "Mati",
              ket: "Vote hanya bisa dibeli lewat transfer manual + bukti.",
            },
            {
              value: "uji",
              judul: "Uji coba",
              ket: "Tombol QRIS di halaman voting hanya muncul untuk Super Admin.",
            },
            {
              value: "publik",
              judul: "Publik",
              ket: "Semua pemilih boleh beli vote lewat QRIS.",
            },
          ].map((opsi) => (
            <button
              key={opsi.value}
              type="button"
              onClick={() => setPaymenkuMode(opsi.value)}
              className={`rounded-2xl border-2 p-4 text-left transition ${
                paymenkuMode === opsi.value
                  ? "border-emerald-500 bg-white shadow-sm"
                  : "border-transparent bg-white/60 hover:border-emerald-300"
              }`}
            >
              <div className="flex items-center gap-2">
                <span
                  className={`h-3 w-3 rounded-full ${
                    paymenkuMode === opsi.value
                      ? "bg-emerald-500"
                      : "bg-slate-300"
                  }`}
                />
                <span className="text-sm font-bold text-slate-800">
                  {opsi.judul}
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {opsi.ket}
              </p>
            </button>
          ))}
        </div>

        <p className="mt-3 text-xs text-slate-600">
          Pilihan ini tersimpan bersama tombol Simpan di bawah. Selama bukan
          &quot;Publik&quot;, halaman tagihan peserta tetap menampilkan rekening
          dan unggah bukti transfer.
        </p>
      </div>

      {/* FORM */}
      <div className="space-y-8 rounded-3xl border border-slate-200 bg-white p-6 md:p-8">
        {/* QRIS */}
        <div>
          <div className="mb-4 flex items-center gap-2">
            <QrCode size={18} className="text-emerald-600" />
            <h3 className="font-semibold text-slate-900">QRIS</h3>
          </div>

          <div className="flex flex-wrap items-start gap-6">
            {config?.qris_url && !removeQris ? (
              <div className="relative">
                <img
                  src={config.qris_url}
                  alt="QRIS"
                  className="h-40 w-40 rounded-2xl border border-slate-200 object-cover"
                />
                <button
                  onClick={() => setRemoveQris(true)}
                  title="Hapus QRIS"
                  className="absolute -right-2 -top-2 flex h-8 w-8 items-center justify-center rounded-full bg-red-500 text-white shadow transition hover:bg-red-600"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ) : (
              <div className="flex h-40 w-40 items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 text-slate-300">
                <QrCode size={44} />
              </div>
            )}

            <label className="flex cursor-pointer items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:border-emerald-300">
              <ImageIcon size={16} />
              {qrisFile ? qrisFile.name : "Upload Gambar QRIS"}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  setQrisFile(e.target.files?.[0] || null);
                  if (e.target.files?.[0]) setRemoveQris(false);
                }}
              />
            </label>
          </div>
        </div>

        {/* REKENING */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-md shadow-emerald-500/25">
                <Landmark size={17} />
              </div>

              <h3 className="flex flex-wrap items-center gap-2 font-black text-slate-900">
                Rekening Bank
                <CountBadge value={banks.length} satuan="rekening" />
              </h3>
            </div>

            <button
              onClick={() => setBanks((prev) => [...prev, { ...KOSONG }])}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100"
            >
              <Plus size={15} />
              Tambah Rekening
            </button>
          </div>

          {banks.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-400">
              Belum ada rekening — tambahkan minimal satu rekening tujuan.
            </p>
          ) : (
            <div className="space-y-3">
              {banks.map((bank, i) => (
                <div
                  key={i}
                  className="flex flex-wrap items-start gap-4 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-emerald-200"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-100 to-emerald-50 text-base font-black text-emerald-700">
                    {i + 1}
                  </div>

                  <div className="grid min-w-0 flex-1 gap-4 sm:grid-cols-3">
                    <Field label="Nama Bank">
                      <input
                        value={bank.bank_name}
                        onChange={(e) => updateBank(i, "bank_name", e.target.value)}
                        placeholder="BCA / BRI / Mandiri …"
                        className={inputClass}
                      />
                    </Field>

                    <Field label="Nomor Rekening">
                      <input
                        value={bank.account_number}
                        onChange={(e) =>
                          updateBank(i, "account_number", e.target.value)
                        }
                        placeholder="1234567890"
                        inputMode="numeric"
                        className={inputClass}
                      />
                    </Field>

                    <Field label="Atas Nama">
                      <input
                        value={bank.account_holder}
                        onChange={(e) =>
                          updateBank(i, "account_holder", e.target.value)
                        }
                        placeholder="Nama Pemilik Rekening"
                        className={inputClass}
                      />
                    </Field>
                  </div>

                  <button
                    onClick={() => setBanks((prev) => prev.filter((_, idx) => idx !== i))}
                    title="Hapus rekening"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-red-100 text-red-500 transition hover:bg-red-50"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* MIDTRANS DORMANT SWITCH */}
        <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-slate-200 p-5">
          <div>
            <p className="font-semibold text-slate-800">
              Aktifkan Midtrans (cadangan)
            </p>
            <p className="text-sm text-slate-500">
              Jika diaktifkan, peserta melihat tombol bayar otomatis via
              Midtrans (snap).
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={midtransEnabled}
            onClick={() => setMidtransEnabled((v) => !v)}
            className={`relative h-7 w-12 shrink-0 rounded-full transition ${
              midtransEnabled ? "bg-green-500" : "bg-slate-200"
            }`}
          >
            <span
              className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${
                midtransEnabled ? "left-6" : "left-1"
              }`}
            />
          </button>
        </label>

        {/* PROGRAM KLAIM DANA */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Wallet size={18} className="text-emerald-600" />
            <h3 className="font-semibold text-slate-900">Program Klaim Dana</h3>
          </div>

          <p className="text-sm text-slate-500">
            Saklar ini yang membuka menu <b>Klaim Dana</b> bagi peserta. Selama
            mati, pengajuan ditolak dengan pesan “belum dibuka panitia”.
          </p>

          <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-slate-200 p-5">
            <div>
              <p className="font-semibold text-slate-800">
                Buka pengajuan refund
              </p>
              <p className="text-sm text-slate-500">
                Peserta bisa mengajukan pengembalian dana untuk pendaftaran yang
                sudah lunas.
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={refundEnabled}
              onClick={() => setRefundEnabled((v) => !v)}
              className={`relative h-7 w-12 shrink-0 rounded-full transition ${
                refundEnabled ? "bg-green-500" : "bg-slate-200"
              }`}
            >
              <span
                className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${
                  refundEnabled ? "left-6" : "left-1"
                }`}
              />
            </button>
          </label>

          <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-slate-200 p-5">
            <div>
              <p className="font-semibold text-slate-800">
                Buka pengajuan cashback
              </p>
              <p className="text-sm text-slate-500">
                Insentif bundling. Nominal diisi di bawah, bukan dari kode.
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={cashbackEnabled}
              onClick={() => setCashbackEnabled((v) => !v)}
              className={`relative h-7 w-12 shrink-0 rounded-full transition ${
                cashbackEnabled ? "bg-green-500" : "bg-slate-200"
              }`}
            >
              <span
                className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${
                  cashbackEnabled ? "left-6" : "left-1"
                }`}
              />
            </button>
          </label>

          <Field label="Nominal cashback per klaim (Rp)">
            <input
              value={cashbackAmount}
              onChange={(e) =>
                setCashbackAmount(e.target.value.replace(/[^0-9]/g, ""))
              }
              inputMode="numeric"
              placeholder="150000"
              className={inputClass}
            />
          </Field>

          <Field label="Batas waktu pembayaran (jam)">
            <input
              value={batasBayarJam}
              onChange={(e) =>
                setBatasBayarJam(e.target.value.replace(/[^0-9]/g, ""))
              }
              inputMode="numeric"
              placeholder="24"
              className={inputClass}
            />
            <p className="mt-1 text-xs text-slate-500">
              Pendaftaran yang belum dibayar sampai batas ini otomatis
              dihanguskan dan kuotanya dibebaskan.              Isi 0 untuk mematikan.
            </p>
            <button
              type="button"
              onClick={terapkanKePendaftaranLama}
              disabled={menerapkan}
              className="mt-3 inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-60"
            >
              {menerapkan ? (
                <Loader2 size={14} className="animate-spin" />
              ) : null}
              Terapkan ke pendaftaran lama yang belum punya tenggat
            </button>
          </Field>
        </div>

        {/* SAVE */}
        <button
          onClick={handleSave}
          disabled={saveMutation.isPending}
          className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-green-500/25 transition hover:scale-[1.02] disabled:opacity-60"
        >
          {saveMutation.isPending ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Menyimpan…
            </>
          ) : (
            <>
              <Save size={16} />
              Simpan Pengaturan
            </>
          )}
        </button>
      </div>
    </div>
  );
}
