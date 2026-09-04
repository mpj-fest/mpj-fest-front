import{a as e,n as t,t as n}from"./jsx-runtime-DUXOgzKQ.js";import{t as r}from"./calendar-Ct7s8g8r.js";import{t as i}from"./chevron-right-4-CqsqMb.js";import{t as a}from"./folder-kanban-Dyr_oSb-.js";import{t as o}from"./mail-hUsjXmqg.js";import{t as s}from"./pencil-DGgWRYNx.js";import{t as c}from"./plus-xVlnrt5b.js";import{t as l}from"./sparkles-DzkiVDZi.js";import{a as u,x as d,y as f}from"./index-aXMfKZR2.js";import{t as p}from"./useFestivals-pWLE8u8T.js";import{i as m}from"./adminEventsApi-BNZeNdQt.js";var h=e(t(),1);function g(e){return f({queryKey:[`admin-events`,e],queryFn:()=>m(e),enabled:e!==null})}var _=n();function v({admins:e}){return e.length===0?(0,_.jsxs)(`div`,{className:`rounded-3xl border border-dashed border-slate-300 bg-white p-16 text-center`,children:[(0,_.jsx)(`h3`,{className:`text-lg font-semibold text-slate-900`,children:`Belum ada admin event`}),(0,_.jsx)(`p`,{className:`mt-2 text-slate-500`,children:`Tambahkan admin untuk mulai mengelola event`})]}):(0,_.jsx)(`div`,{className:`space-y-4`,children:e.map(e=>{let t=Number(e.managed_events_count)||0;return(0,_.jsx)(`div`,{className:`
              group
              rounded-2xl
              border
              border-slate-200
              bg-white
              p-5
              transition-all
              hover:-translate-y-0.5
              hover:shadow-md
            `,children:(0,_.jsxs)(`div`,{className:`flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between`,children:[(0,_.jsxs)(`div`,{className:`space-y-3`,children:[(0,_.jsxs)(`div`,{className:`flex items-center gap-3`,children:[(0,_.jsx)(`h3`,{className:`text-lg font-semibold text-slate-900`,children:e.nama}),(0,_.jsx)(`span`,{className:`
                      rounded-full
                      bg-blue-50
                      px-3
                      py-1
                      text-xs
                      font-semibold
                      text-blue-700
                      ring-1
                      ring-blue-200
                    `,children:`Admin Event`})]}),(0,_.jsxs)(`div`,{className:`flex flex-wrap gap-5 text-sm text-slate-500`,children:[(0,_.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,_.jsx)(o,{size:16}),e.email]}),(0,_.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,_.jsx)(a,{size:16}),t,` Event`]}),(0,_.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,_.jsx)(r,{size:16}),new Date(e.created_at).toLocaleDateString(`id-ID`)]})]})]}),(0,_.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,_.jsx)(d,{to:`${e.id}/edit`,className:`
                    p-2.5
                    rounded-xl
                    border
                    border-slate-200
                    text-slate-600
                    transition
                    hover:bg-slate-50
                    hover:text-emerald-600
                  `,children:(0,_.jsx)(s,{size:18})}),(0,_.jsxs)(d,{to:`${e.id}/assign`,className:`
                    inline-flex
                    items-center
                    gap-2
                    rounded-xl
                    bg-gradient-to-r
                    from-emerald-500
                    to-emerald-600
                    px-4
                    py-2.5
                    text-sm
                    font-semibold
                    text-white
                    transition-all
                    hover:from-emerald-600
                    hover:to-emerald-700
                  `,children:[`Assign Event`,(0,_.jsx)(i,{size:16})]})]})]})},e.id)})})}function y(){let[e,t]=(0,h.useState)(null),{data:n}=p(),r=n?.data||[],i=r.find(e=>e.status===`published`);(0,h.useEffect)(()=>{e===null&&r.length>0&&t(i?String(i.id):`all`)},[e,r,i]);let{data:a,isLoading:o}=g(e),s=a?.data||[];return e===null||o?(0,_.jsx)(`div`,{className:`flex h-96 items-center justify-center`,children:(0,_.jsxs)(`div`,{className:`space-y-2 text-center`,children:[(0,_.jsx)(`div`,{className:`mx-auto h-8 w-8 animate-spin rounded-full border-2 border-slate-300 border-t-blue-600`}),(0,_.jsx)(`p`,{className:`text-slate-500`,children:`Loading admin data...`})]})}):(0,_.jsxs)(`div`,{className:`space-y-10`,children:[(0,_.jsx)(`div`,{className:`rounded-3xl border border-slate-200 bg-white p-8`,children:(0,_.jsxs)(`div`,{className:`flex items-start justify-between`,children:[(0,_.jsxs)(`div`,{children:[(0,_.jsxs)(`span`,{className:`inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-200`,children:[(0,_.jsx)(l,{size:12}),`Management`]}),(0,_.jsx)(`h1`,{className:`mt-4 text-3xl font-bold text-slate-900`,children:`Admin Event`}),(0,_.jsx)(`p`,{className:`mt-2 text-slate-500`,children:`Kelola admin dan event yang mereka tangani`})]}),(0,_.jsxs)(d,{to:`create`,className:`
              flex items-center gap-2
              rounded-2xl
              bg-emerald-50
              px-5 py-3
              font-semibold text-emerald-700
              ring-1 ring-emerald-200
              transition-all
              hover:bg-emerald-100
            `,children:[(0,_.jsx)(c,{size:18}),`Tambah Admin`]})]})}),(0,_.jsx)(`div`,{className:`rounded-2xl border border-slate-200 bg-white p-4`,children:(0,_.jsx)(`div`,{className:`flex justify-end`,children:(0,_.jsxs)(`select`,{value:e,onChange:e=>t(e.target.value),className:`
              rounded-xl
              border border-slate-200
              px-4 py-3
              outline-none
              focus:border-emerald-500
            `,children:[(0,_.jsx)(`option`,{value:`all`,children:`Semua Festival`}),r.map(e=>(0,_.jsx)(`option`,{value:String(e.id),children:e.nama},e.id))]})})}),s.length===0?(0,_.jsxs)(`div`,{className:`rounded-3xl border border-dashed border-slate-300 bg-white p-16 text-center`,children:[(0,_.jsx)(u,{size:40,className:`mx-auto text-slate-400`}),(0,_.jsx)(`h3`,{className:`mt-4 text-lg font-semibold text-slate-900`,children:`Belum ada admin event`}),(0,_.jsx)(`p`,{className:`mt-1 text-slate-500`,children:`Tambahkan admin untuk mulai mengelola event`}),(0,_.jsxs)(d,{to:`create`,className:`
              mt-6 inline-flex
              items-center gap-2
              rounded-2xl
              bg-emerald-50
              px-5 py-3
              font-semibold text-emerald-700
              ring-1 ring-emerald-200
              transition-all
              hover:bg-emerald-100
            `,children:[(0,_.jsx)(c,{size:18}),`Tambah Admin`]})]}):(0,_.jsx)(v,{admins:s})]})}export{y as default};