import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import {
  Building2,
  Users,
  CheckCircle2,
  AlertTriangle,
  Send,
  Search,
  Info,
  KeyRound,
  UserPlus,
  Copy,
  Check,
} from "lucide-react";
import { toast } from "sonner";

import {
  useMyInstitutions,
  useInstitutionMembers,
} from "../hooks/useInstitutions";
import { institutionApi } from "../api/institutionApi";
import { useEvents } from "@/features/event/hooks/useEvents";
import { useBulkRegister } from "@/features/registration/hooks/useRegisterLembaga";
import LoadingState from "@/components/shared/LoadingState";

/**
 * Panel Admin Pesantren (Fase B + G).
 *
 * - Tab "Akun Anggota": buatkan/reset akun anggota (anggota tidak klaim sendiri)
 * - Tab "Pendaftaran Event": daftarkan anggota ke kegiatan non-lomba (akun
 *   anggota dibuat otomatis bila belum ada)
 */
export default function LembagaPage() {
  const { data: myData, isLoading } = useMyInstitutions();
  const institutions = myData?.data || [];

  const [institutionId, setInstitutionId] = useState("");
  const active = useMemo(
    () => institutions.find((i) => i.mpjapps_id === institutionId) || institutions[0],
    [institutions, institutionId]
  );

  const { data: memberData, isLoading: memberLoading } = useInstitutionMembers(
    active?.mpjapps_id
  );
  const members = memberData?.data || [];

  const [tab, setTab] = useState("akun");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState([]);
  const [eventId, setEventId] = useState("");
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const { data: eventData } = useEvents("all");
  const events = (eventData?.data || []).filter((e) => e.jenis !== "lomba");

  const bulkRegister = useBulkRegister();
  const queryClient = useQueryClient();

  // Segarkan daftar anggota (badge akun berubah setelah pembuatan/reset)
  const refreshMembers = () =>
    queryClient.invalidateQueries({ queryKey: ["institution-members"] });

  const filtered = members.filter((m) =>
    (m.nama || "").toLowerCase().includes(search.toLowerCase())
  );

  const toggle = (member) =>
    setSelected((prev) =>
      prev.includes(member.mpjapps_id)
        ? prev.filter((id) => id !== member.mpjapps_id)
        : [...prev, member.mpjapps_id]
    );

  const toggleAll = () =>
    setSelected((prev) =>
      prev.length === filtered.filter((m) => m.niam).length
        ? []
        : filtered.filter((m) => m.niam).map((m) => m.mpjapps_id)
    );

  // ── Fase G: buatkan akun anggota ──
  const handleProvision = async () => {
    if (selected.length === 0) {
      toast.error("Pilih minimal satu anggota");
      return;
    }

    try {
      setBusy(true);

      const res = await institutionApi.provisionAccounts(
        active.mpjapps_id,
        selected
      );

      setResult(res?.data ? { ...res.data, jenis: "akun" } : null);
      setSelected([]);
      refreshMembers();
      toast.success(res?.message || "Akun anggota dibuat");
    } catch (err) {
      toast.error(err.response?.data?.message || "Gagal membuatkan akun");
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async (member) => {
    try {
      const res = await institutionApi.resetMemberPassword(member.user_id);
      const data = res?.data;

      setResult({
        jenis: "akun",
        dibuat: data
          ? [
              {
                nama: data.nama,
                niam: data.login,
                login: data.login,
                password: data.password,
              },
            ]
          : [],
        sudah_ada: [],
        gagal: [],
      });

      toast.success("Sandi anggota disetel ulang");
      refreshMembers();
    } catch (err) {
      toast.error(err.response?.data?.message || "Gagal menyetel ulang sandi");
    }
  };

  const handleRegister = async () => {
    if (selected.length === 0) {
      toast.error("Pilih minimal satu anggota");
      return;
    }

    if (!eventId) {
      toast.error("Pilih event yang akan diikuti");
      return;
    }

    try {
      const res = await bulkRegister.mutateAsync({
        eventId: Number(eventId),
        institutionId: active.mpjapps_id,
        memberMpjappsIds: selected,
      });

      setResult(res?.data ? { ...res.data, jenis: "pendaftaran" } : null);
      setSelected([]);
      refreshMembers();
      toast.success(res?.message || "Pendaftaran berhasil");
    } catch (err) {
      toast.error(err.response?.data?.message || "Gagal mendaftarkan anggota");
    }
  };

  const credentialsText = (list = []) =>
    list
      .map((c) => `${c.nama} — login: ${c.login || c.niam} — sandi: ${c.password}`)
      .join("\n");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(credentialsText(result?.dibuat));
      setCopied(true);
      toast.success("Kredensial disalin");
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error("Gagal menyalin — salin manual ya");
    }
  };

  if (isLoading) {
    return <LoadingState label="Memuat data lembaga…" />;
  }

  if (institutions.length === 0) {
    return (
      <div className="rounded-3xl border border-amber-200 bg-amber-50 p-8">
        <div className="flex items-start gap-3">
          <Building2 size={22} className="mt-0.5 shrink-0 text-amber-600" />

          <div className="text-sm text-amber-800">
            <p className="font-semibold">Akun ini bukan Admin Pesantren</p>

            <p className="mt-1 text-amber-700">
              Panel ini untuk pengurus pesantren (Admin Pesantren) yang
              ditunjuk di MPJApps. Pastikan akun sudah diklaim dengan NIP pesantren
              melalui halaman Klaim Akun.
            </p>

            <Link
              to="/klaim-akun"
              className="mt-3 inline-block font-semibold text-amber-900 underline"
            >
              Klaim akun Admin Pesantren
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* HERO */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white" />

        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
            <Building2 size={12} />
            Admin Pesantren
          </span>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
            Kelola Pesantren
          </h1>

          <p className="mt-2 max-w-2xl text-slate-500">
            Buatkan akun anggota, lalu daftarkan mereka ke kegiatan. Anggota
            tidak mendaftar sendiri — semua melalui panel ini.
          </p>
        </div>
      </div>

      {institutions.length > 1 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <label className="text-sm font-medium text-slate-700">Pesantren</label>

          <select
            value={active?.mpjapps_id || ""}
            onChange={(e) => {
              setInstitutionId(e.target.value);
              setSelected([]);
              setResult(null);
            }}
            className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-emerald-500 sm:max-w-md"
          >
            {institutions.map((item) => (
              <option key={item.mpjapps_id} value={item.mpjapps_id}>
                {item.nama}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* TABS */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-2">
        <button
          onClick={() => {
            setTab("akun");
            setSelected([]);
            setResult(null);
          }}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
            tab === "akun"
              ? "bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] text-white"
              : "text-slate-600 hover:bg-slate-50"
          }`}
        >
          <UserPlus size={16} />
          Akun Anggota
        </button>

        <button
          onClick={() => {
            setTab("daftar");
            setSelected([]);
            setResult(null);
          }}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
            tab === "daftar"
              ? "bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] text-white"
              : "text-slate-600 hover:bg-slate-50"
          }`}
        >
          <Send size={16} />
          Pendaftaran Event
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* DAFTAR ANGGOTA */}
        <div className="lg:col-span-2 rounded-3xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Users size={16} className="text-[#2a7d4b]" />
              <h2 className="font-semibold text-slate-900">
                Anggota {active?.nama}
              </h2>
            </div>

            <button
              onClick={toggleAll}
              className="text-xs font-semibold text-[#2a7d4b] hover:underline"
            >
              {selected.length === filtered.length && filtered.length > 0
                ? "Batal pilih semua"
                : "Pilih semua"}
            </button>
          </div>

          <div className="relative mt-4">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama anggota…"
              className="w-full rounded-xl border border-slate-200 py-3 pl-9 pr-4 outline-none focus:border-emerald-500"
            />
          </div>

          {memberLoading ? (
            <LoadingState compact label="Memuat anggota…" />
          ) : filtered.length === 0 ? (
            <p className="mt-4 rounded-2xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
              Tidak ada anggota yang cocok.
            </p>
          ) : (
            <div className="mt-4 space-y-2">
              {filtered.map((member) => (
                <div
                  key={member.mpjapps_id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 p-3"
                >
                  <label
                    className={`flex items-center gap-3 ${
                      member.niam ? "cursor-pointer" : "cursor-not-allowed opacity-70"
                    }`}
                  >
                    <input
                      type="checkbox"
                      disabled={!member.niam}
                      checked={selected.includes(member.mpjapps_id)}
                      onChange={() => toggle(member)}
                      className="h-4 w-4 accent-[#2a7d4b]"
                    />

                    <span>
                      <span className="block text-sm font-medium text-slate-800">
                        {member.nama}
                      </span>

                      <span className="block text-xs text-slate-500">
                        {member.niam ? `NIAM ${member.niam}` : "Belum ber-NIAM"}
                        {member.jabatan ? ` · ${member.jabatan}` : ""}
                      </span>
                    </span>
                  </label>

                  <div className="flex items-center gap-2">
                    {member.punya_akun ? (
                      <>
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                          <CheckCircle2 size={12} />
                          Punya akun
                        </span>

                        <button
                          onClick={() => handleReset(member)}
                          className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-50"
                        >
                          <KeyRound size={12} />
                          Reset sandi
                        </button>
                      </>
                    ) : member.niam ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700">
                        <AlertTriangle size={12} />
                        Belum ada akun
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-500">
                        <Info size={12} />
                        Belum ber-NIAM di MPJApps
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* PANEL AKSI */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6">
          {tab === "akun" ? (
            <>
              <h2 className="font-semibold text-slate-900">Buatkan Akun</h2>

              <p className="mt-1 text-sm text-slate-500">
                Akun dibuat otomatis dari data anggota MPJApps (login memakai
                NIAM). Bagikan kredensial ke anggota.
              </p>

              <div className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
                Terpilih:{" "}
                <strong className="text-slate-900">
                  {selected.length} anggota
                </strong>
              </div>

              <button
                onClick={handleProvision}
                disabled={busy}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] px-5 py-3 font-semibold text-white transition-all hover:shadow-md disabled:opacity-60"
              >
                <UserPlus size={16} />
                {busy ? "Memproses…" : "Buatkan Akun Anggota"}
              </button>

              <p className="mt-3 flex items-start gap-2 text-xs text-slate-500">
                <Info size={14} className="mt-0.5 shrink-0" />
                Anggota login dengan NIAM + sandi awal untuk melihat tiket
                (absen mandiri) dan mengunggah karya bila ditunjuk sebagai anggota perwakilan.
              </p>
            </>
          ) : (
            <>
              <h2 className="font-semibold text-slate-900">Daftarkan ke Event</h2>

              <p className="mt-1 text-sm text-slate-500">
                Pilih kegiatan non-lomba, lalu daftarkan anggota terpilih.
              </p>

              <select
                value={eventId}
                onChange={(e) => setEventId(e.target.value)}
                className="mt-4 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-emerald-500"
              >
                <option value="">— Pilih event —</option>

                {events.map((event) => (
                  <option key={event.id} value={event.id}>
                    {event.nama}
                    {Number(event.htm) > 0
                      ? ` · Rp ${Number(event.htm).toLocaleString("id-ID")}/anggota`
                      : " · Gratis"}
                  </option>
                ))}
              </select>

              <div className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
                Terpilih:{" "}
                <strong className="text-slate-900">
                  {selected.length} anggota
                </strong>
              </div>

              <button
                onClick={handleRegister}
                disabled={bulkRegister.isPending}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] px-5 py-3 font-semibold text-white transition-all hover:shadow-md disabled:opacity-60"
              >
                <Send size={16} />
                {bulkRegister.isPending ? "Memproses…" : "Daftarkan Anggota"}
              </button>

              <p className="mt-3 flex items-start gap-2 text-xs text-slate-500">
                <Info size={14} className="mt-0.5 shrink-0" />
                Akun anggota yang belum ada akan dibuatkan otomatis. Pembayaran
                dihitung per anggota (non-lomba).
              </p>
            </>
          )}

          {/* HASIL */}
          {result && (
            <div className="mt-5 space-y-3 border-t border-slate-100 pt-4 text-xs">
              {result.jenis === "pendaftaran" ? (
                <>
                  <p className="font-semibold text-slate-700">
                    Hasil pendaftaran — {result.lembaga}
                  </p>

                  {result.dibuat?.length > 0 && (
                    <p className="text-emerald-700">
                      {result.dibuat.length} anggota berhasil didaftarkan
                    </p>
                  )}

                  {result.dilewati?.length > 0 && (
                    <div className="text-amber-700">
                      <p className="font-medium">Dilewati:</p>

                      <ul className="mt-1 list-inside list-disc space-y-0.5">
                        {result.dilewati.map((item, i) => (
                          <li key={i}>
                            {item.nama || item.mpjapps_id} — {item.alasan}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {result.belum_punya_akun?.length > 0 && (
                    <div className="text-slate-600">
                      <p className="font-medium">Akun belum bisa dibuat:</p>

                      <ul className="mt-1 list-inside list-disc space-y-0.5">
                        {result.belum_punya_akun.map((item, i) => (
                          <li key={i}>
                            {item.nama} {item.niam ? `(NIAM ${item.niam})` : ""}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <p className="font-semibold text-slate-700">
                    Kredensial akun anggota
                  </p>

                  {result.dibuat?.length > 0 ? (
                    <>
                      <div className="space-y-1.5">
                        {result.dibuat.map((c, i) => (
                          <div
                            key={i}
                            className="rounded-xl border border-slate-200 bg-slate-50 p-2.5"
                          >
                            <p className="font-medium text-slate-800">{c.nama}</p>
                            <p className="text-slate-600">
                              Login: <strong>{c.login || c.niam}</strong> · Sandi:{" "}
                              <strong>{c.password}</strong>
                            </p>
                          </div>
                        ))}
                      </div>

                      <button
                        onClick={handleCopy}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 font-semibold text-slate-700 transition hover:bg-slate-50"
                      >
                        {copied ? <Check size={13} /> : <Copy size={13} />}
                        {copied ? "Tersalin" : "Salin semua kredensial"}
                      </button>
                    </>
                  ) : (
                    <p className="text-slate-500">
                      Tidak ada akun baru dibuat.
                    </p>
                  )}

                  {result.sudah_ada?.length > 0 && (
                    <p className="text-slate-600">
                      {result.sudah_ada.length} anggota sudah punya akun.
                    </p>
                  )}

                  {result.gagal?.length > 0 && (
                    <div className="text-amber-700">
                      <p className="font-medium">Gagal dibuat:</p>

                      <ul className="mt-1 list-inside list-disc space-y-0.5">
                        {result.gagal.map((item, i) => (
                          <li key={i}>
                            {item.nama || item.mpjapps_id} — {item.alasan}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              )}

              <Link
                to="/participant/my-events"
                className="inline-block font-semibold text-[#2a7d4b] hover:underline"
              >
                Lihat event anggota →
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
