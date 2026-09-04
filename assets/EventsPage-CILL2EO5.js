import{a as e,n as t,t as n}from"./jsx-runtime-DUXOgzKQ.js";import{i as r,n as i,o as a}from"./eventApi-CVCm1-4a.js";import{t as o}from"./pencil-BYc-bGwS.js";import{t as s}from"./sparkles-CNtOOVqD.js";import{t as c}from"./trash-2-CQ675YSa.js";import{a as l,b as u,c as d,m as f,s as p,u as m,v as h,x as g,y as _}from"./index-fVfOw0NL.js";import{t as v}from"./useFestivals-B2quTUn8.js";var y=e(t(),1),b=n();function x({type:e}){let t={lomba:`bg-blue-50 text-blue-700 ring-1 ring-blue-200`,non_lomba:`bg-slate-50 text-slate-700 ring-1 ring-slate-200`}[e]||`bg-slate-100 text-slate-600 ring-1 ring-slate-200`,n=typeof e==`string`?e.replace(/_/g,` `).toLowerCase().replace(/\b\w/g,e=>e.toUpperCase()):`-`;return(0,b.jsx)(`span`,{className:`
        inline-flex
        items-center
        rounded-full
        px-3
        py-1
        text-xs
        font-medium
        ${t}
      `,children:n})}function S({permission:e}){let t={aktif:`bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200`,umum:`bg-amber-50 text-amber-700 ring-1 ring-amber-200`,semua:`bg-blue-50 text-blue-700 ring-1 ring-blue-200`}[e]||`bg-slate-100 text-slate-600 ring-1 ring-slate-200`,n=typeof e==`string`?e.replace(/_/g,` `).toLowerCase().replace(/\b\w/g,e=>e.toUpperCase()):`-`;return(0,b.jsx)(`span`,{className:`
        inline-flex
        items-center
        rounded-full
        px-3
        py-1
        text-xs
        font-medium
        ${t}
      `,children:n})}function C({events:e,onDelete:t}){return e.length===0?(0,b.jsxs)(`div`,{className:`rounded-3xl border border-dashed border-slate-300 bg-white p-16 text-center`,children:[(0,b.jsx)(d,{size:40,className:`mx-auto text-slate-400`}),(0,b.jsx)(`h3`,{className:`mt-4 text-lg font-semibold text-slate-900`,children:`Belum ada event`}),(0,b.jsx)(`p`,{className:`mt-1 text-slate-500`,children:`Event yang dibuat akan muncul di sini`})]}):(0,b.jsx)(`div`,{className:`space-y-4`,children:e.map(e=>(0,b.jsx)(`div`,{className:`
        group
        rounded-2xl
        border
        border-slate-200
        bg-white
        p-5
        transition-all
        hover:-translate-y-0.5
        hover:shadow-md
      `,children:(0,b.jsxs)(`div`,{className:`flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between`,children:[(0,b.jsxs)(`div`,{className:`space-y-4`,children:[(0,b.jsxs)(`div`,{className:`flex flex-wrap items-center gap-3`,children:[(0,b.jsx)(`h3`,{className:`text-lg font-semibold text-slate-900`,children:e.nama}),(0,b.jsx)(x,{type:e.jenis}),(0,b.jsx)(S,{permission:e.permission_peserta})]}),(0,b.jsxs)(`div`,{className:`flex flex-wrap gap-5 text-sm text-slate-500`,children:[(0,b.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,b.jsx)(a,{size:16}),e?.festival?.nama]}),(0,b.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,b.jsx)(p,{size:16}),e.kategori]}),(0,b.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,b.jsx)(l,{size:16}),`Kuota `,e.kuota]}),(0,b.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,b.jsx)(d,{size:16}),`Rp`,Number(e.htm).toLocaleString(`id-ID`)]})]})]}),(0,b.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,b.jsx)(g,{to:`/super-admin/events/${e.id}/certificates`,state:{eventName:e.nama},title:`Atur Sertifikat Event`,className:`
              rounded-xl
              border
              border-amber-100
              p-2.5
              text-amber-600
              transition
              hover:bg-amber-50
              hover:text-amber-700
            `,children:(0,b.jsx)(m,{size:18})}),(0,b.jsx)(g,{to:`/super-admin/events/${e.id}/edit`,className:`
              rounded-xl
              border
              border-slate-200
              p-2.5
              text-slate-600
              transition
              hover:bg-slate-50
              hover:text-emerald-600
            `,children:(0,b.jsx)(o,{size:18})}),(0,b.jsx)(`button`,{onClick:()=>t(e.id),className:`
              rounded-xl
              border
              border-red-100
              p-2.5
              text-red-500
              transition
              hover:bg-red-50
            `,children:(0,b.jsx)(c,{size:18})})]})]})},e.id))})}var w=()=>_({queryKey:[`events`],queryFn:r}),T=()=>{let e=u();return h({mutationFn:i,onSuccess:()=>{e.invalidateQueries({queryKey:[`events`]})}})};function E(){let{data:e,isLoading:t}=w(),{data:n}=v(),r=T(),i=e?.data||[],a=n?.data||[],[o,c]=(0,y.useState)(``);(0,y.useEffect)(()=>{if(a.length>0&&!o){let e=a.find(e=>e.status===`published`);c(e?String(e.id):`all`)}},[a,o]);let l=(0,y.useMemo)(()=>o===`all`||!o?i:i.filter(e=>String(e.festival_id)===String(o)),[i,o]);return t?(0,b.jsx)(`div`,{className:`flex h-96 items-center justify-center`,children:(0,b.jsxs)(`div`,{className:`space-y-3 text-center`,children:[(0,b.jsx)(`div`,{className:`mx-auto h-9 w-9 animate-spin rounded-full border-2 border-slate-200 border-t-emerald-500`}),(0,b.jsx)(`p`,{className:`text-sm text-slate-500`,children:`Loading events...`})]})}):(0,b.jsxs)(`div`,{className:`space-y-8`,children:[(0,b.jsxs)(`div`,{className:`relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8`,children:[(0,b.jsx)(`div`,{className:`absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white`}),(0,b.jsxs)(`div`,{className:`relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between`,children:[(0,b.jsxs)(`div`,{children:[(0,b.jsxs)(`span`,{className:`inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200`,children:[(0,b.jsx)(s,{size:12}),`Event Management`]}),(0,b.jsx)(`h1`,{className:`mt-4 text-3xl font-bold tracking-tight text-slate-900`,children:`Event`}),(0,b.jsx)(`p`,{className:`mt-2 text-slate-500`,children:`Kelola seluruh event festival`})]}),(0,b.jsxs)(g,{to:`/super-admin/events/create`,className:`
              inline-flex items-center gap-2
              rounded-xl
              bg-gradient-to-r
              from-emerald-500
              to-emerald-600
              px-5 py-3
              text-sm font-semibold
              text-white
              transition-all
              hover:shadow-md
              hover:from-emerald-600
              hover:to-emerald-700
            `,children:[(0,b.jsx)(f,{size:18}),`Tambah Event`]})]})]}),(0,b.jsx)(`div`,{className:`rounded-2xl border border-slate-200 bg-white p-4`,children:(0,b.jsx)(`div`,{className:`flex justify-end`,children:(0,b.jsxs)(`select`,{value:o,onChange:e=>c(e.target.value),className:`
              rounded-xl
              border
              border-slate-200
              px-4
              py-3
              outline-none
              focus:border-emerald-500
            `,children:[(0,b.jsx)(`option`,{value:`all`,children:`Semua Festival`}),a.map(e=>(0,b.jsx)(`option`,{value:e.id,children:e.nama},e.id))]})})}),(0,b.jsx)(C,{events:l,onDelete:e=>{window.confirm(`Hapus event?`)&&r.mutate(e)}})]})}export{E as default};