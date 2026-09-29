export default function FestivalHero({
  festival,
}) {
  return (
    <div
      className="
      rounded-3xl
      bg-gradient-to-r
      from-[#2a7d4b]
      to-[#c88f1e]

      text-white

      p-8
      "
    >
      <p className="text-sm text-white/80">
        Festival Aktif
      </p>

      <h1
        className="
        text-4xl
        font-black
        mt-2
        "
      >
        {festival.nama}
      </h1>

      <p className="mt-4 text-white/90">
        {festival.lokasi}
      </p>

      <p className="mt-2 text-sm text-white/80">
        {festival.tanggal_mulai}
        {" - "}
        {festival.tanggal_selesai}
      </p>
    </div>
  );
}