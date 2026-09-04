import{a as e,n as t,t as n}from"./jsx-runtime-DUXOgzKQ.js";import{t as r}from"./calendar-kCZdvcV4.js";import{t as i}from"./chevron-right-B3w_L6as.js";import{t as a}from"./map-pin-CSFqHfpr.js";import{t as o}from"./sparkles-DV8goeyu.js";import{_ as s,a as c,y as l}from"./index-ChJE5wmj.js";import{t as u}from"./usePublicFestivals-BiW1R6GI.js";import{t as d}from"./eventApi-DJOO7cem.js";var f=e(t(),1),p=n();function m({event:e}){let t=e=>e?.split(`_`).map(e=>e.charAt(0).toUpperCase()+e.slice(1).toLowerCase()).join(` `),n=(e=>{switch(e){case`semua`:return{text:`Terbuka Untuk Semua`,style:`bg-green-50 text-green-700 ring-green-200`};case`aktif`:return{text:`Khusus Anggota Aktif`,style:`bg-blue-50 text-blue-700 ring-blue-200`};case`umum`:return{text:`Peserta Umum`,style:`bg-emerald-50 text-emerald-700 ring-emerald-200`};default:return{text:`Terbatas`,style:`bg-slate-50 text-slate-600 ring-slate-200`}}})(e.permission_peserta);return(0,p.jsxs)(l,{to:`/participant/events/${e.id}`,className:`
        group
        block
        rounded-3xl
        border border-slate-200/70
        bg-white
        p-6
        transition-all
        duration-300
        hover:-translate-y-1
        hover:shadow-xl
      `,children:[(0,p.jsxs)(`div`,{className:`flex items-start justify-between gap-3`,children:[(0,p.jsx)(`span`,{className:`
    rounded-full
    px-3
    py-1
    text-xs
    font-semibold
    ring-1
    ${n.style}
  `,children:n.text}),(0,p.jsx)(`span`,{className:`
              rounded-full
              px-3
              py-1
              text-xs
              font-semibold
              ${e.jenis===`lomba`?`bg-blue-50 text-blue-700 ring-1 ring-blue-200`:`bg-green-50 text-green-700 ring-1 ring-green-200`}
            `,children:t(e.jenis)})]}),(0,p.jsx)(`h3`,{className:`
          mt-5
          text-xl
          font-bold
          text-slate-900
          leading-snug
        `,children:e.nama}),(0,p.jsxs)(`div`,{className:`mt-6 space-y-4 text-sm text-slate-600`,children:[(0,p.jsxs)(`div`,{className:`flex items-center gap-3`,children:[(0,p.jsx)(a,{size:16,className:`text-slate-400`}),(0,p.jsx)(`span`,{children:e.lokasi})]}),(0,p.jsxs)(`div`,{className:`flex items-center gap-3`,children:[(0,p.jsx)(c,{size:16,className:`text-slate-400`}),(0,p.jsxs)(`span`,{children:[`Kuota `,e.kuota]})]}),(0,p.jsxs)(`div`,{className:`flex items-center gap-3`,children:[(0,p.jsx)(r,{size:16,className:`text-slate-400`}),(0,p.jsx)(`span`,{children:new Date(e.waktu_mulai).toLocaleDateString(`id-ID`,{day:`numeric`,month:`long`,year:`numeric`})})]})]}),(0,p.jsxs)(`div`,{className:`
          mt-6
          border-t border-slate-100
          pt-4
          flex
          items-center
          justify-between
        `,children:[(0,p.jsxs)(`span`,{className:`
            text-lg
            font-bold
            text-slate-900
          `,children:[`Rp `,Number(e.htm).toLocaleString(`id-ID`)]}),(0,p.jsxs)(`span`,{className:`
            text-sm
            font-semibold
            flex
            items-center
            text-slate-700
            group-hover:translate-x-1
            transition-transform
          `,children:[`Detail`,(0,p.jsx)(i,{size:16})]})]})]})}var h=(e=`all`)=>s({queryKey:[`events`,e],queryFn:()=>d.getAll(e)});function g(){let{data:e,isLoading:t}=u(),[n,r]=(0,f.useState)(``),[i,a]=(0,f.useState)(null),s=e?.data??[];(0,f.useEffect)(()=>{if(s.length&&i===null){let e=s.find(e=>e.status===`published`);e&&a(String(e.id))}},[s]);let{data:c,isLoading:l}=h(i);if(t||l)return(0,p.jsx)(`div`,{className:`flex h-96 items-center justify-center`,children:(0,p.jsxs)(`div`,{className:`text-center space-y-3`,children:[(0,p.jsx)(`div`,{className:`animate-spin h-9 w-9 border-2 border-slate-200 border-t-emerald-500 rounded-full mx-auto`}),(0,p.jsx)(`p`,{className:`text-sm text-slate-500`,children:`Loading events...`})]})});let d=(c?.data??[]).filter(e=>e.nama.toLowerCase().includes(n.toLowerCase()));return(0,p.jsxs)(`div`,{className:`space-y-8`,children:[(0,p.jsxs)(`div`,{className:`relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8`,children:[(0,p.jsx)(`div`,{className:`absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white`}),(0,p.jsxs)(`div`,{className:`relative`,children:[(0,p.jsxs)(`span`,{className:`inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200`,children:[(0,p.jsx)(o,{size:12}),`Events Page`]}),(0,p.jsx)(`h1`,{className:`mt-4 text-3xl font-bold tracking-tight text-slate-900`,children:`Daftar Event`}),(0,p.jsx)(`p`,{className:`mt-2 text-slate-500`,children:`Pilih event yang ingin kamu ikuti`})]})]}),(0,p.jsx)(`div`,{className:`rounded-2xl border border-slate-200 bg-white p-4`,children:(0,p.jsx)(`div`,{className:`flex justify-end`,children:(0,p.jsxs)(`select`,{value:i,onChange:e=>a(e.target.value),className:`
              rounded-xl
              border
              border-slate-200
              px-4
              py-3
              outline-none
              focus:border-emerald-500
            `,children:[(0,p.jsx)(`option`,{value:`all`,children:`Semua Festival`}),s.map(e=>(0,p.jsx)(`option`,{value:String(e.id),children:e.nama},e.id))]})})}),(0,p.jsx)(`div`,{className:`grid gap-6 md:grid-cols-2 xl:grid-cols-3`,children:d.map(e=>(0,p.jsx)(m,{event:e},e.id))}),d.length===0&&(0,p.jsxs)(`div`,{className:`rounded-3xl border border-dashed border-slate-300 bg-white p-16 text-center`,children:[(0,p.jsx)(o,{size:40,className:`mx-auto text-slate-400`}),(0,p.jsx)(`h3`,{className:`mt-4 text-lg font-semibold text-slate-900`,children:`Event tidak ditemukan`}),(0,p.jsx)(`p`,{className:`mt-1 text-slate-500`,children:`Belum ada event yang tersedia untuk festival ini`})]})]})}export{g as default};