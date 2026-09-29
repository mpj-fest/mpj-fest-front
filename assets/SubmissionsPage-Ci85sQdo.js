import{a as e,n as t,t as n}from"./jsx-runtime-DUXOgzKQ.js";import{t as r}from"./file-text-CY_at272.js";import{Q as i,j as a,nt as o,ot as s}from"./index-BAf3QB88.js";import{t as c}from"./useSubmissions-BlxbdOGB.js";import{t as l}from"./usePublicFestivals-CrfUfrkS.js";import{t as u}from"./ListEmpty-DeLmzN2e.js";var d=e(t(),1),f=n();function p(){let[e,t]=s(),n=e.get(`festival_id`),{data:p}=l(),m=p?.data||[],h=m.find(e=>e.status===`published`),g=(0,d.useRef)(!1);(0,d.useEffect)(()=>{g.current||!n&&h&&(g.current=!0,t({festival_id:String(h.id)}))},[n,h,t]);let _=g.current?n:n||h?.id?.toString()||``,v=n??(g.current?`all`:h?.id?.toString()),{data:y}=c(_),b=y?.data||[],x=e=>{switch(e){case`verified`:return`
            bg-emerald-50
            text-emerald-700
            ring-emerald-200
          `;case`rejected`:return`
            bg-red-50
            text-red-700
            ring-red-200
          `;default:return`
            bg-amber-50
            text-amber-700
            ring-amber-200
          `}};return(0,f.jsxs)(`div`,{className:`space-y-8`,children:[(0,f.jsxs)(`div`,{className:`relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8`,children:[(0,f.jsx)(`div`,{className:`absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white`}),(0,f.jsx)(`div`,{className:`relative flex items-start justify-between`,children:(0,f.jsxs)(`div`,{children:[(0,f.jsxs)(`span`,{className:`
                inline-flex
                items-center
                gap-2
                rounded-full
                bg-emerald-50
                px-3
                py-1
                text-xs
                font-semibold
                text-emerald-700
                ring-1
                ring-emerald-200
              `,children:[(0,f.jsx)(a,{size:12}),`Competition Hub`]}),(0,f.jsx)(`h1`,{className:`mt-4 text-3xl font-bold tracking-tight text-slate-900`,children:`Submission Karya`}),(0,f.jsx)(`p`,{className:`mt-2 text-slate-500`,children:`Kelola dan pantau seluruh karya peserta yang masuk`})]})})]}),(0,f.jsx)(`div`,{className:`rounded-2xl border border-slate-200 bg-white p-4`,children:(0,f.jsx)(`div`,{className:`flex justify-end`,children:(0,f.jsxs)(`select`,{value:v,onChange:e=>{let n=e.target.value;n===`all`?(g.current=!0,t({})):(g.current=!0,t({festival_id:n}))},className:`
              rounded-xl
              border
              border-slate-200
              px-4
              py-3
              outline-none

              focus:border-emerald-500
            `,children:[(0,f.jsx)(`option`,{value:`all`,children:`Semua Festival`}),m.map(e=>(0,f.jsx)(`option`,{value:String(e.id),children:e.nama},e.id))]})})}),b.length===0?(0,f.jsx)(u,{icon:r,title:`Belum ada submission`,description:`Karya peserta akan muncul secara otomatis di sini.`}):(0,f.jsx)(`div`,{className:`space-y-4`,children:b.map(e=>(0,f.jsx)(`div`,{className:`
                  group
                  rounded-2xl
                  border
                  border-slate-200
                  bg-white
                  p-5

                  transition-all

                  hover:shadow-md
                  hover:-translate-y-0.5
                `,children:(0,f.jsxs)(`div`,{className:`flex items-center justify-between gap-4`,children:[(0,f.jsxs)(`div`,{className:`space-y-1`,children:[(0,f.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,f.jsx)(`p`,{className:`font-semibold text-slate-900`,children:e?.judul_karya}),(0,f.jsx)(`span`,{className:`

                          text-xs
                          px-2
                          py-0.5

                          rounded-full
                          ring-1

                          ${x(e?.status)}

                        `,children:e?.status})]}),(0,f.jsxs)(`p`,{className:`text-sm text-slate-500`,children:[e?.registration?.institution?.nama||e?.registration?.user?.nama,` • `,e?.registration?.event?.nama]})]}),(0,f.jsxs)(`div`,{className:`flex items-center gap-3`,children:[(0,f.jsxs)(`div`,{className:`hidden sm:block text-right`,children:[(0,f.jsx)(`p`,{className:`text-xs text-slate-400`,children:`Event`}),(0,f.jsx)(`p`,{className:`text-sm font-medium text-slate-700`,children:e?.registration?.event?.nama})]}),(0,f.jsxs)(o,{to:_?`${e.id}?festival_id=${_}`:`${e.id}`,className:`
                        inline-flex
                        items-center
                        gap-2

                        rounded-xl

                        bg-gradient-to-r
                        from-[#2a7d4b]
                        to-[#2a7d4bcc]

                        px-4
                        py-2

                        text-sm
                        font-semibold
                        text-white

                        transition-all

                        hover:from-[#2a7d4b]
                        hover:to-[#2a7d4bcc]

                        hover:shadow-md

                        active:scale-[0.98]
                      `,children:[`Detail`,(0,f.jsx)(i,{size:16})]})]})]})},e.id))})]})}export{p as default};