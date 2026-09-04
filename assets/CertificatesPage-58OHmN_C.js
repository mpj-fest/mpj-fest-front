import{t as e}from"./jsx-runtime-DUXOgzKQ.js";import{t}from"./arrow-right-CO7Vpa9X.js";import{t as n}from"./circle-check-CP70ONXt.js";import{t as r}from"./circle-x-DVuA8ST3.js";import{t as i}from"./clock-3-BvOJlT7W.js";import{t as a}from"./sparkles-g8XH2j78.js";import{b as o,l as s,s as c}from"./index-Cj4ZhOXD.js";import{n as l}from"./useMyCertificate-Df-a7SOS.js";var u=e();function d(){let{data:e,isLoading:d}=l();return d?(0,u.jsx)(`div`,{className:`flex h-96 items-center justify-center`,children:(0,u.jsxs)(`div`,{className:`space-y-3 text-center`,children:[(0,u.jsx)(`div`,{className:`mx-auto h-9 w-9 animate-spin rounded-full border-2 border-slate-200 border-t-emerald-500`}),(0,u.jsx)(`p`,{className:`text-sm text-slate-500`,children:`Loading certificates...`})]})}):e?.length?(0,u.jsxs)(`div`,{className:`space-y-8`,children:[(0,u.jsxs)(`div`,{className:`relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8`,children:[(0,u.jsx)(`div`,{className:`absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white`}),(0,u.jsxs)(`div`,{className:`relative`,children:[(0,u.jsxs)(`span`,{className:`inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200`,children:[(0,u.jsx)(a,{size:12}),`Certificates`]}),(0,u.jsx)(`h1`,{className:`mt-4 text-3xl font-bold`,children:`Sertifikat Saya`}),(0,u.jsx)(`p`,{className:`mt-2 text-slate-500`,children:`Daftar sertifikat yang tersedia untuk akun Anda.`})]})]}),(0,u.jsx)(`div`,{className:`space-y-4`,children:e.map(e=>{let a=e.status===`ready`;return(0,u.jsx)(`div`,{className:`
          rounded-2xl
          border
          border-slate-200
          bg-white
          p-5
        `,children:(0,u.jsxs)(`div`,{className:`flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between`,children:[(0,u.jsxs)(`div`,{className:`space-y-4`,children:[(0,u.jsxs)(`div`,{className:`flex items-center gap-3`,children:[(0,u.jsx)(`div`,{className:`
                  flex
                  h-12
                  w-12
                  items-center
                  justify-center
                  rounded-2xl
                  bg-emerald-50
                `,children:(0,u.jsx)(s,{size:22,className:`text-emerald-600`})}),(0,u.jsxs)(`div`,{children:[(0,u.jsx)(`h3`,{className:`text-lg font-semibold text-slate-900`,children:e.event_name}),(0,u.jsx)(`p`,{className:`text-sm text-slate-500`,children:`Event Certificate`})]})]}),e.status===`ready`&&(0,u.jsxs)(`div`,{className:`flex items-center gap-2 text-sm text-emerald-600`,children:[(0,u.jsx)(n,{size:16}),(0,u.jsx)(`span`,{children:`Sertifikat tersedia`})]}),e.status===`pending`&&(0,u.jsxs)(`div`,{className:`flex items-center gap-2 text-sm text-yellow-600`,children:[(0,u.jsx)(i,{size:16}),(0,u.jsx)(`span`,{children:`Sedang diproses`})]}),e.status!==`ready`&&e.status!==`pending`&&(0,u.jsxs)(`div`,{className:`flex items-center gap-2 text-sm text-red-600`,children:[(0,u.jsx)(r,{size:16}),(0,u.jsx)(`span`,{children:`Belum tersedia`})]})]}),(0,u.jsx)(`div`,{className:`flex flex-col items-start gap-3 lg:items-end`,children:a?(0,u.jsxs)(o,{to:`/participant/certificates/${e.registration_id}`,className:`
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
                `,children:[`Lihat Sertifikat`,(0,u.jsx)(t,{size:16})]}):(0,u.jsx)(`button`,{disabled:!0,className:`
                  rounded-xl
                  bg-slate-100
                  px-5
                  py-3
                  text-sm
                  font-semibold
                  text-slate-400
                  cursor-not-allowed
                `,children:`Tidak Tersedia`})})]})},e.registration_id)})})]}):(0,u.jsxs)(`div`,{className:`space-y-8`,children:[(0,u.jsxs)(`div`,{className:`relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8`,children:[(0,u.jsx)(`div`,{className:`absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white`}),(0,u.jsxs)(`div`,{className:`relative`,children:[(0,u.jsxs)(`span`,{className:`inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200`,children:[(0,u.jsx)(a,{size:12}),`Certificates`]}),(0,u.jsx)(`h1`,{className:`mt-4 text-3xl font-bold`,children:`Sertifikat Saya`}),(0,u.jsx)(`p`,{className:`mt-2 text-slate-500`,children:`Daftar sertifikat yang tersedia untuk akun Anda.`})]})]}),(0,u.jsxs)(`div`,{className:`rounded-3xl border border-dashed border-slate-300 bg-white p-16 text-center`,children:[(0,u.jsx)(c,{size:40,className:`mx-auto text-slate-400`}),(0,u.jsx)(`h3`,{className:`mt-4 text-lg font-semibold text-slate-900`,children:`Belum ada sertifikat`}),(0,u.jsx)(`p`,{className:`mt-1 text-slate-500`,children:`Sertifikat yang tersedia akan muncul di sini`})]})]})}export{d as default};