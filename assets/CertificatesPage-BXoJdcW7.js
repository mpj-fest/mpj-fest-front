import{t as e}from"./jsx-runtime-DUXOgzKQ.js";import{t}from"./arrow-right-DYjHmL0y.js";import{t as n}from"./sparkles-rUxLvo_x.js";import{l as r,s as i,x as a}from"./index-MWm65FrD.js";import{n as o}from"./useAdminCertificates-Clq_sE-X.js";var s=e();function c(){let{data:e,loading:c}=o();return c?(0,s.jsx)(`div`,{className:`flex h-96 items-center justify-center`,children:(0,s.jsxs)(`div`,{className:`space-y-3 text-center`,children:[(0,s.jsx)(`div`,{className:`mx-auto h-9 w-9 animate-spin rounded-full border-2 border-slate-200 border-t-emerald-500`}),(0,s.jsx)(`p`,{className:`text-sm text-slate-500`,children:`Loading certificates...`})]})}):e?.length?(0,s.jsxs)(`div`,{className:`space-y-8`,children:[(0,s.jsxs)(`div`,{className:`relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8`,children:[(0,s.jsx)(`div`,{className:`absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white`}),(0,s.jsxs)(`div`,{className:`relative`,children:[(0,s.jsxs)(`span`,{className:`inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200`,children:[(0,s.jsx)(n,{size:12}),`Certificate Management`]}),(0,s.jsx)(`h1`,{className:`mt-4 text-3xl font-bold`,children:`Sertifikat Event`}),(0,s.jsx)(`p`,{className:`mt-2 text-slate-500`,children:`Kelola sertifikat untuk seluruh event Anda.`})]})]}),(0,s.jsx)(`div`,{className:`space-y-4`,children:e.map(e=>(0,s.jsx)(`div`,{className:`
              rounded-2xl
              border
              border-slate-200
              bg-white
              p-5
            `,children:(0,s.jsxs)(`div`,{className:`flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between`,children:[(0,s.jsxs)(`div`,{className:`space-y-4`,children:[(0,s.jsxs)(`div`,{className:`flex items-center gap-3`,children:[(0,s.jsx)(`div`,{className:`
                      flex
                      h-12
                      w-12
                      items-center
                      justify-center
                      rounded-2xl
                      bg-emerald-50
                    `,children:(0,s.jsx)(r,{size:22,className:`text-emerald-600`})}),(0,s.jsxs)(`div`,{children:[(0,s.jsx)(`h3`,{className:`text-lg font-semibold text-slate-900`,children:e.event_name}),(0,s.jsx)(`p`,{className:`text-sm text-slate-500`,children:`Event Certificate`})]})]}),e.nomor_sertifikat&&(0,s.jsxs)(`div`,{className:`text-sm text-slate-500`,children:[`Nomor Sertifikat:`,(0,s.jsx)(`span`,{className:`ml-2 font-medium text-slate-700`,children:e.nomor_sertifikat})]})]}),(0,s.jsx)(`div`,{className:`flex flex-col items-start gap-3 lg:items-end`,children:(0,s.jsxs)(a,{to:`/admin-event/certificates/${e.event_id}`,className:`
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
                  `,children:[`Lihat Sertifikat`,(0,s.jsx)(t,{size:16})]})})]})},e.event_id))})]}):(0,s.jsxs)(`div`,{className:`space-y-8`,children:[(0,s.jsxs)(`div`,{className:`relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8`,children:[(0,s.jsx)(`div`,{className:`absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white`}),(0,s.jsxs)(`div`,{className:`relative`,children:[(0,s.jsxs)(`span`,{className:`inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200`,children:[(0,s.jsx)(n,{size:12}),`Certificate Management`]}),(0,s.jsx)(`h1`,{className:`mt-4 text-3xl font-bold`,children:`Sertifikat Event`}),(0,s.jsx)(`p`,{className:`mt-2 text-slate-500`,children:`Kelola sertifikat untuk seluruh event Anda.`})]})]}),(0,s.jsxs)(`div`,{className:`rounded-3xl border border-dashed border-slate-300 bg-white p-16 text-center`,children:[(0,s.jsx)(i,{size:40,className:`mx-auto text-slate-400`}),(0,s.jsx)(`h3`,{className:`mt-4 text-lg font-semibold text-slate-900`,children:`Belum ada sertifikat`}),(0,s.jsx)(`p`,{className:`mt-1 text-slate-500`,children:`Data sertifikat akan muncul di sini`})]})]})}export{c as default};