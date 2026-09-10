import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Building2,
  Users,
  CheckCircle2,
  AlertTriangle,
  Send,
  Search,
  Info,
} from "lucide-react";
import { toast } from "sonner";

import {
  useMyInstitutions,
  useInstitutionMembers,
} from "../hooks/useInstitutions";
import { useEvents } from "@/features/event/hooks/useEvents";
import { useBulkRegister } from "@/features/registration/hooks/useRegisterLembaga";
import LoadingState from "@/components/shared/LoadingState";

/**
 * Fase B revisi major: panel Admin Pesantren.
 * - Lihat anggota lembaganya (sumber MPJApps)
 * - Daftarkan beberapa anggota sekaligus ke event NON-LOMBA
 *   (peserta = anggota; pembayaran per anggota)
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

  const { data: eventData } = useEvents("all");
  const events = (eventData?.data || []).filter((e) => e.jenis !== "lomba");

  const [selected, setSelected] = useState([]);
  const [eventId, setEventId] = useState("");
  const [search, setSearch] = useState("");
  const [result, setResult] = useState(null);

  const bulkRegister = useBulkRegister();

  const filtered = members.filter((m) =>
    (m.nama || "").toLowerCase().includes(search.toLowerCase())
  );

  const toggle = (member) => {
    if (!member.punya_akun) return;

    setSelected((prev) =>
      prev.includes(member.mpjapps_id)
        ? prev.filter((id) => id !== member.mpjapps_id)
        : [...prev, member.mpjapps_id]
    );
  };

  const handleSubmit = async () => {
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

      setResult(res?.data || null);
      setSelected([]);
      toast.success(res?.message || "Pendaftaran berhasil");
    } catch (err) {
      toast.error(err.response?.data?.message || "Gagal mendaftarkan anggota");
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
            <p className="font-semibold">Anda bukan Admin Pesantren</p>

            <p className="mt-1 text-amber-700">
              Halaman ini untuk pengurus/PIC pesantren (Admin Pesantren) yang
              ditunjuk di MPJApps. Pastikan akun sudah diklaim dengan NIAM Anda.
            </p>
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
            Kelola Lembaga
          </h1>

          <p className="mt-2 max-w-2xl text-slate-500">
            Daftarkan anggota lembaga Anda pada event non-lomba (sarasehan,
            halaqah, seminar). Data anggota bersumber dari MPJApps.
          </p>
        </div>
      </div>

      {institutions.length > 1 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <label className="text-sm font-medium text-slate-700">Lembaga</label>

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

      <div className="grid gap-6 lg:grid-cols-3">
        {/* DAFTAR ANGGOTA */}
        <div className="lg:col-span-2 rounded-3xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-2">
            <Users size={16} className="text-[#2a7d4b]" />
            <h2 className="font-semibold text-slate-900">
              Anggota {active?.nama}
            </h2>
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
              Tidak ada anggota aktif yang cocok.
            </p>
          ) : (
            <div className="mt-4 space-y-2">
              {filtered.map((member) => (
                <label
                  key={member.mpjapps_id}
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border p-3 transition ${
                    member.punya_akun
                      ? "border-slate-200 hover:bg-slate-50"
                      : "border-slate-100 bg-slate-50/60 opacity-70"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      disabled={!member.punya_akun}
                      checked={selected.includes(member.mpjapps_id)}
                      onChange={() => toggle(member)}
                      className="h-4 w-4 accent-[#2a7d4b]"
                    />

                    <span>
                      <span className="block text-sm font-medium text-slate-800">
                        {member.nama}
                      </span>

                      <span className="block text-xs text-slate-500">
                        {member.niam ? `NIAM ${member.niam}` : "Tanpa NIAM"}
                        {member.jabatan ? ` · ${member.jabatan}` : ""}
                      </span>
                    </span>
                  </span>

                  {member.punya_akun ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                      <CheckCircle2 size={12} />
                      Punya akun
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700">
                      <AlertTriangle size={12} />
                      Belum klaim akun
                    </span>
                  )}
                </label>
              ))}
            </div>
          )}
        </div>

        {/* PANEL DAFTAR */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6">
          <h2 className="font-semibold text-slate-900">Daftarkan ke Event</h2>

          <p className="mt-1 text-sm text-slate-500">
            Pilih event non-lomba, lalu daftarkan anggota terpilih sekaligus.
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
            <strong className="text-slate-900">{selected.length} anggota</strong>
          </div>

          <button
            onClick={handleSubmit}
            disabled={bulkRegister.isPending}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] px-5 py-3 font-semibold text-white transition-all hover:shadow-md disabled:opacity-60"
          >
            <Send size={16} />
            {bulkRegister.isPending ? "Memproses…" : "Daftarkan Anggota"}
          </button>

          <p className="mt-3 flex items-start gap-2 text-xs text-slate-500">
            <Info size={14} className="mt-0.5 shrink-0" />
            Anggota yang belum punya akun MPJ Fest harus klaim akun dengan NIAM
            dulu sebelum bisa didaftarkan.
          </p>

          {/* HASIL */}
          {result && (
            <div className="mt-5 space-y-3 border-t border-slate-100 pt-4 text-xs">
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
                  <p className="font-medium">Belum punya akun:</p>

                  <ul className="mt-1 list-inside list-disc space-y-0.5">
                    {result.belum_punya_akun.map((item, i) => (
                      <li key={i}>
                        {item.nama} {item.niam ? `(NIAM ${item.niam})` : ""}
                      </li>
                    ))}
                  </ul>
                </div>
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
