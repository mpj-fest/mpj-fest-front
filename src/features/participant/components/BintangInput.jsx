import { Star } from "lucide-react";

const LABEL = ["", "Sangat kurang", "Kurang", "Cukup", "Baik", "Sangat baik"];

/**
 * Pilihan bintang 1 sampai 5 memakai radio asli, jadi bisa dipakai dengan
 * keyboard (panah kiri/kanan) dan dibaca pembaca layar.
 */
export default function BintangInput({ name, label, value, onChange, disabled }) {
  return (
    <fieldset disabled={disabled} className="min-w-0">
      <legend className="text-sm font-semibold text-slate-800">{label}</legend>

      <div className="mt-2 flex flex-wrap items-center gap-1">
        {[1, 2, 3, 4, 5].map((n) => {
          const nyala = value >= n;
          return (
            <label key={n} className="cursor-pointer has-[:disabled]:cursor-not-allowed">
              <input
                type="radio"
                name={name}
                value={n}
                checked={value === n}
                onChange={() => onChange(n)}
                className="peer sr-only"
              />
              <span className="sr-only">{`${n} bintang, ${LABEL[n]}`}</span>
              <Star
                aria-hidden="true"
                size={34}
                strokeWidth={1.6}
                className={`m-0.5 rounded-md p-0.5 transition peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#2a7d4b] hover:scale-110 ${
                  nyala ? "fill-[#e4b93a] text-[#c88f1e]" : "fill-transparent text-slate-300"
                }`}
              />
            </label>
          );
        })}

        <span className="ml-2 text-sm text-slate-600" aria-live="polite">
          {value ? LABEL[value] : "Belum dipilih"}
        </span>
      </div>
    </fieldset>
  );
}
