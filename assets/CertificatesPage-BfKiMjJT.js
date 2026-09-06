import{t as e}from"./jsx-runtime-DUXOgzKQ.js";import{L as t,N as n,a as r,v as i,w as a,y as o}from"./index-Ci16OXyr.js";import{n as s}from"./useAdminCertificates-DGBqdzn2.js";var c=e();function l(){let{data:e,loading:l}=s();return l?(0,c.jsx)(r,{label:`Menyiapkan sertifikat…`}):e?.length?(0,c.jsxs)(`div`,{className:`space-y-8`,children:[(0,c.jsxs)(`div`,{className:`relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8`,children:[(0,c.jsx)(`div`,{className:`absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white`}),(0,c.jsxs)(`div`,{className:`relative`,children:[(0,c.jsxs)(`span`,{className:`inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200`,children:[(0,c.jsx)(o,{size:12}),`Certificate Management`]}),(0,c.jsx)(`h1`,{className:`mt-4 text-3xl font-bold`,children:`Sertifikat Event`}),(0,c.jsx)(`p`,{className:`mt-2 text-slate-500`,children:`Kelola sertifikat untuk seluruh event Anda.`})]})]}),(0,c.jsx)(`div`,{className:`space-y-4`,children:e.map(e=>(0,c.jsx)(`div`,{className:`
              rounded-2xl
              border
              border-slate-200
              bg-white
              p-5
            `,children:(0,c.jsxs)(`div`,{className:`flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between`,children:[(0,c.jsxs)(`div`,{className:`space-y-4`,children:[(0,c.jsxs)(`div`,{className:`flex items-center gap-3`,children:[(0,c.jsx)(`div`,{className:`
                      flex
                      h-12
                      w-12
                      items-center
                      justify-center
                      rounded-2xl
                      bg-emerald-50
                    `,children:(0,c.jsx)(a,{size:22,className:`text-emerald-600`})}),(0,c.jsxs)(`div`,{children:[(0,c.jsx)(`h3`,{className:`text-lg font-semibold text-slate-900`,children:e.event_name}),(0,c.jsx)(`p`,{className:`text-sm text-slate-500`,children:`Event Certificate`})]})]}),e.nomor_sertifikat&&(0,c.jsxs)(`div`,{className:`text-sm text-slate-500`,children:[`Nomor Sertifikat:`,(0,c.jsx)(`span`,{className:`ml-2 font-medium text-slate-700`,children:e.nomor_sertifikat})]})]}),(0,c.jsx)(`div`,{className:`flex flex-col items-start gap-3 lg:items-end`,children:(0,c.jsxs)(t,{to:`/admin-event/certificates/${e.event_id}`,className:`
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
                  `,children:[`Lihat Sertifikat`,(0,c.jsx)(n,{size:16})]})})]})},e.event_id))})]}):(0,c.jsxs)(`div`,{className:`space-y-8`,children:[(0,c.jsxs)(`div`,{className:`relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8`,children:[(0,c.jsx)(`div`,{className:`absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white`}),(0,c.jsxs)(`div`,{className:`relative`,children:[(0,c.jsxs)(`span`,{className:`inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200`,children:[(0,c.jsx)(o,{size:12}),`Certificate Management`]}),(0,c.jsx)(`h1`,{className:`mt-4 text-3xl font-bold`,children:`Sertifikat Event`}),(0,c.jsx)(`p`,{className:`mt-2 text-slate-500`,children:`Kelola sertifikat untuk seluruh event Anda.`})]})]}),(0,c.jsxs)(`div`,{className:`rounded-3xl border border-dashed border-slate-300 bg-white p-16 text-center`,children:[(0,c.jsx)(i,{size:40,className:`mx-auto text-slate-400`}),(0,c.jsx)(`h3`,{className:`mt-4 text-lg font-semibold text-slate-900`,children:`Belum ada sertifikat`}),(0,c.jsx)(`p`,{className:`mt-1 text-slate-500`,children:`Data sertifikat akan muncul di sini`})]})]})}export{l as default};