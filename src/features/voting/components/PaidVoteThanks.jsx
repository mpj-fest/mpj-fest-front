import { useEffect, useRef } from "react";

export default function PaidVoteThanks({ count, onDone }) {
  const dialog = useRef(null);

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="paid-vote-thanks"
      onCancel={(event) => {
        event.preventDefault();
        onDone();
      }}
      className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-sm overflow-y-auto rounded-[32px] border border-amber-200 bg-[#fffcf2] p-6 text-center text-emerald-950 shadow-2xl backdrop:bg-emerald-950/65 sm:p-8"
    >
      <div aria-hidden="true" className="relative mx-auto flex h-44 w-44 items-center justify-center rounded-full bg-[radial-gradient(circle,_#e5f5dc_0%,_#f3f9e7_55%,_transparent_75%)] sm:h-48 sm:w-48">
        <span className="absolute left-0 top-8 text-lg text-amber-500">✦</span>
        <span className="absolute right-1 top-5 text-xl text-amber-500">✧</span>
        <span className="absolute bottom-4 right-1 text-sm text-amber-500">✦</span>
        <picture>
          <source media="(prefers-reduced-motion: reduce)" srcSet="/kucing-terima-kasih-still.webp" />
          <img
            src="/kucing-terima-kasih.webp"
            alt=""
            width="280"
            height="280"
            className="relative z-10 h-40 w-40 object-contain sm:h-44 sm:w-44"
          />
        </picture>
      </div>
      <h2 id="paid-vote-thanks" className="mt-2 text-2xl font-black">Terima kasih votenya!</h2>
      <p className="mt-2 text-sm text-emerald-900">{count.toLocaleString("id-ID")} vote berbayar sudah masuk ke karya pilihanmu.</p>
      <button type="button" onClick={onDone} className="mt-6 min-h-11 w-full rounded-2xl bg-emerald-800 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800">
        Kembali ke daftar karya
      </button>
    </dialog>
  );
}
