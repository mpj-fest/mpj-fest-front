import{a as e,n as t,t as n}from"./jsx-runtime-DUXOgzKQ.js";import{i as r,n as i,o as a}from"./eventApi-Dq4d3kMf.js";import{t as o}from"./pencil-BOHqCFv7.js";import{t as s}from"./sparkles-2PtlX1KU.js";import{t as c}from"./trash-2-EGw6hnJC.js";import{a as l,b as u,m as d,o as f,s as p,v as m,x as h,y as g}from"./index-BjfbBYAD.js";import{t as _}from"./useFestivals-Dz7tB18d.js";var v=e(t(),1),y=n();function b({type:e}){let t={lomba:`bg-blue-50 text-blue-700 ring-1 ring-blue-200`,non_lomba:`bg-slate-50 text-slate-700 ring-1 ring-slate-200`}[e]||`bg-slate-100 text-slate-600 ring-1 ring-slate-200`,n=typeof e==`string`?e.replace(/_/g,` `).toLowerCase().replace(/\b\w/g,e=>e.toUpperCase()):`-`;return(0,y.jsx)(`span`,{className:`
        inline-flex
        items-center
        rounded-full
        px-3
        py-1
        text-xs
        font-medium
        ${t}
      `,children:n})}function x({permission:e}){let t={aktif:`bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200`,umum:`bg-amber-50 text-amber-700 ring-1 ring-amber-200`,semua:`bg-blue-50 text-blue-700 ring-1 ring-blue-200`}[e]||`bg-slate-100 text-slate-600 ring-1 ring-slate-200`,n=typeof e==`string`?e.replace(/_/g,` `).toLowerCase().replace(/\b\w/g,e=>e.toUpperCase()):`-`;return(0,y.jsx)(`span`,{className:`
        inline-flex
        items-center
        rounded-full
        px-3
        py-1
        text-xs
        font-medium
        ${t}
      `,children:n})}function S({events:e,onDelete:t}){return e.length===0?(0,y.jsxs)(`div`,{className:`rounded-3xl border border-dashed border-slate-300 bg-white p-16 text-center`,children:[(0,y.jsx)(p,{size:40,className:`mx-auto text-slate-400`}),(0,y.jsx)(`h3`,{className:`mt-4 text-lg font-semibold text-slate-900`,children:`Belum ada event`}),(0,y.jsx)(`p`,{className:`mt-1 text-slate-500`,children:`Event yang dibuat akan muncul di sini`})]}):(0,y.jsx)(`div`,{className:`space-y-4`,children:e.map(e=>(0,y.jsx)(`div`,{className:`
        group
        rounded-2xl
        border
        border-slate-200
        bg-white
        p-5
        transition-all
        hover:-translate-y-0.5
        hover:shadow-md
      `,children:(0,y.jsxs)(`div`,{className:`flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between`,children:[(0,y.jsxs)(`div`,{className:`space-y-4`,children:[(0,y.jsxs)(`div`,{className:`flex flex-wrap items-center gap-3`,children:[(0,y.jsx)(`h3`,{className:`text-lg font-semibold text-slate-900`,children:e.nama}),(0,y.jsx)(b,{type:e.jenis}),(0,y.jsx)(x,{permission:e.permission_peserta})]}),(0,y.jsxs)(`div`,{className:`flex flex-wrap gap-5 text-sm text-slate-500`,children:[(0,y.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,y.jsx)(a,{size:16}),e?.festival?.nama]}),(0,y.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,y.jsx)(f,{size:16}),e.kategori]}),(0,y.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,y.jsx)(l,{size:16}),`Kuota `,e.kuota]}),(0,y.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,y.jsx)(p,{size:16}),`Rp`,Number(e.htm).toLocaleString(`id-ID`)]})]})]}),(0,y.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,y.jsx)(h,{to:`/super-admin/events/${e.id}/edit`,className:`
              rounded-xl
              border
              border-slate-200
              p-2.5
              text-slate-600
              transition
              hover:bg-slate-50
              hover:text-emerald-600
            `,children:(0,y.jsx)(o,{size:18})}),(0,y.jsx)(`button`,{onClick:()=>t(e.id),className:`
              rounded-xl
              border
              border-red-100
              p-2.5
              text-red-500
              transition
              hover:bg-red-50
            `,children:(0,y.jsx)(c,{size:18})})]})]})},e.id))})}var C=()=>g({queryKey:[`events`],queryFn:r}),w=()=>{let e=u();return m({mutationFn:i,onSuccess:()=>{e.invalidateQueries({queryKey:[`events`]})}})};function T(){let{data:e,isLoading:t}=C(),{data:n}=_(),r=w(),i=e?.data||[],a=n?.data||[],[o,c]=(0,v.useState)(``);(0,v.useEffect)(()=>{if(a.length>0&&!o){let e=a.find(e=>e.status===`published`);c(e?String(e.id):`all`)}},[a,o]);let l=(0,v.useMemo)(()=>o===`all`||!o?i:i.filter(e=>String(e.festival_id)===String(o)),[i,o]);return t?(0,y.jsx)(`div`,{className:`flex h-96 items-center justify-center`,children:(0,y.jsxs)(`div`,{className:`space-y-3 text-center`,children:[(0,y.jsx)(`div`,{className:`mx-auto h-9 w-9 animate-spin rounded-full border-2 border-slate-200 border-t-emerald-500`}),(0,y.jsx)(`p`,{className:`text-sm text-slate-500`,children:`Loading events...`})]})}):(0,y.jsxs)(`div`,{className:`space-y-8`,children:[(0,y.jsxs)(`div`,{className:`relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8`,children:[(0,y.jsx)(`div`,{className:`absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white`}),(0,y.jsxs)(`div`,{className:`relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between`,children:[(0,y.jsxs)(`div`,{children:[(0,y.jsxs)(`span`,{className:`inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200`,children:[(0,y.jsx)(s,{size:12}),`Event Management`]}),(0,y.jsx)(`h1`,{className:`mt-4 text-3xl font-bold tracking-tight text-slate-900`,children:`Event`}),(0,y.jsx)(`p`,{className:`mt-2 text-slate-500`,children:`Kelola seluruh event festival`})]}),(0,y.jsxs)(h,{to:`/super-admin/events/create`,className:`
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
            `,children:[(0,y.jsx)(d,{size:18}),`Tambah Event`]})]})]}),(0,y.jsx)(`div`,{className:`rounded-2xl border border-slate-200 bg-white p-4`,children:(0,y.jsx)(`div`,{className:`flex justify-end`,children:(0,y.jsxs)(`select`,{value:o,onChange:e=>c(e.target.value),className:`
              rounded-xl
              border
              border-slate-200
              px-4
              py-3
              outline-none
              focus:border-emerald-500
            `,children:[(0,y.jsx)(`option`,{value:`all`,children:`Semua Festival`}),a.map(e=>(0,y.jsx)(`option`,{value:e.id,children:e.nama},e.id))]})})}),(0,y.jsx)(S,{events:l,onDelete:e=>{window.confirm(`Hapus event?`)&&r.mutate(e)}})]})}export{T as default};