import{a as e,n as t,t as n}from"./jsx-runtime-DUXOgzKQ.js";import{t as r}from"./calendar-BH_0HuHh.js";import{t as i}from"./link-CAZLY6c7.js";import{t as a}from"./save-BzFQio2g.js";import{B as o,C as s,F as c,H as l,K as u,V as d,_ as f}from"./index-CAaKTs0g.js";import{n as p,r as m}from"./votingService-Bv9fAgWK.js";var h=e(t(),1);function g(e){return l({queryKey:[`voting`,e],queryFn:()=>p(e),enabled:!!e})}function _(){return d({mutationFn:({eventId:e,payload:t})=>m(e,t),onSuccess:()=>{o.success(`Pengaturan voting berhasil disimpan`)},onError:e=>{o.error(e.response?.data?.message||`Gagal menyimpan pengaturan voting`)}})}var v=n();function y(){let{eventId:e}=u(),{data:t}=g(e),n=_(),[o,l]=(0,h.useState)({waktu_buka:``,waktu_tutup:``,batas_voting:1,harga_vote:``});return(0,h.useEffect)(()=>{t?.data&&l({waktu_buka:t.data.waktu_buka?.slice(0,16)||``,waktu_tutup:t.data.waktu_tutup?.slice(0,16)||``,batas_voting:t.data.batas_voting||1,harga_vote:t.data.harga_vote??``})},[t]),(0,v.jsxs)(`div`,{className:`space-y-8`,children:[(0,v.jsxs)(`div`,{className:`relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8`,children:[(0,v.jsx)(`div`,{className:`absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white`}),(0,v.jsxs)(`div`,{className:`relative`,children:[(0,v.jsxs)(`span`,{className:`inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200`,children:[(0,v.jsx)(s,{size:12}),`Voting Configuration`]}),(0,v.jsx)(`h1`,{className:`mt-4 text-3xl font-bold tracking-tight text-slate-900`,children:`Pengaturan Voting`}),(0,v.jsx)(`p`,{className:`mt-2 text-slate-500`,children:`Atur periode voting dan jumlah suara yang dapat diberikan peserta.`})]})]}),(0,v.jsx)(`form`,{onSubmit:t=>{t.preventDefault(),n.mutate({eventId:e,payload:o})},className:`rounded-3xl border border-slate-200 bg-white p-6`,children:(0,v.jsxs)(`div`,{className:`space-y-5`,children:[(0,v.jsxs)(`div`,{children:[(0,v.jsxs)(`label`,{className:`mb-2 flex items-center gap-2 text-sm font-medium text-slate-700`,children:[(0,v.jsx)(r,{size:16}),`Waktu Buka`]}),(0,v.jsx)(`input`,{type:`datetime-local`,value:o.waktu_buka,onChange:e=>l({...o,waktu_buka:e.target.value}),className:`
                w-full
                rounded-xl
                border
                border-slate-200
                px-4
                py-3
                outline-none
                focus:border-emerald-500
              `})]}),(0,v.jsxs)(`div`,{children:[(0,v.jsxs)(`label`,{className:`mb-2 flex items-center gap-2 text-sm font-medium text-slate-700`,children:[(0,v.jsx)(r,{size:16}),`Waktu Tutup`]}),(0,v.jsx)(`input`,{type:`datetime-local`,value:o.waktu_tutup,onChange:e=>l({...o,waktu_tutup:e.target.value}),className:`
                w-full
                rounded-xl
                border
                border-slate-200
                px-4
                py-3
                outline-none
                focus:border-emerald-500
              `})]}),(0,v.jsxs)(`div`,{children:[(0,v.jsxs)(`label`,{className:`mb-2 flex items-center gap-2 text-sm font-medium text-slate-700`,children:[(0,v.jsx)(f,{size:16}),`Batas Voting`]}),(0,v.jsx)(`input`,{type:`number`,min:`1`,value:o.batas_voting,onChange:e=>l({...o,batas_voting:Number(e.target.value)}),className:`
                w-full
                rounded-xl
                border
                border-slate-200
                px-4
                py-3
                outline-none
                focus:border-emerald-500
              `})]}),(0,v.jsxs)(`div`,{className:`rounded-2xl border border-slate-200 bg-slate-50 p-5`,children:[(0,v.jsxs)(`div`,{className:`flex items-center justify-between`,children:[(0,v.jsx)(`span`,{className:`font-medium text-slate-600`,children:`Kuota GRATIS per peserta`}),(0,v.jsxs)(`span`,{className:`font-bold text-emerald-600`,children:[o.batas_voting,` suara`]})]}),(0,v.jsxs)(`p`,{className:`mt-1 text-xs text-slate-400`,children:[`Vote ke-`,Number(o.batas_voting)+1,` dan seterusnya bersifat berbayar (jika harga diisi).`]})]}),(0,v.jsxs)(`div`,{children:[(0,v.jsxs)(`label`,{className:`mb-2 flex items-center gap-2 text-sm font-medium text-slate-700`,children:[(0,v.jsx)(c,{size:16}),`Harga Vote Tambahan (Rp)`]}),(0,v.jsx)(`input`,{type:`number`,min:`0`,step:`500`,placeholder:`cth: 5000 — kosongkan untuk menonaktifkan vote berbayar`,value:o.harga_vote,onChange:e=>l({...o,harga_vote:e.target.value}),className:`
                w-full
                rounded-xl
                border
                border-slate-200
                px-4
                py-3
                outline-none
                focus:border-emerald-500
              `}),(0,v.jsx)(`p`,{className:`mt-2 text-xs text-slate-400`,children:`Voter membayar manual (QRIS/rekening) lalu mengunggah bukti — admin menyetujui di halaman Pembayaran sebelum kuota tambahan aktif.`})]}),(0,v.jsx)(`div`,{className:`flex justify-end`,children:(0,v.jsxs)(`button`,{type:`submit`,disabled:n.isPending,className:`
                inline-flex
                items-center
                gap-2
                rounded-xl
                bg-gradient-to-r
                from-emerald-500
                to-emerald-600
                px-5
                py-3
                text-sm
                font-semibold
                text-white
                transition-all
                hover:shadow-md
                hover:from-emerald-600
                hover:to-emerald-700
              `,children:[(0,v.jsx)(a,{size:18}),n.isPending?`Menyimpan...`:`Simpan Pengaturan`]})})]})}),n.data?.data?.public_link&&(0,v.jsxs)(`div`,{className:`rounded-3xl border border-slate-200 bg-white p-6`,children:[(0,v.jsxs)(`div`,{className:`mb-4 flex items-center gap-2 text-emerald-600 font-semibold`,children:[(0,v.jsx)(i,{size:18}),`Public Voting Link`]}),(0,v.jsx)(`div`,{className:`rounded-2xl border border-slate-200 bg-slate-50 p-4`,children:(0,v.jsx)(`a`,{href:n.data.data.public_link,target:`_blank`,rel:`noreferrer`,className:`break-all text-blue-600 hover:underline`,children:n.data.data.public_link})})]})]})}export{y as default};