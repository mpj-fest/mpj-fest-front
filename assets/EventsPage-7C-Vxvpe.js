import{a as e,n as t,t as n}from"./jsx-runtime-DUXOgzKQ.js";import{n as r}from"./QueryClientProvider-CGQkb5x6.js";import{t as i}from"./landmark-bBG_bwet.js";import{t as a}from"./pencil-e750lCds.js";import{t as o}from"./trash-2-BkCb8kM6.js";import{C as s,H as c,I as l,S as u,U as d,V as f,k as p,l as m,v as h,x as g}from"./index-BOe3Mpl8.js";import{t as _}from"./useFestivals-CRlM58Rt.js";import{i as v,n as y}from"./eventApi-C0O0sK2g.js";var b=e(t(),1),x=n();function S({type:e}){let t={lomba:`bg-blue-50 text-blue-700 ring-1 ring-blue-200`,non_lomba:`bg-slate-50 text-slate-700 ring-1 ring-slate-200`}[e]||`bg-slate-100 text-slate-600 ring-1 ring-slate-200`,n=typeof e==`string`?e.replace(/_/g,` `).toLowerCase().replace(/\b\w/g,e=>e.toUpperCase()):`-`;return(0,x.jsx)(`span`,{className:`
        inline-flex
        items-center
        rounded-full
        px-3
        py-1
        text-xs
        font-medium
        ${t}
      `,children:n})}function C({permission:e}){let t={aktif:`bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200`,umum:`bg-amber-50 text-amber-700 ring-1 ring-amber-200`,semua:`bg-blue-50 text-blue-700 ring-1 ring-blue-200`}[e]||`bg-slate-100 text-slate-600 ring-1 ring-slate-200`,n=typeof e==`string`?e.replace(/_/g,` `).toLowerCase().replace(/\b\w/g,e=>e.toUpperCase()):`-`;return(0,x.jsx)(`span`,{className:`
        inline-flex
        items-center
        rounded-full
        px-3
        py-1
        text-xs
        font-medium
        ${t}
      `,children:n})}function w({events:e,onDelete:t}){return e.length===0?(0,x.jsxs)(`div`,{className:`rounded-3xl border border-dashed border-slate-300 bg-white p-16 text-center`,children:[(0,x.jsx)(u,{size:40,className:`mx-auto text-slate-400`}),(0,x.jsx)(`h3`,{className:`mt-4 text-lg font-semibold text-slate-900`,children:`Belum ada event`}),(0,x.jsx)(`p`,{className:`mt-1 text-slate-500`,children:`Event yang dibuat akan muncul di sini`})]}):(0,x.jsx)(`div`,{className:`space-y-4`,children:e.map(e=>(0,x.jsx)(`div`,{className:`
        group
        rounded-2xl
        border
        border-slate-200
        bg-white
        p-5
        transition-all
        hover:-translate-y-0.5
        hover:shadow-md
      `,children:(0,x.jsxs)(`div`,{className:`flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between`,children:[(0,x.jsxs)(`div`,{className:`space-y-4`,children:[(0,x.jsxs)(`div`,{className:`flex flex-wrap items-center gap-3`,children:[(0,x.jsx)(`h3`,{className:`text-lg font-semibold text-slate-900`,children:e.nama}),(0,x.jsx)(S,{type:e.jenis}),(0,x.jsx)(C,{permission:e.permission_peserta})]}),(0,x.jsxs)(`div`,{className:`flex flex-wrap gap-5 text-sm text-slate-500`,children:[(0,x.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,x.jsx)(i,{size:16}),e?.festival?.nama]}),(0,x.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,x.jsx)(g,{size:16}),e.kategori]}),(0,x.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,x.jsx)(h,{size:16}),`Kuota `,e.kuota]}),(0,x.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,x.jsx)(u,{size:16}),`Rp`,Number(e.htm).toLocaleString(`id-ID`)]})]})]}),(0,x.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,x.jsx)(d,{to:`/super-admin/events/${e.id}/certificates`,state:{eventName:e.nama},title:`Atur Sertifikat Event`,className:`
              rounded-xl
              border
              border-amber-100
              p-2.5
              text-amber-600
              transition
              hover:bg-amber-50
              hover:text-amber-700
            `,children:(0,x.jsx)(p,{size:18})}),(0,x.jsx)(d,{to:`/super-admin/events/${e.id}/edit`,className:`
              rounded-xl
              border
              border-slate-200
              p-2.5
              text-slate-600
              transition
              hover:bg-slate-50
              hover:text-emerald-600
            `,children:(0,x.jsx)(a,{size:18})}),(0,x.jsx)(`button`,{onClick:()=>t(e.id),className:`
              rounded-xl
              border
              border-red-100
              p-2.5
              text-red-500
              transition
              hover:bg-red-50
            `,children:(0,x.jsx)(o,{size:18})})]})]})},e.id))})}var T=()=>c({queryKey:[`events`],queryFn:v}),E=()=>{let e=r();return f({mutationFn:y,onSuccess:()=>{e.invalidateQueries({queryKey:[`events`]})}})};function D(){let{data:e,isLoading:t}=T(),{data:n}=_(),r=E(),i=e?.data||[],a=n?.data||[],[o,c]=(0,b.useState)(``);(0,b.useEffect)(()=>{if(a.length>0&&!o){let e=a.find(e=>e.status===`published`);c(e?String(e.id):`all`)}},[a,o]);let u=(0,b.useMemo)(()=>o===`all`||!o?i:i.filter(e=>String(e.festival_id)===String(o)),[i,o]);return t?(0,x.jsx)(m,{label:`Memuat event…`}):(0,x.jsxs)(`div`,{className:`space-y-8`,children:[(0,x.jsxs)(`div`,{className:`relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8`,children:[(0,x.jsx)(`div`,{className:`absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white`}),(0,x.jsxs)(`div`,{className:`relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between`,children:[(0,x.jsxs)(`div`,{children:[(0,x.jsxs)(`span`,{className:`inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200`,children:[(0,x.jsx)(s,{size:12}),`Event Management`]}),(0,x.jsx)(`h1`,{className:`mt-4 text-3xl font-bold tracking-tight text-slate-900`,children:`Event`}),(0,x.jsx)(`p`,{className:`mt-2 text-slate-500`,children:`Kelola seluruh event festival`})]}),(0,x.jsxs)(d,{to:`/super-admin/events/create`,className:`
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
            `,children:[(0,x.jsx)(l,{size:18}),`Tambah Event`]})]})]}),(0,x.jsx)(`div`,{className:`rounded-2xl border border-slate-200 bg-white p-4`,children:(0,x.jsx)(`div`,{className:`flex justify-end`,children:(0,x.jsxs)(`select`,{value:o,onChange:e=>c(e.target.value),className:`
              rounded-xl
              border
              border-slate-200
              px-4
              py-3
              outline-none
              focus:border-emerald-500
            `,children:[(0,x.jsx)(`option`,{value:`all`,children:`Semua Festival`}),a.map(e=>(0,x.jsx)(`option`,{value:e.id,children:e.nama},e.id))]})})}),(0,x.jsx)(w,{events:u,onDelete:e=>{window.confirm(`Hapus event?`)&&r.mutate(e)}})]})}export{D as default};