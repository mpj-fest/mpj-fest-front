import{a as e,n as t,t as n}from"./jsx-runtime-DUXOgzKQ.js";import{t as r}from"./calendar-BH_0HuHh.js";import{t as i}from"./link-CAZLY6c7.js";import{t as a}from"./save-BzFQio2g.js";import{M as o,N as s,P as c,R as l,p as u,v as d}from"./index-D9FTG8Vg.js";import{n as f,r as p}from"./votingService-B1nMNO9e.js";var m=e(t(),1);function h(e){return c({queryKey:[`voting`,e],queryFn:()=>f(e),enabled:!!e})}function g(){return s({mutationFn:({eventId:e,payload:t})=>p(e,t),onSuccess:()=>{o.success(`Pengaturan voting berhasil disimpan`)},onError:e=>{o.error(e.response?.data?.message||`Gagal menyimpan pengaturan voting`)}})}var _=n();function v(){let{eventId:e}=l(),{data:t}=h(e),n=g(),[o,s]=(0,m.useState)({waktu_buka:``,waktu_tutup:``,batas_voting:1});return(0,m.useEffect)(()=>{t?.data&&s({waktu_buka:t.data.waktu_buka?.slice(0,16)||``,waktu_tutup:t.data.waktu_tutup?.slice(0,16)||``,batas_voting:t.data.batas_voting||1})},[t]),(0,_.jsxs)(`div`,{className:`space-y-8`,children:[(0,_.jsxs)(`div`,{className:`relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8`,children:[(0,_.jsx)(`div`,{className:`absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white`}),(0,_.jsxs)(`div`,{className:`relative`,children:[(0,_.jsxs)(`span`,{className:`inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200`,children:[(0,_.jsx)(d,{size:12}),`Voting Configuration`]}),(0,_.jsx)(`h1`,{className:`mt-4 text-3xl font-bold tracking-tight text-slate-900`,children:`Pengaturan Voting`}),(0,_.jsx)(`p`,{className:`mt-2 text-slate-500`,children:`Atur periode voting dan jumlah suara yang dapat diberikan peserta.`})]})]}),(0,_.jsx)(`form`,{onSubmit:t=>{t.preventDefault(),n.mutate({eventId:e,payload:o})},className:`rounded-3xl border border-slate-200 bg-white p-6`,children:(0,_.jsxs)(`div`,{className:`space-y-5`,children:[(0,_.jsxs)(`div`,{children:[(0,_.jsxs)(`label`,{className:`mb-2 flex items-center gap-2 text-sm font-medium text-slate-700`,children:[(0,_.jsx)(r,{size:16}),`Waktu Buka`]}),(0,_.jsx)(`input`,{type:`datetime-local`,value:o.waktu_buka,onChange:e=>s({...o,waktu_buka:e.target.value}),className:`
                w-full
                rounded-xl
                border
                border-slate-200
                px-4
                py-3
                outline-none
                focus:border-emerald-500
              `})]}),(0,_.jsxs)(`div`,{children:[(0,_.jsxs)(`label`,{className:`mb-2 flex items-center gap-2 text-sm font-medium text-slate-700`,children:[(0,_.jsx)(r,{size:16}),`Waktu Tutup`]}),(0,_.jsx)(`input`,{type:`datetime-local`,value:o.waktu_tutup,onChange:e=>s({...o,waktu_tutup:e.target.value}),className:`
                w-full
                rounded-xl
                border
                border-slate-200
                px-4
                py-3
                outline-none
                focus:border-emerald-500
              `})]}),(0,_.jsxs)(`div`,{children:[(0,_.jsxs)(`label`,{className:`mb-2 flex items-center gap-2 text-sm font-medium text-slate-700`,children:[(0,_.jsx)(u,{size:16}),`Batas Voting`]}),(0,_.jsx)(`input`,{type:`number`,min:`1`,value:o.batas_voting,onChange:e=>s({...o,batas_voting:Number(e.target.value)}),className:`
                w-full
                rounded-xl
                border
                border-slate-200
                px-4
                py-3
                outline-none
                focus:border-emerald-500
              `})]}),(0,_.jsx)(`div`,{className:`rounded-2xl border border-slate-200 bg-slate-50 p-5`,children:(0,_.jsxs)(`div`,{className:`flex items-center justify-between`,children:[(0,_.jsx)(`span`,{className:`font-medium text-slate-600`,children:`Maksimal suara per peserta`}),(0,_.jsx)(`span`,{className:`font-bold text-emerald-600`,children:o.batas_voting})]})}),(0,_.jsx)(`div`,{className:`flex justify-end`,children:(0,_.jsxs)(`button`,{type:`submit`,disabled:n.isPending,className:`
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
              `,children:[(0,_.jsx)(a,{size:18}),n.isPending?`Menyimpan...`:`Simpan Pengaturan`]})})]})}),n.data?.data?.public_link&&(0,_.jsxs)(`div`,{className:`rounded-3xl border border-slate-200 bg-white p-6`,children:[(0,_.jsxs)(`div`,{className:`mb-4 flex items-center gap-2 text-emerald-600 font-semibold`,children:[(0,_.jsx)(i,{size:18}),`Public Voting Link`]}),(0,_.jsx)(`div`,{className:`rounded-2xl border border-slate-200 bg-slate-50 p-4`,children:(0,_.jsx)(`a`,{href:n.data.data.public_link,target:`_blank`,rel:`noreferrer`,className:`break-all text-blue-600 hover:underline`,children:n.data.data.public_link})})]})]})}export{v as default};