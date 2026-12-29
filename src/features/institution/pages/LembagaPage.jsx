import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import QrGambar from "@/features/ticket/components/QrGambar";
import api from "@/lib/axios";
import { Printer } from "lucide-react";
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
  ClipboardList,
  ArrowRight,
  X,
  BadgeCheck,
  UserRoundX,
} from "lucide-react";
import { toast } from "sonner";

import {
  useMyInstitutions,
  useInstitutionMembers,
} from "../hooks/useInstitutions";
import { institutionApi } from "../api/institutionApi";
import { useEvents } from "@/features/event/hooks/useEvents";
import { useBulkRegister } from "@/features/registration/hooks/useRegisterLembaga";
import StatCard from "@/components/dashboard/StatCard";
import CountBadge from "@/components/shared/CountBadge";
import ListEmpty from "@/components/shared/ListEmpty";
import { SkeletonList } from "@/components/shared/Skeleton";
import PageHeader from "@/components/shared/PageHeader";

/**
 * Panel Admin Pesantren — "Kelola Anggota".
 *
 * Alur dibuat sejelas mungkin (sebelumnya berupa 2 tab yang membingungkan):
 *  ① Buatkan akun anggota (login memakai NIAM)
 *  ② Daftarkan anggota terpilih ke kegiatan non-lomba
 *
 * Aksi dikumpulkan pada BULK ACTION BAR di bawah daftar sehingga tidak ada
 * konsep "tab" yang harus ditebak pengguna.
 */
const FILTER = [
  { key: "semua", label: "Semua" },
  { key: "punya", label: "Punya akun" },
  { key: "belum", label: "Belum ada akun" },
  { key: "tanpa_niam", label: "Belum NIAM" },
];

const statusMember = (m) => {
  if (m.punya_akun) {
    return {
      teks: "Punya akun",
      kelas: "bg-emerald-50 text-emerald-700",
      Icon: CheckCircle2,
    };
  }

  if (m.niam) {
    return {
      teks: "Belum ada akun",
      kelas: "bg-amber-50 text-amber-700",
      Icon: AlertTriangle,
    };
  }

  return {
    teks: "Belum NIAM di MPJApps",
    kelas: "bg-slate-100 text-slate-500",
    Icon: Info,
  };
};

