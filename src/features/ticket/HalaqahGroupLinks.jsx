import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { halaqahGroups, readGroupClicks, recordGroupClick } from "./halaqahGroups";

export default function HalaqahGroupLinks({ ticket, registrationId }) {
  const [clickCount, setClickCount] = useState(0);
  const groups = halaqahGroups(ticket);
  const clicked = readGroupClicks(window.localStorage, registrationId);
  return <section aria-label="Grup WhatsApp Halaqah" className="rounded-2xl border-2 border-emerald-400 bg-emerald-50 p-5 shadow-sm sm:p-7">
    <h2 className="flex items-center gap-2 text-xl font-bold text-emerald-950"><MessageCircle size={24} /> Dua grup WhatsApp wajib</h2>
    <p className="mt-2 text-sm text-emerald-950">Buka kedua tautan di bawah lalu ajukan bergabung ke masing-masing grup. Menekan tautan hanya mencatat bahwa Anda membukanya di perangkat ini; keanggotaan grup WhatsApp tidak dapat diverifikasi di sini. QR tiket tetap dapat digunakan.</p>
    <div className="mt-5 grid gap-4 sm:grid-cols-2">
      {groups.map((group) => <div key={group.id} className="rounded-2xl border border-emerald-200 bg-white p-4">
        <h3 className="font-bold text-slate-900">{group.label}{group.id === "commission" ? ` · ${ticket.halaqah.commission?.name || ticket.halaqah.commission || "Komisi"}` : ""}</h3>
        {group.url ? <>
          <a href={group.url} target="_blank" rel="noopener noreferrer" onClick={() => { recordGroupClick(window.localStorage, registrationId, group.id, group.url); setClickCount(clickCount + 1); }} className="mt-3 inline-flex min-h-11 items-center rounded-xl bg-emerald-700 px-4 py-2 font-bold text-white hover:bg-emerald-800">Buka {group.label} →</a>
          <p className="mt-2 text-sm text-slate-600">{clicked[group.id] === group.url ? "Tautan sudah dibuka di perangkat ini; keanggotaan belum terverifikasi." : "Belum dibuka di perangkat ini."}</p>
        </> : <p className="mt-3 text-sm font-semibold text-amber-800">Tautan {group.label.toLowerCase()} belum tersedia. Hubungi panitia untuk tautan grup ini.</p>}
      </div>)}
    </div>
  </section>;
}
