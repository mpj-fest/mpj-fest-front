import{t as e}from"./jsx-runtime-DUXOgzKQ.js";import{t}from"./circle-x-DbBORSQX.js";import{t as n}from"./clock-3-Y2p7p5aj.js";import{A as r,I as i,W as a,Z as o,h as s,k as c,tt as l}from"./index-d5p_8nqJ.js";import{n as u}from"./useMyCertificate-D7DXRxui.js";var d=e();function f(){let{data:e,isLoading:f}=u();return f?(0,d.jsx)(s,{label:`Menyiapkan sertifikat…`}):e?.length?(0,d.jsxs)(`div`,{className:`space-y-8`,children:[(0,d.jsxs)(`div`,{className:`relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8`,children:[(0,d.jsx)(`div`,{className:`absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white`}),(0,d.jsxs)(`div`,{className:`relative`,children:[(0,d.jsxs)(`span`,{className:`inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200`,children:[(0,d.jsx)(r,{size:12}),`Certificates`]}),(0,d.jsx)(`h1`,{className:`mt-4 text-3xl font-bold`,children:`Sertifikat Saya`}),(0,d.jsx)(`p`,{className:`mt-2 text-slate-500`,children:`Daftar sertifikat yang tersedia untuk akun Anda.`})]})]}),(0,d.jsx)(`div`,{className:`space-y-4`,children:e.map(e=>{let r=e.status===`ready`;return(0,d.jsx)(`div`,{className:`
          rounded-2xl
          border
          border-slate-200
          bg-white
          p-5
        `,children:(0,d.jsxs)(`div`,{className:`flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between`,children:[(0,d.jsxs)(`div`,{className:`space-y-4`,children:[(0,d.jsxs)(`div`,{className:`flex items-center gap-3`,children:[(0,d.jsx)(`div`,{className:`
                  flex
                  h-12
                  w-12
                  items-center
                  justify-center
                  rounded-2xl
                  bg-emerald-50
                `,children:(0,d.jsx)(i,{size:22,className:`text-emerald-600`})}),(0,d.jsxs)(`div`,{children:[(0,d.jsx)(`h3`,{className:`text-lg font-semibold text-slate-900`,children:e.event_name}),(0,d.jsxs)(`p`,{className:`text-sm text-slate-500`,children:[e.peserta?`Untuk: ${e.peserta}`:`Sertifikat event`,e.lembaga?` · ${e.lembaga}`:``]})]})]}),e.status===`ready`&&(0,d.jsxs)(`div`,{className:`flex items-center gap-2 text-sm text-emerald-600`,children:[(0,d.jsx)(a,{size:16}),(0,d.jsx)(`span`,{children:`Sertifikat tersedia`})]}),e.status===`pending`&&(0,d.jsxs)(`div`,{className:`flex items-center gap-2 text-sm text-yellow-600`,children:[(0,d.jsx)(n,{size:16}),(0,d.jsx)(`span`,{children:`Sedang diproses`})]}),e.status!==`ready`&&e.status!==`pending`&&(0,d.jsxs)(`div`,{className:`flex items-center gap-2 text-sm text-red-600`,children:[(0,d.jsx)(t,{size:16}),(0,d.jsx)(`span`,{children:`Belum tersedia`})]})]}),(0,d.jsx)(`div`,{className:`flex flex-col items-start gap-3 lg:items-end`,children:r?(0,d.jsxs)(l,{to:`/participant/certificates/${e.registration_id}`,className:`
                  inline-flex
                  items-center
                  gap-2
                  rounded-xl
                  bg-gradient-to-r
                  from-[#2a7d4b]
                  to-[#2a7d4bcc]
                  px-5
                  py-3
                  text-sm
                  font-semibold
                  text-white
                  transition-all
                  hover:shadow-md
                  hover:from-[#2a7d4b]
                  hover:to-[#2a7d4bcc]
                `,children:[`Lihat Sertifikat`,(0,d.jsx)(o,{size:16})]}):(0,d.jsx)(`button`,{disabled:!0,className:`
                  rounded-xl
                  bg-slate-100
                  px-5
                  py-3
                  text-sm
                  font-semibold
                  text-slate-400
                  cursor-not-allowed
                `,children:`Tidak Tersedia`})})]})},e.registration_id)})})]}):(0,d.jsxs)(`div`,{className:`space-y-8`,children:[(0,d.jsxs)(`div`,{className:`relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8`,children:[(0,d.jsx)(`div`,{className:`absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white`}),(0,d.jsxs)(`div`,{className:`relative`,children:[(0,d.jsxs)(`span`,{className:`inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200`,children:[(0,d.jsx)(r,{size:12}),`Certificates`]}),(0,d.jsx)(`h1`,{className:`mt-4 text-3xl font-bold`,children:`Sertifikat Saya`}),(0,d.jsx)(`p`,{className:`mt-2 text-slate-500`,children:`Daftar sertifikat yang tersedia untuk akun Anda.`})]})]}),(0,d.jsxs)(`div`,{className:`rounded-3xl border border-dashed border-slate-300 bg-white p-16 text-center`,children:[(0,d.jsx)(c,{size:40,className:`mx-auto text-slate-400`}),(0,d.jsx)(`h3`,{className:`mt-4 text-lg font-semibold text-slate-900`,children:`Belum ada sertifikat`}),(0,d.jsx)(`p`,{className:`mt-1 text-slate-500`,children:`Sertifikat yang tersedia akan muncul di sini`})]})]})}export{f as default};