export default function LembagaPage() {
  const { data: myData, isLoading, isError: myError, refetch: retryInstitutions } = useMyInstitutions();
  const institutions = myData?.data || [];

  const [institutionId, setInstitutionId] = useState("");
  const active = useMemo(
    () =>
      institutions.find((i) => i.mpjapps_id === institutionId) || institutions[0],
    [institutions, institutionId],
  );

  const {
    data: memberData,
    isLoading: memberLoading,
    isError: memberError,
    error: memberFailure,
    refetch: retryMembers,
  } = useInstitutionMembers(active?.mpjapps_id);
  const members = memberData?.data || [];

  // Mode diagnosa (?debug=1): tampilkan bentuk data mentah yang diterima
  // halaman ini, supaya bisa dibedakan "data kosong" vs "render salah".
  const [searchParams] = useSearchParams();
  const debugAktif = searchParams.get("debug") === "1";
  const [diag, setDiag] = useState("");

  const [filter, setFilter] = useState("semua");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState([]);
  const [panelDaftar, setPanelDaftar] = useState(false);
  const [eventId, setEventId] = useState("");
  // Pendaftaran massal bisa ke beberapa kegiatan sekaligus (termasuk lomba).
  const [eventIds, setEventIds] = useState([]);
  // Ikut sertakan akun Admin Pesantren sendiri ke pendaftaran kolektif
  // (khusus kegiatan non-lomba) supaya tiket atas namanya juga terbit.
  const [sertakanAdmin, setSertakanAdmin] = useState(true);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  // Cetak tiket massal: { tiket: [...], namaEvent, namaLembaga } atau null
  const [massal, setMassal] = useState(null);
  const [siapkanTiket, setSiapkanTiket] = useState(false);

  // Tandai body saat bar aksi massal tampil, supaya tombol bantuan (WA /
  // back-to-top) digeser naik dan tidak menutupi tombol bar di HP.
  useEffect(() => {
    const aktif = selected.length > 0;
    document.body.classList.toggle("bulk-bar-open", aktif);
    return () => document.body.classList.remove("bulk-bar-open");
  }, [selected.length]);

  const { data: eventData } = useEvents("all");
  const events = (eventData?.data || []).filter((e) => e.jenis !== "lomba");
  const kegiatanDaftar = eventData?.data || [];

  const bulkRegister = useBulkRegister();
  const queryClient = useQueryClient();

  // Ambil HTML baris pertama setelah React benar-benar menempelkannya ke DOM,
  // supaya kelihatan apa yang sebenarnya dirender (bukan sekadar data mentah).
  useEffect(() => {
    if (!debugAktif) return;

    const el = document.querySelector("[data-baris-anggota]");
    const nama = el?.querySelector("span.block.truncate");
    const gaya = nama ? getComputedStyle(nama) : null;

    const rantai = [];
    let n = nama;
    while (n && rantai.length < 8) {
      const c = getComputedStyle(n);
      rantai.push({
        tag: n.tagName,
        cls: (n.className || "").toString().slice(0, 70),
        lebar: Math.round(n.getBoundingClientRect().width),
        w_css: c.width,
        display: c.display,
        posisi: c.position,
        overflow: c.overflowX,
      });
      n = n.parentElement;
    }

    setDiag(
      JSON.stringify(
        {
          layar: window.innerWidth,
          jumlah: members.length,
          nama_teks: nama?.textContent || null,
          nama_lebar: gaya?.width || null,
          nama_font: gaya?.fontFamily || null,
          rantai,
        },
        null,
        1,
      ),
    );
  }, [debugAktif, members]);

  const refreshMembers = () =>
    queryClient.invalidateQueries({ queryKey: ["institution-members"] });

  // ── Turunan data ──
  const ringkas = useMemo(() => {
    const punyaAkun = members.filter((m) => m.punya_akun).length;
    const belumAkun = members.filter((m) => m.niam && !m.punya_akun).length;
    const tanpaNiam = members.filter((m) => !m.niam).length;

    return { total: members.length, punyaAkun, belumAkun, tanpaNiam };
  }, [members]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    return members.filter((m) => {
      if (q) {
        const teks = [m.nama, m.niam, m.jabatan, m.email, m.whatsapp]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        if (!teks.includes(q)) return false;
      }
      if (filter === "punya") return !!m.punya_akun;
      if (filter === "belum") return !!m.niam && !m.punya_akun;
      if (filter === "tanpa_niam") return !m.niam;
      return true;
    });
  }, [members, search, filter]);

  const bisaDipilih = filtered.filter((m) => m.niam);
  const semuaTerpilih =
    bisaDipilih.length > 0 && selected.length === bisaDipilih.length;

  const toggle = (member) =>
    setSelected((prev) =>
      prev.includes(member.mpjapps_id)
        ? prev.filter((id) => id !== member.mpjapps_id)
        : [...prev, member.mpjapps_id],
    );

  const toggleAll = () =>
    setSelected(semuaTerpilih ? [] : bisaDipilih.map((m) => m.mpjapps_id));

  /**
   * Cetak tiket SELURUH anggota lembaga pada kegiatan terpilih.
   * Hanya tiket yang sudah lunas; QR dirender react-qr-code lalu window.print()
   * memakai aturan #tiket-massal-print di index.css.
   */
  const cetakTiketMassal = async () => {
    if (!eventId) {
      toast.error("Pilih kegiatan terlebih dahulu.");
      return;
    }

    setSiapkanTiket(true);

    try {
      const { data } = await api.get(`/institutions/${active.mpjapps_id}/tickets`, {
        params: { event_id: Number(eventId) },
      });

      const payload = data?.data;
      const bisa = (payload?.tiket || []).filter((t) => t.bisa_dicetak);

      if (bisa.length === 0) {
        const belum = payload?.ringkasan?.belum_lunas ?? 0;
        toast.error(
          belum > 0
            ? `Belum ada tiket yang bisa dicetak, ${belum} anggota masih menunggu verifikasi pembayaran.`
            : "Belum ada anggota yang terdaftar pada kegiatan ini."
        );
        return;
      }

      setMassal({
        tiket: bisa,
        event: payload.event,
        lembaga: payload.lembaga,
        ringkasan: payload.ringkasan,
      });

      // beri waktu QR ter-render sebelum dialog cetak dibuka
      setTimeout(() => window.print(), 500);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Gagal menyiapkan tiket.");
    } finally {
      setSiapkanTiket(false);
    }
  };

  const gantiTab = (key) => {
    setFilter(key);
    setSelected([]);
  };

  // ── ① Buatkan akun anggota ──
  const handleProvision = async () => {
    if (selected.length === 0) {
      toast.error("Pilih minimal satu anggota");
      return;
    }

    try {
      setBusy(true);

      const res = await institutionApi.provisionAccounts(
        active.mpjapps_id,
        selected,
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

  // ── ② Daftarkan ke kegiatan ──
  const handleRegister = async () => {
    if (selected.length === 0) {
      toast.error("Pilih minimal satu anggota");
      return;
    }

    if (eventIds.length === 0) {
      toast.error("Pilih minimal satu kegiatan");
      return;
    }

    try {
      const res = await bulkRegister.mutateAsync({
        eventIds: eventIds.map(Number),
        institutionId: active.mpjapps_id,
        memberMpjappsIds: selected,
        sertakanAdmin,
      });

      setResult(res?.data ? { ...res.data, jenis: "pendaftaran" } : null);
      setSelected([]);
      setPanelDaftar(false);
      setEventIds([]);
      refreshMembers();
      toast.success(res?.message || "Pendaftaran berhasil");
    } catch (err) {
      const detail = err.response?.data?.data;

      // Sebagian anggota bisa ditolak (422) sementara yang lain lolos.
      // Rinciannya wajib tampil, bukan hanya toast sekilas.
      if (detail) {
        setResult({ ...detail, jenis: "pendaftaran" });
      }

      toast.error(err.response?.data?.message || "Gagal mendaftarkan anggota");
    }
  };

  const credentialsText = (list = []) =>
    list
      .map((c) => `${c.nama} Login: ${c.login || c.niam} sandi: ${c.password}`)
      .join("\n");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(credentialsText(result?.dibuat));
      setCopied(true);
      toast.success("Kredensial disalin");
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error("Gagal menyalin, salin manual ya");
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4 sm:space-y-6">
        <div className="h-40 rounded-2xl bg-white/70 shadow-sm" />
        <SkeletonList rows={5} className="rounded-2xl bg-white/70 p-4 sm:p-6" />
      </div>
    );
  }

  if (myError) {
    return (
      <div role="alert" className="rounded-2xl border border-amber-300 bg-amber-50 p-6 text-amber-950">
        <h1 className="text-xl font-bold">Data pesantren sementara tidak bisa dimuat</h1>
        <p className="mt-2 text-sm">Layanan MPJApps sedang terganggu; daftar kosong bukan bukti data terhapus. Jangan buat akun atau pendaftaran ulang.</p>
        <button type="button" onClick={() => retryInstitutions()} className="mt-4 min-h-11 rounded-xl bg-emerald-800 px-5 text-sm font-bold text-white">Coba lagi</button>
      </div>
    );
  }

  /* ── Bukan Admin Pesantren ── */
  if (institutions.length === 0) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="w-full max-w-lg rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 via-white to-white p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
            <Building2 size={30} />
          </div>

          <h1 className="mt-5 text-2xl font-black text-slate-900">
            Akun ini belum terhubung ke pesantren
          </h1>

          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-600">
            Halaman ini untuk <strong>Admin Pesantren</strong> (pengurus yang
            ditunjuk di MPJApps). Klaim dulu akunnya memakai <strong>NIP</strong>{" "}
            pesantren, lalu tunggu persetujuan panitia.
          </p>

          <Link
            to="/klaim-akun"
            className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-green-500/25 transition"
          >
            Klaim akun Admin Pesantren
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6 pb-28">
      {/* ── HERO ── */}
      <PageHeader
        title="Kelola Anggota"
        description="Semua pendaftaran anggota dilakukan dari sini, anggota tidak mendaftar sendiri."
      >
<div className="mt-4 max-w-2xl rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-sm leading-relaxed text-amber-900">
            <strong>Cara masuk anggota: memakai NIAM.</strong> NIAM diambil dari
            data MPJApps pesantren. Anggota yang belum punya NIAM tidak bisa
            dibuatkan akun, lengkapi dulu datanya di MPJApps, lalu muat ulang
            halaman ini.
          </div>

          {/* ALUR */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-stretch">
            <div className="flex items-center gap-3 rounded-2xl bg-white/80 px-4 py-3 ring-1 ring-emerald-100">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 text-sm font-black text-white">
                1
              </span>
              <p className="text-sm font-semibold text-slate-700">
                Buatkan akun anggota
              </p>
            </div>

            <div className="hidden items-center sm:flex">
              <ArrowRight size={18} className="text-slate-300" />
            </div>

            <div className="flex items-center gap-3 rounded-2xl bg-white/80 px-4 py-3 ring-1 ring-emerald-100">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#e4b93a] to-[#c88f1e] text-sm font-black text-white">
                2
              </span>
              <p className="text-sm font-semibold text-slate-700">
                Daftarkan ke kegiatan
              </p>
            </div>
          </div>

          {institutions.length > 1 && (
            <div className="mt-6 max-w-md">
              <label htmlFor="lembaga-active" className="text-sm font-medium text-slate-700">
                Pesantren yang dikelola
              </label>

              <select id="lembaga-active"
                value={active?.mpjapps_id || ""}
                onChange={(e) => {
                  setInstitutionId(e.target.value);
                  setSelected([]);
                  setResult(null);
                }}
                className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-emerald-500"
              >
                {institutions.map((item) => (
                  <option key={item.mpjapps_id} value={item.mpjapps_id}>
                    {item.nama}
                  </option>
                ))}
              </select>
            </div>
          )}
      </PageHeader>

      {/* ── RINGKASAN ANGGOTA ── */}
      {!memberError && !memberLoading && (
      <div className="grid gap-6 sm:grid-cols-3">
        <StatCard
          variant="compact"
          title="Total anggota"
          value={ringkas.total}
          icon={Users}
          tone="sky"
        />
        <StatCard
          variant="compact"
          title="Sudah punya akun"
          value={ringkas.punyaAkun}
          icon={BadgeCheck}
          tone="emerald"
          progress={
            ringkas.total
              ? Math.round((ringkas.punyaAkun / ringkas.total) * 100)
              : 0
          }
          progressLabel={`${ringkas.punyaAkun}/${ringkas.total}`}
        />
        <StatCard
          variant="compact"
          title="Belum punya akun"
          value={ringkas.belumAkun}
          icon={UserRoundX}
          tone="amber"
          progress={
            ringkas.total
              ? Math.round((ringkas.belumAkun / ringkas.total) * 100)
              : 0
          }
          progressLabel={`${ringkas.belumAkun}/${ringkas.total}`}
        />
      </div>
      )}

      {/* ── DAFTAR ANGGOTA ── */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex flex-wrap items-center gap-2 font-black text-slate-900">
              <Users size={17} className="text-[#2a7d4b]" />
              Anggota {active?.nama}
              {!memberError && !memberLoading && <CountBadge value={ringkas.total} satuan="anggota" />}
            </h2>
            <p className="mt-0.5 text-sm text-slate-500">
              {memberError ? "Data anggota belum dapat dimuat" : memberLoading ? "Memuat data anggota…" : `${filtered.length} dari ${ringkas.total} anggota ditampilkan`}
            </p>
          </div>

          <button
            onClick={toggleAll}
            disabled={bisaDipilih.length === 0}
            className="rounded-xl px-3 py-2 text-xs font-bold text-[#2a7d4b] transition hover:bg-emerald-50 disabled:opacity-40"
          >
            {semuaTerpilih ? "Batal pilih semua" : "Pilih semua yang bisa dipilih"}
          </button>
        </div>

        {debugAktif && (
          <pre className="mt-4 max-h-80 overflow-auto rounded-2xl bg-slate-900 p-4 text-[11px] leading-relaxed text-emerald-200">
{diag || "menunggu render…"}
          </pre>
        )}

        {/* Pencarian + filter status */}
        <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input aria-label="Cari nama anggota"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama anggota…"
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-4 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {FILTER.map((f) => (
              <button
                key={f.key}
                onClick={() => gantiTab(f.key)}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  filter === f.key
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {memberError ? (
          <div role="alert" className="mt-5 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-amber-950">
            <p className="font-bold">Daftar anggota sementara tidak bisa dimuat</p>
            <p className="mt-2 text-sm">
              {memberFailure?.response?.data?.message || "Layanan data anggota MPJ sedang tidak tersedia."}
              {" "}Ini tidak berarti anggotanya terhapus. Jangan buat ulang akun atau pendaftaran.
            </p>
            <button type="button" onClick={() => retryMembers()} className="mt-4 min-h-11 rounded-xl bg-emerald-800 px-5 text-sm font-bold text-white hover:bg-emerald-900">
              Coba lagi
            </button>
          </div>
        ) : memberLoading ? (
          <SkeletonList rows={5} className="mt-6" />
        ) : filtered.length === 0 ? (
          <ListEmpty
            className="mt-5"
            icon={Users}
            title="Tidak ada anggota yang cocok"
            description={
              members.length === 0
                ? "Data anggota diambil dari MPJApps. Pastikan data anggota pesantren sudah sinkron di sana."
                : "Coba ubah kata kunci pencarian atau pilih filter status lain."
            }
          />
        ) : (
          <div className="mt-5 space-y-2">
            {filtered.map((member, idx) => {
              const st = statusMember(member);
              const StatusIcon = st.Icon;
              const dipilih = selected.includes(member.mpjapps_id);
              const namaTampil =
                (member.nama || "").trim() ||
                (member.niam
                  ? `Anggota NIAM ${member.niam}`
                  : "Anggota tanpa nama");
              const inisial =
                namaTampil.replace(/^Anggota\s+/i, "").trim().charAt(0).toUpperCase() ||
                "?";

              return (
                <div
                  key={member.mpjapps_id || member.niam || `anggota-${idx}`}
                  data-baris-anggota={idx === 0 ? "1" : undefined}
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3.5 transition ${
                    dipilih
                      ? "border-emerald-300 bg-emerald-50/50"
                      : "border-slate-200 hover:border-slate-300 hover:bg-slate-50/60"
                  }`}
                >
                  <label
                    className={`flex min-w-0 basis-full items-center gap-3 sm:flex-1 ${
                      member.niam
                        ? "cursor-pointer"
                        : "cursor-not-allowed opacity-70"
                    }`}
                  >
                    <input
                      type="checkbox"
                      disabled={!member.niam}
                      checked={dipilih}
                      onChange={() => toggle(member)}
                      className="h-4 w-4 shrink-0 accent-[#2a7d4b]"
                    />

                    {member.foto ? (
                      <img
                        src={member.foto}
                        alt={namaTampil}
                        loading="lazy"
                        className="h-10 w-10 shrink-0 rounded-2xl bg-emerald-50 object-cover"
                      />
                    ) : (
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-100 to-emerald-50 text-sm font-black text-emerald-700 ring-1 ring-emerald-200">
                        {inisial}
                      </span>
                    )}

                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-slate-800">
                        {namaTampil}
                      </span>

                      <span className="block truncate text-xs text-slate-500">
                        {member.niam ? `NIAM ${member.niam}` : "Belum ber-NIAM"}
                        {member.jabatan ? ` · ${member.jabatan}` : ""}
                        {member.whatsapp ? ` · ${member.whatsapp}` : ""}
                      </span>
                    </span>
                  </label>

                  <div className="flex shrink-0 items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${st.kelas}`}
                    >
                      <StatusIcon size={12} />
                      {st.teks}
                    </span>

                    {member.punya_akun && (
                      <button
                        onClick={() => handleReset(member)}
                        title="Setel ulang sandi anggota"
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-50"
                      >
                        <KeyRound size={12} />
                        Reset sandi
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── HASIL AKSI ── */}
      {result && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 font-black text-slate-900">
              <ClipboardList size={17} className="text-[#2a7d4b]" />
              {result.jenis === "pendaftaran"
                ? "Hasil pendaftaran"
                : "Kredensial akun anggota"}
            </h2>

            <button
              onClick={() => setResult(null)}
              className="inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-500 transition hover:bg-slate-100"
            >
              <X size={13} />
              Tutup
            </button>
          </div>

          {result.jenis === "pendaftaran" ? (
            <div className="mt-4 space-y-3 text-sm">
              {result.lembaga && (
                <p className="text-slate-600">
                  Pesantren: <strong className="text-slate-900">{result.lembaga}</strong>
                </p>
              )}

              {result.dibuat?.length > 0 && (
                <div className="rounded-2xl bg-emerald-50 p-4 text-emerald-800">
                  <p className="flex flex-wrap items-center gap-2 font-bold">
                    <CheckCircle2 size={14} />
                    Berhasil didaftarkan
                    <CountBadge
                      value={
                        result.jumlah_anggota ??
                        new Set(result.dibuat.map((d) => d.user_id)).size
                      }
                      satuan="anggota"
                      tone="putih"
                    />
                  </p>
                  <ul className="mt-2 flex flex-wrap gap-1.5">
                    {[
                      ...new Map(
                        result.dibuat.map((d) => [d.user_id, d.nama || `#${d.user_id}`])
                      ).values(),
                    ].map((nama) => (
                      <li
                        key={nama}
                        className="rounded-full bg-white/70 px-2.5 py-1 text-[11px] font-semibold"
                      >
                        {nama}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {result.gagal?.length > 0 && (
                <div className="rounded-2xl bg-rose-50 p-4 text-rose-800">
                  <p className="flex flex-wrap items-center gap-2 font-bold">
                    Gagal didaftarkan
                    <CountBadge value={result.gagal.length} satuan="anggota" tone="putih" />
                  </p>
                  <ul className="mt-2 space-y-1 text-xs">
                    {result.gagal.map((item, i) => (
                      <li key={i}>
                        <strong>{item.nama || item.mpjapps_id}</strong>: {item.alasan}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {result.satu_tagihan && result.tagihan?.length > 0 && (
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    1 tagihan untuk semua anggota
                  </p>

                  {result.tagihan.map((t) => (
                    <div
                      key={t.order_id}
                      className="mt-2 flex items-start justify-between gap-3 border-t border-slate-200 pt-2"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-800">{t.nama}</p>
                        <p className="text-[11px] text-slate-500">
                          {t.anggota} anggota · {t.jumlah} pendaftaran
                          {t.discount > 0
                            ? ` · hemat Rp ${Number(t.discount).toLocaleString("id-ID")}`
                            : ""}
                        </p>
                        <p className="text-[11px] text-slate-500">Nomor tagihan {t.order_id}</p>
                      </div>

                      <p className="shrink-0 text-sm font-black text-slate-900">
                        Rp {Number(t.total).toLocaleString("id-ID")}
                      </p>
                    </div>
                  ))}

                  {result.tagihan[0]?.peserta?.length > 0 && (
                    <div className="mt-3 rounded-xl border border-slate-200 bg-white p-3">
                      <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                        Anggota di tagihan ini
                      </p>

                      <ul className="mt-2 divide-y divide-slate-100">
                        {result.tagihan[0].peserta.map((p, i) => (
                          <li
                            key={p.user_id || i}
                            className="flex items-start justify-between gap-3 py-1.5"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-slate-800">
                                {i + 1}. {p.nama}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {(p.kegiatan || []).join(" · ")}
                              </p>
                            </div>

                            <p className="shrink-0 text-[11px] font-bold text-slate-700">
                              Rp {Number(p.total).toLocaleString("id-ID")}
                            </p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
                    Bayar sekali di menu Pembayaran. Setelah lunas, semua anggota
                    pada tagihan ini ikut terverifikasi.
                  </p>
                </div>
              )}

              {!result.satu_tagihan && result.tagihan?.length > 0 && (
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    Tagihan per anggota
                  </p>

                  <div className="mt-2 divide-y divide-slate-200">
                    {result.tagihan.map((t) => (
                      <div
                        key={t.order_id || t.user_id}
                        className="flex items-start justify-between gap-3 py-2"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-800">
                            {t.nama}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {t.jumlah} kegiatan
                            {t.discount > 0
                              ? ` · hemat Rp ${Number(t.discount).toLocaleString("id-ID")}`
                              : ""}
                          </p>
                        </div>

                        <p className="shrink-0 text-sm font-black text-slate-900">
                          Rp {Number(t.total).toLocaleString("id-ID")}
                        </p>
                      </div>
                    ))}
                  </div>

                  <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
                    Setiap anggota punya tagihan sendiri. Buka menu Pembayaran untuk
                    melihat rincian dan mengunggah bukti transfer.
                  </p>
                </div>
              )}

              {result.dilewati?.length > 0 && (
                <div className="rounded-2xl bg-amber-50 p-4 text-amber-800">
                  <p className="flex flex-wrap items-center gap-2 font-bold">
                    Dilewati
                    <CountBadge
                      value={result.dilewati.length}
                      satuan="anggota"
                      tone="putih"
                    />
                  </p>
                  <ul className="mt-2 space-y-1 text-xs">
                    {result.dilewati.map((item, i) => (
                      <li key={i}>
                        {item.nama || item.mpjapps_id}: {item.alasan}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {result.belum_punya_akun?.length > 0 && (
                <div className="rounded-2xl bg-slate-50 p-4 text-slate-700">
                  <p className="flex flex-wrap items-center gap-2 font-bold">
                    Akun belum bisa dibuat
                    <CountBadge
                      value={result.belum_punya_akun.length}
                      satuan="anggota"
                      tone="putih"
                    />
                  </p>
                  <ul className="mt-2 space-y-1 text-xs">
                    {result.belum_punya_akun.map((item, i) => (
                      <li key={i}>
                        {item.nama || item.mpjapps_id} {item.niam ? `(NIAM ${item.niam})` : ""}
                        {item.alasan ? `: ${item.alasan}` : ""}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <div className="mt-4">
              {result.dibuat?.length > 0 ? (
                <>
                  <div className="overflow-x-auto rounded-2xl bg-slate-50 p-4">
                    <p className="mb-3 flex items-start gap-2 text-xs text-slate-500">
                      <Info size={13} className="mt-0.5 shrink-0" />
                      Bagikan kredensial ini ke anggota. Sandi hanya tampil sekali
                     , simpan sekarang.
                    </p>

                    <div className="space-y-2">
                      {result.dibuat.map((c, i) => (
                        <div
                          key={i}
                          className="rounded-xl border border-slate-200 bg-white p-3 text-sm"
                        >
                          <p className="font-semibold text-slate-800">{c.nama}</p>
                          <p className="mt-0.5 text-xs text-slate-600">
                            Login:{" "}
                            <strong className="font-mono">
                              {c.login || c.niam}
                            </strong>{" "}
                            · Sandi:{" "}
                            <strong className="font-mono">{c.password}</strong>
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={handleCopy}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700"
                  >
                    {copied ? <Check size={13} /> : <Copy size={13} />}
                    {copied ? "Tersalin" : "Salin semua kredensial"}
                  </button>
                </>
              ) : (
                <p className="text-sm text-slate-500">
                  Tidak ada akun baru yang dibuat.
                </p>
              )}

              {result.sudah_ada?.length > 0 && (
                <p className="mt-3 text-sm text-slate-600">
                  {result.sudah_ada.length} anggota sudah punya akun sebelumnya.
                </p>
              )}

              {result.gagal?.length > 0 && (
                <div className="mt-3 rounded-2xl bg-amber-50 p-4 text-amber-800">
                  <p className="flex flex-wrap items-center gap-2 font-bold">
                    Gagal dibuat
                    <CountBadge
                      value={result.gagal.length}
                      satuan="anggota"
                      tone="putih"
                    />
                  </p>
                  <ul className="mt-2 space-y-1 text-xs">
                    {result.gagal.map((item, i) => (
                      <li key={i}>
                        {item.nama || item.mpjapps_id}: {item.alasan}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          <Link
            to="/participant/my-events"
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-[#2a7d4b] hover:underline"
          >
            Lihat event anggota
            <ArrowRight size={15} />
          </Link>
        </div>
      )}

      {/* ── BULK ACTION BAR ── */}
      {selected.length > 0 && (
        <>
        {/* Di HP bar ini menempel di atas bottom-nav; di desktop tetap sticky. */}
        <div className="fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom,0px)+80px)] z-40 px-4 max-lg:mb-0! lg:sticky lg:bottom-4 lg:z-30 lg:px-0">
          <div className="mx-auto flex max-h-[calc(100dvh-5.75rem-env(safe-area-inset-bottom))] max-w-4xl flex-col overflow-hidden rounded-2xl border border-emerald-500/20 lg:max-h-[75dvh] bg-gradient-to-br from-[#2a7d4b] to-[#1c5039] text-white shadow-[0_20px_50px_rgba(42,125,75,0.4)]">
            {/* Panel pilih kegiatan */}
            {panelDaftar && (
              <div className="min-h-0 overflow-y-auto overscroll-contain border-b border-white/15 p-4 sm:p-5" role="region" aria-label="Pilih kegiatan untuk anggota" tabIndex={0}>
                <p className="text-sm font-bold text-white">Daftarkan ke kegiatan</p>

                <p className="mt-1 text-xs text-white/80">
                  Bisa pilih beberapa kegiatan sekaligus. Anggota yang ikut 2 lomba
                  atau lebih otomatis dapat potongan bundling (nominal dari panitia).
                </p>

                <p className="mt-2 rounded-xl bg-white/10 px-3 py-2 text-[11px] leading-relaxed text-white/90">
                  Kegiatan non-lomba (halaqoh, seminar, dll.) ditagih <strong>sekali</strong> untuk
                  semua anggota terpilih. Lomba tetap satu tagihan per anggota.
                </p>

                <label className="mt-2 flex items-start gap-2 rounded-xl bg-white/10 px-3 py-2 text-[11px] leading-relaxed text-white/90">
                  <input
                    type="checkbox"
                    checked={sertakanAdmin}
                    onChange={(e) => setSertakanAdmin(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-white/50"
                  />
                  <span>
                    Sertakan saya (Admin Pesantren) sebagai peserta kegiatan non-lomba
                    dalam tagihan ini.
                  </span>
                </label>

                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {kegiatanDaftar.map((event) => {
                    const dipilih = eventIds.includes(event.id);
                    const harga = Number(
                      event.harga_info?.harga ?? event.htm_berlaku ?? event.htm ?? 0
                    );

                    return (
                      <button
                        key={event.id}
                        type="button"
                        onClick={() =>
                          setEventIds((prev) =>
                            prev.includes(event.id)
                              ? prev.filter((id) => id !== event.id)
                              : [...prev, event.id]
                          )
                        }
                        className={`flex items-start gap-2.5 rounded-xl px-3 py-2.5 text-left transition ${
                          dipilih
                            ? "bg-white text-[#1c5039] shadow-lg"
                            : "bg-white/10 text-white hover:bg-white/20"
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                            dipilih
                              ? "border-[#2a7d4b] bg-[#2a7d4b] text-white"
                              : "border-white/50"
                          }`}
                        >
                          {dipilih && <CheckCircle2 size={11} />}
                        </span>

                        <span className="min-w-0">
                          <span className="block wrap-anywhere text-xs font-bold">
                            {event.nama}
                          </span>
                          <span
                            className={`block text-[11px] ${
                              dipilih ? "text-[#1c5039]/70" : "text-white/70"
                            }`}
                          >
                            {event.jenis === "lomba" ? "Lomba" : "Kegiatan"} ·{" "}
                            {harga > 0
                              ? `Rp ${harga.toLocaleString("id-ID")}/anggota`
                              : "Gratis"}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
                  <button
                    onClick={handleRegister}
                    disabled={bulkRegister.isPending || eventIds.length === 0}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-black text-[#1c5039] transition hover:bg-white/90 disabled:opacity-60"
                  >
                    <Send size={15} />
                    {bulkRegister.isPending
                      ? "Memproses…"
                      : `Daftarkan ke ${eventIds.length || 0} kegiatan`}
                  </button>

                  <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
                    <select aria-label="Pilih event"
                      value={eventId}
                      onChange={(e) => setEventId(e.target.value)}
                      className="rounded-xl border-0 bg-white/15 px-3 py-2 text-xs text-white outline-none sm:max-w-[240px]"
                    >
                      <option value="" className="text-slate-800">
                        Cetak tiket kegiatan
                      </option>
                      {events.map((event) => (
                        <option key={event.id} value={event.id} className="text-slate-800">
                          {event.nama}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={cetakTiketMassal}
                      disabled={siapkanTiket || !eventId}
                      title="Cetak tiket semua anggota yang sudah lunas pada kegiatan ini"
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/40 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/10 disabled:opacity-50"
                    >
                      <Printer size={14} />
                      {siapkanTiket ? "Menyiapkan…" : "Cetak tiket"}
                    </button>
                  </div>
                </div>

                {kegiatanDaftar.length === 0 && (
                  <p className="mt-2 text-xs text-white/80">
                    Belum ada kegiatan yang bisa didaftarkan.
                  </p>
                )}
              </div>
            )}

            <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 p-3 sm:p-5">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 text-sm font-black">
                  {selected.length}
                </span>
                <p className="text-sm font-bold text-white">
                  anggota terpilih
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={handleProvision}
                  disabled={busy}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-3 py-2.5 text-sm font-black text-[#1c5039] transition hover:bg-white/90 disabled:opacity-60"
                >
                  <UserPlus size={15} />
                  {busy ? "Memproses…" : "Buatkan Akun"}
                </button>

                <button
                  onClick={() => setPanelDaftar((v) => !v)}
                  aria-expanded={panelDaftar}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white/20 px-3 py-2.5 text-sm font-bold text-white transition hover:bg-white/30"
                >
                  <Send size={15} />
                  {panelDaftar ? "Tutup pilihan" : "Pilih kegiatan"}
                </button>

                <button
                  onClick={() => {
                    setSelected([]);
                    setPanelDaftar(false);
                  }}
                  title="Batalkan pilihan"
                  aria-label="Batalkan pilihan anggota"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-white/80 transition hover:bg-white/15"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>
        {/* Ruang cadangan supaya kartu terbawah tidak tertutup bar mengambang. */}
        <div className="h-48 lg:hidden" aria-hidden="true" />
        </>
      )}

      {/* ── BLOK CETAK TIKET MASSAL (hanya tampil saat dicetak) ── */}
      {massal && (
        <div id="tiket-massal-print" className="hidden bg-white text-slate-900 print:block">
          <div className="mb-4 text-center">
            <p className="text-lg font-bold">{massal.event?.nama}</p>
            <p className="text-sm">
              {massal.lembaga?.nama} · {massal.tiket.length} tiket
            </p>
            <p className="text-xs text-slate-500">
              Dicetak {new Date().toLocaleString("id-ID")}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {massal.tiket.map((t) => (
              <div
                key={t.ticket_id}
                className="break-inside-avoid rounded-xl border border-slate-300 p-3 text-center"
              >
                <p className="truncate text-sm font-bold">{t.nama_peserta}</p>
                <p className="text-[11px] text-slate-500">
                  {t.niam ? `NIAM ${t.niam}` : "Peserta umum"}
                </p>

                {/* Nomor tiket bukan isi QR yang sah; tanpa token jangan cetak QR.
                    QR sekitar 4 cm dengan margin putih: ukuran 2,9 cm sebelumnya
                    sulit dipindai dari kertas biasa (evaluasi 2026). */}
                <div className="mx-auto my-2 w-[168px] bg-white p-[9px]">
                  {t.qr_code_content ? (
                    <QrGambar value={t.qr_code_content} size={150} />
                  ) : (
                    <p className="flex h-[150px] items-center justify-center text-[11px] text-slate-600">
                      QR belum tersedia. Buka ulang halaman ini.
                    </p>
                  )}
                </div>

                <p className="text-[11px] text-slate-500">
                  {t.order_id || `#${t.ticket_id}`}
                </p>
                <p className="text-[11px] font-semibold">
                  {t.is_scanned ? "SUDAH HADIR" : "Belum hadir"}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-4 flex justify-center gap-3 print:hidden">
            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-xl bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Cetak lagi
            </button>

            <button
              type="button"
              onClick={() => setMassal(null)}
              className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-600"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
