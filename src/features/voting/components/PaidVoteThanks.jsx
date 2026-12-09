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
      <svg aria-hidden="true" viewBox="0 0 200 152" className="mx-auto h-36 w-auto">
        <ellipse cx="100" cy="139" rx="48" ry="6" fill="#207553" opacity=".16" />
        <path d="M35 51v16m-8-8h16m125 20v12m-6-6h12M156 29v16m-8-8h16" stroke="#bc850e" strokeWidth="3" strokeLinecap="round" className="motion-safe:animate-[pulse_0.8s_ease-in-out_2]" />
        <g className="origin-center motion-safe:animate-[bounce_0.85s_ease-in-out_2]">
          <path d="M59 87 54 45q0-8 8-5l25 15q13-3 26 0l25-15q8-3 8 5l-5 42c13 38-15 46-41 46s-54-8-41-46Z" fill="#ffd685" stroke="#653c20" strokeWidth="3" strokeLinejoin="round" />
          <path d="m62 50 4 22 16-11Zm76 0-4 22-16-11Z" fill="#ec9d93" />
          <path d="m92 56 4 13m12-13-4 13" stroke="#bc7135" strokeWidth="3" strokeLinecap="round" />
          <path d="M74 85q5-7 10 0m32 0q5-7 10 0m-26 9v5q-5 6-10 0m10 0q5 6 10 0" fill="none" stroke="#653c20" strokeWidth="3" strokeLinecap="round" />
          <path d="M95 92q5-3 10 0l-5 4Z" fill="#83513e" stroke="#83513e" strokeLinejoin="round" />
          <ellipse cx="73" cy="96" rx="7" ry="4" fill="#eea38e" />
          <ellipse cx="127" cy="96" rx="7" ry="4" fill="#eea38e" />
          <path d="M100 138c-6-4-16-10-16-18 0-8 10-12 16-5 6-7 16-3 16 5 0 8-10 14-16 18Z" fill="#25865d" />
          <ellipse cx="82" cy="123" rx="7" ry="5" fill="#ffd685" stroke="#653c20" strokeWidth="2" />
          <ellipse cx="118" cy="123" rx="7" ry="5" fill="#ffd685" stroke="#653c20" strokeWidth="2" />
        </g>
      </svg>
      <h2 id="paid-vote-thanks" className="mt-2 text-2xl font-black">Terima kasih votenya!</h2>
      <p className="mt-2 text-sm text-emerald-900">{count.toLocaleString("id-ID")} vote berbayar sudah masuk ke karya pilihanmu.</p>
      <button type="button" onClick={onDone} className="mt-6 min-h-11 w-full rounded-2xl bg-emerald-800 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800">
        Kembali ke daftar karya
      </button>
    </dialog>
  );
}
