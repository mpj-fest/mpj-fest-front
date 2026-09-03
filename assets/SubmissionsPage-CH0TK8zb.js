import{a as e,n as t,t as n}from"./jsx-runtime-DUXOgzKQ.js";import{t as r}from"./arrow-right-DYjHmL0y.js";import{t as i}from"./file-text-D98f0wgi.js";import{t as a}from"./sparkles-rUxLvo_x.js";import{w as o,x as s}from"./index-MWm65FrD.js";import{t as c}from"./useSubmissions-Zq7_HiWe.js";import{t as l}from"./usePublicFestivals-DxV5GwXC.js";var u=e(t(),1),d=n();function f(){let[e,t]=o(),n=e.get(`festival_id`),{data:f}=l(),p=f?.data||[],m=p.find(e=>e.status===`published`),h=(0,u.useRef)(!1);(0,u.useEffect)(()=>{h.current||!n&&m&&(h.current=!0,t({festival_id:String(m.id)}))},[n,m,t]);let g=h.current?n:n||m?.id?.toString()||``,_=n??(h.current?`all`:m?.id?.toString()),{data:v,isLoading:y}=c(g),b=v?.data||[],x=e=>{switch(e){case`verified`:return`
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
          `}};return(0,d.jsxs)(`div`,{className:`space-y-8`,children:[(0,d.jsxs)(`div`,{className:`relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8`,children:[(0,d.jsx)(`div`,{className:`absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white`}),(0,d.jsx)(`div`,{className:`relative flex items-start justify-between`,children:(0,d.jsxs)(`div`,{children:[(0,d.jsxs)(`span`,{className:`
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
              `,children:[(0,d.jsx)(a,{size:12}),`Competition Hub`]}),(0,d.jsx)(`h1`,{className:`mt-4 text-3xl font-bold tracking-tight text-slate-900`,children:`Submission Karya`}),(0,d.jsx)(`p`,{className:`mt-2 text-slate-500`,children:`Kelola dan pantau seluruh karya peserta yang masuk`})]})})]}),(0,d.jsx)(`div`,{className:`rounded-2xl border border-slate-200 bg-white p-4`,children:(0,d.jsx)(`div`,{className:`flex justify-end`,children:(0,d.jsxs)(`select`,{value:_,onChange:e=>{let n=e.target.value;n===`all`?(h.current=!0,t({})):(h.current=!0,t({festival_id:n}))},className:`
              rounded-xl
              border
              border-slate-200
              px-4
              py-3
              outline-none

              focus:border-emerald-500
            `,children:[(0,d.jsx)(`option`,{value:`all`,children:`Semua Festival`}),p.map(e=>(0,d.jsx)(`option`,{value:String(e.id),children:e.nama},e.id))]})})}),b.length===0?(0,d.jsxs)(`div`,{className:`rounded-3xl border border-dashed border-slate-300 bg-white p-16 text-center`,children:[(0,d.jsx)(i,{size:44,className:`
              mx-auto
              text-slate-300
            `}),(0,d.jsx)(`h3`,{className:`mt-4 text-lg font-semibold text-slate-900`,children:`Belum ada submission`}),(0,d.jsx)(`p`,{className:`mt-1 text-slate-500`,children:`Karya peserta akan muncul secara otomatis di sini`})]}):(0,d.jsx)(`div`,{className:`space-y-4`,children:b.map(e=>(0,d.jsx)(`div`,{className:`
                  group
                  rounded-2xl
                  border
                  border-slate-200
                  bg-white
                  p-5

                  transition-all

                  hover:shadow-md
                  hover:-translate-y-0.5
                `,children:(0,d.jsxs)(`div`,{className:`flex items-center justify-between gap-4`,children:[(0,d.jsxs)(`div`,{className:`space-y-1`,children:[(0,d.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,d.jsx)(`p`,{className:`font-semibold text-slate-900`,children:e?.judul_karya}),(0,d.jsx)(`span`,{className:`

                          text-xs
                          px-2
                          py-0.5

                          rounded-full
                          ring-1

                          ${x(e?.status)}

                        `,children:e?.status})]}),(0,d.jsxs)(`p`,{className:`text-sm text-slate-500`,children:[e?.registration?.user?.nama,` • `,e?.registration?.event?.nama]})]}),(0,d.jsxs)(`div`,{className:`flex items-center gap-3`,children:[(0,d.jsxs)(`div`,{className:`hidden sm:block text-right`,children:[(0,d.jsx)(`p`,{className:`text-xs text-slate-400`,children:`Event`}),(0,d.jsx)(`p`,{className:`text-sm font-medium text-slate-700`,children:e?.registration?.event?.nama})]}),(0,d.jsxs)(s,{to:g?`${e.id}?festival_id=${g}`:`${e.id}`,className:`
                        inline-flex
                        items-center
                        gap-2

                        rounded-xl

                        bg-gradient-to-r
                        from-emerald-500
                        to-emerald-600

                        px-4
                        py-2

                        text-sm
                        font-semibold
                        text-white

                        transition-all

                        hover:from-emerald-600
                        hover:to-emerald-700

                        hover:shadow-md

                        active:scale-[0.98]
                      `,children:[`Detail`,(0,d.jsx)(r,{size:16})]})]})]})},e.id))})]})}export{f as default};