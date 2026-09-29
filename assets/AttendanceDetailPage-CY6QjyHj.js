import{t as e}from"./jsx-runtime-DUXOgzKQ.js";import{t}from"./clock-DwXn0uE2.js";import{A as n,G as r,L as i,Q as a,h as o,nt as s,rt as c,w as l}from"./index-xknvYrbF.js";import{t as u}from"./attendanceApi-DM7jnENU.js";var d=(e,t)=>a({queryKey:[`attendance`,e,t],queryFn:()=>u(e,t),enabled:!!e}),f=e();function p(){let{eventId:e}=s(),[a]=c(),{data:u,isLoading:p}=d(e,a.get(`festival_id`));if(p)return(0,f.jsx)(o,{label:`Memuat data…`});let m=u?.event,h=u?.data||[];return u?.total_hadir,(0,f.jsxs)(`div`,{className:`space-y-8`,children:[(0,f.jsxs)(`div`,{className:`relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8`,children:[(0,f.jsx)(`div`,{className:`absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white`}),(0,f.jsx)(`div`,{className:`relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between`,children:(0,f.jsxs)(`div`,{children:[(0,f.jsxs)(`span`,{className:`
                inline-flex
                items-center
                gap-2
                rounded-full
                bg-emerald-50
                px-3 py-1
                text-xs
                font-semibold
                text-emerald-700
                ring-1
                ring-emerald-200
              `,children:[(0,f.jsx)(n,{size:12}),`Attendance Detail`]}),(0,f.jsx)(`h1`,{className:`mt-4 text-3xl font-bold tracking-tight text-slate-900`,children:m?.nama}),(0,f.jsxs)(`div`,{className:`mt-3 flex flex-wrap gap-5 text-sm text-slate-500`,children:[(0,f.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,f.jsx)(i,{size:16}),m?.lokasi]}),(0,f.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,f.jsx)(r,{size:16}),m?.kategori]}),(0,f.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,f.jsx)(t,{size:16}),m?.waktu_mulai]})]})]})})]}),(0,f.jsxs)(`div`,{className:`overflow-hidden rounded-3xl border border-slate-200 bg-white`,children:[(0,f.jsxs)(`div`,{className:`border-b border-slate-100 px-6 py-4`,children:[(0,f.jsx)(`h2`,{className:`font-semibold text-slate-900`,children:`Daftar Kehadiran`}),(0,f.jsx)(`p`,{className:`text-sm text-slate-500 mt-1`,children:`Seluruh peserta yang telah melakukan scan QR`})]}),h.length===0?(0,f.jsxs)(`div`,{className:`p-16 text-center`,children:[(0,f.jsx)(l,{size:40,className:`mx-auto text-slate-300`}),(0,f.jsx)(`h3`,{className:`mt-4 font-semibold text-slate-900`,children:`Belum ada peserta hadir`}),(0,f.jsx)(`p`,{className:`mt-2 text-slate-500`,children:`Data kehadiran akan muncul di sini`})]}):(0,f.jsx)(`div`,{className:`overflow-x-auto`,children:(0,f.jsxs)(`table`,{className:`w-full`,children:[(0,f.jsx)(`thead`,{children:(0,f.jsxs)(`tr`,{className:`bg-slate-50`,children:[(0,f.jsx)(`th`,{className:`px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500`,children:`Peserta`}),(0,f.jsx)(`th`,{className:`px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500`,children:`NIAM`}),(0,f.jsx)(`th`,{className:`px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500`,children:`Petugas Scan`}),(0,f.jsx)(`th`,{className:`px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500`,children:`Waktu Scan`})]})}),(0,f.jsx)(`tbody`,{children:h.map(e=>{let t=e?.registration?.user;return(0,f.jsxs)(`tr`,{className:`border-t border-slate-100 hover:bg-slate-50 transition`,children:[(0,f.jsx)(`td`,{className:`px-6 py-4`,children:(0,f.jsxs)(`div`,{className:`flex items-center gap-3`,children:[(0,f.jsx)(`div`,{className:`
                              h-10
                              w-10
                              rounded-full
                              bg-emerald-100
                              flex
                              items-center
                              justify-center
                              text-sm
                              font-semibold
                              text-emerald-700
                            `,children:t?.nama?.charAt(0)}),(0,f.jsxs)(`div`,{children:[(0,f.jsx)(`div`,{className:`font-medium text-slate-900`,children:t?.nama}),(0,f.jsx)(`div`,{className:`text-sm text-slate-500`,children:t?.email})]})]})}),(0,f.jsx)(`td`,{className:`px-6 py-4 text-slate-600`,children:t?.niam}),(0,f.jsx)(`td`,{className:`px-6 py-4 text-slate-600`,children:e?.scanner?.nama}),(0,f.jsx)(`td`,{className:`px-6 py-4 text-slate-600`,children:e?.scanned_at})]},e.id)})})]})})]})]})}export{p as default};