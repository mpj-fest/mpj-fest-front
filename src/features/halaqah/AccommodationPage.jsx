import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import LoadingState from "@/components/shared/LoadingState";
import { accommodationApi, halaqahError } from "./api";

const input = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900";
const emptyRoom = { name: "", gender: "putra", capacity: "", location: "", active: true };
const roomPayload = (room) => ({ name: room.name.trim(), gender: room.gender, capacity: Number(room.capacity), location: room.location.trim(), active: room.active });

export default function AccommodationPage() {
  const { eventId } = useParams();
  const client = useQueryClient();
  const [room, setRoom] = useState(emptyRoom);
  const [editingId, setEditingId] = useState(null);
  const [sessionId, setSessionId] = useState("");
  const [enabled, setEnabled] = useState(false);
  const [settingChanged, setSettingChanged] = useState(false);
  const [moves, setMoves] = useState({});
  const [manual, setManual] = useState({ id: "", roomId: "", reason: "" });
  const key = ["halaqah-accommodation", eventId];
  const { data, isPending, error, refetch } = useQuery({ queryKey: key, queryFn: () => accommodationApi.overview(eventId), retry: false });
  const { data: rooms, error: roomError, refetch: refetchRooms } = useQuery({ queryKey: ["halaqah-rooms", eventId], queryFn: () => accommodationApi.rooms(eventId), retry: false });
  const refresh = () => { client.invalidateQueries({ queryKey: key }); client.invalidateQueries({ queryKey: ["halaqah-rooms", eventId] }); };
  const settings = useMutation({ mutationFn: (payload) => accommodationApi.settings(eventId, payload), onSuccess: () => { setSettingChanged(false); refresh(); toast.success("Pengaturan check-in tersimpan."); }, onError: (err) => toast.error(halaqahError(err)) });
  const saveRoom = useMutation({ mutationFn: (payload) => editingId ? accommodationApi.updateRoom(eventId, editingId, payload) : accommodationApi.createRoom(eventId, payload), onSuccess: () => { setEditingId(null); setRoom(emptyRoom); refresh(); toast.success("Kamar tersimpan."); }, onError: (err) => toast.error(halaqahError(err)) });
  const removeRoom = useMutation({ mutationFn: (id) => accommodationApi.deleteRoom(eventId, id), onSuccess: () => { refresh(); toast.success("Kamar dihapus."); }, onError: (err) => toast.error(halaqahError(err)) });
  const move = useMutation({ mutationFn: ({ id, roomId, reason }) => accommodationApi.assignRoom(eventId, id, { room_id: roomId ? Number(roomId) : null, reason: reason.trim() }), onSuccess: () => { refresh(); toast.success("Penempatan diperbarui."); }, onError: (err) => toast.error(halaqahError(err)) });

  if (isPending) return <LoadingState bentuk="tabel" label="Memuat penginapan…" />;
  if (error) return <div role="alert" className="rounded-xl bg-red-50 p-5 text-red-800">{halaqahError(error)} <button className="underline" onClick={() => refetch()}>Coba lagi</button></div>;
  const active = settingChanged ? enabled : Boolean(data?.enabled);
  const selectedSession = settingChanged ? sessionId : String(data?.checkin_session_id ?? "");
  const availableRooms = Array.isArray(rooms) ? rooms : data?.rooms || [];
  const queue = Array.isArray(data?.queue) ? data.queue : [];
  return <main className="mx-auto max-w-5xl space-y-6 pb-16">
    <header className="rounded-3xl bg-emerald-900 p-7 text-white">
      <Link to={`/super-admin/events/${eventId}/halaqah`} className="text-sm text-emerald-100 underline">← Pengaturan Halaqah</Link>
      <h1 className="mt-3 text-3xl font-bold">Penginapan Halaqah</h1>
      <p className="mt-2 text-emerald-100">Kamar dialokasikan setelah scan pertama pada sesi check-in yang dipilih. Fitur nonaktif sampai Anda mengaktifkannya.</p>
    </header>
    <section className="rounded-2xl border bg-white p-6">
      <h2 className="text-xl font-bold">Sesi check-in penginapan</h2>
      <label className="mt-4 flex gap-2 text-sm"><input type="checkbox" checked={active} onChange={(e) => { setSettingChanged(true); setEnabled(e.target.checked); setSessionId(selectedSession); }} /> Aktifkan penempatan kamar otomatis</label>
      <label className="mt-4 block text-sm font-medium">Sesi pemicu
        <select className={`${input} mt-1`} value={selectedSession} onChange={(e) => { setSettingChanged(true); setEnabled(active); setSessionId(e.target.value); }}><option value="">Pilih sesi check-in</option>{(data?.sessions || []).filter((s) => s.is_active || String(s.id) === selectedSession).map((s) => <option key={s.id} value={s.id}>{s.nama}{!s.is_active ? " (nonaktif)" : ""}</option>)}</select>
      </label>
      <button type="button" disabled={settings.isPending || (active && !selectedSession)} onClick={() => settings.mutate({ enabled: active, checkin_session_id: selectedSession ? Number(selectedSession) : null })} className="mt-4 rounded-xl bg-emerald-700 px-4 py-2 font-semibold text-white disabled:opacity-50">Simpan pengaturan</button>
    </section>
    <section className="rounded-2xl border bg-white p-6">
      <h2 className="text-xl font-bold">Master kamar</h2>
      <p className="mt-1 text-sm text-slate-600">Kapasitas dan jenis kelamin kamar membatasi penempatan. Kamar yang telah terisi tidak dapat dihapus.</p>
      {roomError && <p role="alert" className="mt-3 text-red-700">{halaqahError(roomError)} <button onClick={() => refetchRooms()} className="underline">Coba lagi</button></p>}
      <form className="mt-4 grid gap-3 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); saveRoom.mutate(roomPayload(room)); }}>
        <label className="text-sm">Nama kamar<input required maxLength={100} className={input} value={room.name} onChange={(e) => setRoom({ ...room, name: e.target.value })} /></label>
        <label className="text-sm">Jenis kelamin<select className={input} value={room.gender} onChange={(e) => setRoom({ ...room, gender: e.target.value })}><option value="putra">Putra</option><option value="putri">Putri</option></select></label>
        <label className="text-sm">Kapasitas<input required type="number" min="1" step="1" className={input} value={room.capacity} onChange={(e) => setRoom({ ...room, capacity: e.target.value })} /></label>
        <label className="text-sm">Lokasi<input className={input} value={room.location} onChange={(e) => setRoom({ ...room, location: e.target.value })} /></label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={room.active} onChange={(e) => setRoom({ ...room, active: e.target.checked })} /> Kamar aktif</label>
        <div className="flex gap-2"><button disabled={saveRoom.isPending} className="rounded-xl bg-emerald-700 px-4 py-2 text-white disabled:opacity-50">{editingId ? "Simpan perubahan" : "Tambah kamar"}</button>{editingId && <button type="button" onClick={() => { setRoom(emptyRoom); setEditingId(null); }} className="rounded-xl border px-4 py-2">Batal</button>}</div>
      </form>
      <div className="mt-5 space-y-2">{availableRooms.length === 0 && !roomError && <p className="text-sm text-slate-600">Belum ada kamar.</p>}{availableRooms.map((r) => <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3 text-sm"><div><strong>{r.name}</strong> · {r.gender === "putri" ? "Putri" : "Putra"} · {r.occupied ?? 0}/{r.capacity} terisi · {r.location || "Lokasi belum diisi"}{!r.active && " · Nonaktif"}</div><div className="flex gap-3"><button className="text-emerald-700 underline" onClick={() => { setEditingId(r.id); setRoom({ name: r.name, gender: r.gender, capacity: String(r.capacity), location: r.location || "", active: Boolean(r.active) }); }}>Ubah</button><button disabled={removeRoom.isPending || Number(r.occupied) > 0} className="text-red-700 underline disabled:opacity-40" onClick={() => { if (window.confirm(`Hapus kamar ${r.name}?`)) removeRoom.mutate(r.id); }}>Hapus</button></div></div>)}</div>
    </section>
    <section className="rounded-2xl border bg-white p-6"><h2 className="text-xl font-bold">Antrean pelayanan & penempatan manual</h2><p className="mt-1 text-sm text-slate-600">Peserta tanpa kamar setelah check-in ditangani panitia. Sertakan alasan setiap pemindahan.</p>
      <form className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4" onSubmit={(e) => { e.preventDefault(); move.mutate({ ...manual, id: Number(manual.id) }); }}>
        <h3 className="font-semibold">Pindahkan peserta yang sudah ditempatkan</h3>
        <p className="text-sm text-slate-600">Masukkan ID pendaftaran dari tiket peserta. Peserta harus sudah check-in pada sesi pemicu; server memeriksa kapasitas dan jenis kelamin.</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-3"><label className="text-sm">ID pendaftaran<input required type="number" min="1" className={input} value={manual.id} onChange={(e) => setManual({ ...manual, id: e.target.value })} /></label><label className="text-sm">Kamar tujuan<select className={input} value={manual.roomId} onChange={(e) => setManual({ ...manual, roomId: e.target.value })}><option value="">Antrean pelayanan (tanpa kamar)</option>{availableRooms.filter((r) => r.active).map((r) => <option key={r.id} value={r.id}>{r.name} · {r.gender} · sisa {r.remaining}</option>)}</select></label><label className="text-sm">Alasan<input required minLength={3} className={input} value={manual.reason} onChange={(e) => setManual({ ...manual, reason: e.target.value })} /></label></div>
        <button disabled={move.isPending || !manual.reason.trim()} className="mt-3 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">Pindahkan peserta</button>
      </form>
      {queue.length === 0 ? <p className="mt-4 text-sm text-slate-600">Tidak ada peserta dalam antrean.</p> : <div className="mt-4 space-y-3">{queue.map((person) => { const id = person.registration_id; const choice = moves[id] || { roomId: "", reason: "" }; return <form key={id} className="rounded-xl border p-4" onSubmit={(e) => { e.preventDefault(); move.mutate({ id, ...choice }); }}><p className="font-semibold">{person.nama_peserta || person.name || `Pendaftaran #${id}`} <span className="text-sm font-normal text-slate-600">#{id} · {person.jenis_kelamin || person.gender || "Jenis kelamin belum tersedia"}</span></p><div className="mt-3 grid gap-2 sm:grid-cols-2"><label className="text-sm">Kamar<select className={input} value={choice.roomId} onChange={(e) => setMoves({ ...moves, [id]: { ...choice, roomId: e.target.value } })}><option value="">Antrean pelayanan (tanpa kamar)</option>{availableRooms.filter((r) => r.active && r.gender === (person.jenis_kelamin || person.gender)).map((r) => <option key={r.id} value={r.id}>{r.name} · sisa {r.remaining ?? "?"}</option>)}</select></label><label className="text-sm">Alasan<input required className={input} value={choice.reason} onChange={(e) => setMoves({ ...moves, [id]: { ...choice, reason: e.target.value } })} /></label></div><button disabled={move.isPending || !choice.reason.trim()} className="mt-3 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">Simpan penempatan</button></form>; })}</div>}
    </section>
  </main>;
}
