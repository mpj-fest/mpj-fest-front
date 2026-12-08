import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Crown, MapPin, Trophy } from "lucide-react";

import api from "@/lib/axios";

const MEDAL = ["🥇", "🥈", "🥉"];

/**
 * Arsip Juara / Museum Digital.
 *
 * Sumber data: /winners/public (hanya arsip yang sudah diterbitkan Super
 * Admin). Bagian ini sengaja tidak dirender bila belum ada arsip agar landing
 * page tidak menampilkan bagian kosong.
 */
export default function MuseumJuaraSection() {
  const { data } = useQuery({
    queryKey: ["winners-public"],
    queryFn: async () => {
      const res = await api.get("/winners/public");
      return res.data;
    },
    staleTime: 300_000,
  });

  const edisiList = data?.data || [];
  const [edisiAktif, setEdisiAktif] = useState(null);

  const edisi = useMemo(() => {
    if (edisiList.length === 0) return null;

    return (
      edisiList.find((item) => item.edisi === edisiAktif) || edisiList[0]
    );
  }, [edisiList, edisiAktif]);

  if (edisiList.length === 0) return null;

  return (
    <section id="museum-juara" className="bg-fest-canvas py-20">
      <div className="mx-auto max-w-6xl px-4">
        <div className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-amber-700">
            <Crown size={14} />
            Museum Digital
          </span>

          <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
            Arsip Juara MPJ Fest
          </h2>

          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-600">
            Pemenang dari edisi sebelumnya. Arsip ini diperbarui panitia setelah
            penetapan juara.
          </p>
        </div>

        {edisiList.length > 1 && (
          <div className="mt-8 flex flex-wrap justify-center gap-2">
            {edisiList.map((item) => (
              <button
                key={item.edisi}
                type="button"
                onClick={() => setEdisiAktif(item.edisi)}
                className={`rounded-full px-4 py-2 text-sm font-semibold ring-1 transition ${
                  edisi?.edisi === item.edisi
                    ? "bg-emerald-600 text-white ring-emerald-600"
                    : "bg-white text-slate-600 ring-slate-200 hover:ring-emerald-300"
                }`}
              >
                {item.edisi}
              </button>
            ))}
          </div>
        )}

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {(edisi?.cabang || []).map((cabang) => (
            <div
              key={cabang.cabang}
              className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Trophy size={16} className="text-amber-500" />
                {cabang.cabang}
              </div>

              <ul className="mt-4 space-y-3">
                {cabang.pemenang.map((orang) => (
                  <li key={orang.id} className="flex items-start gap-3">
                    <span className="mt-0.5 text-lg leading-none">
                      {MEDAL[orang.peringkat - 1] || "🏅"}
                    </span>

                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        {orang.nama_pemenang}
                      </p>

                      {orang.asal_lembaga && (
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                          <MapPin size={11} />
                          {orang.asal_lembaga}
                        </p>
                      )}

                      {orang.keterangan && (
                        <p className="mt-1 text-xs text-slate-400">
                          {orang.keterangan}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
