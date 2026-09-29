import{a as e,n as t,t as n}from"./jsx-runtime-DUXOgzKQ.js";import{t as r}from"./calendar-BH_0HuHh.js";import{t as i}from"./chevron-right-BRe7trxI.js";import{A as a,J as o,L as s,T as c,et as l,h as u,w as d}from"./index-BXiFMEGe.js";import{t as f}from"./usePublicFestivals-DCxn2cKY.js";import{t as p}from"./useEvents-DotZd0NW.js";var m=e(t(),1),h=n();function g({event:e}){let t=e=>e?.split(`_`).map(e=>e.charAt(0).toUpperCase()+e.slice(1).toLowerCase()).join(` `),n=(e=>{switch(e){case`semua`:return{text:`Terbuka Untuk Semua`,style:`bg-green-50 text-green-700 ring-green-200`};case`aktif`:return{text:`Khusus Anggota Aktif`,style:`bg-blue-50 text-blue-700 ring-blue-200`};case`umum`:return{text:`Peserta Umum`,style:`bg-emerald-50 text-emerald-700 ring-emerald-200`};default:return{text:`Terbatas`,style:`bg-slate-50 text-slate-600 ring-slate-200`}}})(e.permission_peserta);return(0,h.jsxs)(l,{to:`/participant/events/${e.id}`,className:`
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
      `,children:[(0,h.jsxs)(`div`,{className:`flex items-start justify-between gap-3`,children:[(0,h.jsx)(`span`,{className:`
    rounded-full
    px-3
    py-1
    text-xs
    font-semibold
    ring-1
    ${n.style}
  `,children:n.text}),(0,h.jsx)(`span`,{className:`
              rounded-full
              px-3
              py-1
              text-xs
              font-semibold
              ring-1
              ${e.jenis===`lomba`?`bg-amber-50 text-amber-700 ring-amber-200`:`bg-emerald-50 text-emerald-700 ring-emerald-200`}
            `,children:t(e.jenis)})]}),(0,h.jsx)(`h3`,{className:`
          mt-5
          text-xl
          font-bold
          text-slate-900
          leading-snug
        `,children:e.nama}),(0,h.jsxs)(`div`,{className:`mt-6 space-y-4 text-sm text-slate-600`,children:[(0,h.jsxs)(`div`,{className:`flex items-center gap-3`,children:[(0,h.jsx)(s,{size:16,className:`text-slate-400`}),(0,h.jsx)(`span`,{children:e.lokasi})]}),(0,h.jsxs)(`div`,{className:`flex items-center gap-3`,children:[(0,h.jsx)(d,{size:16,className:`text-slate-400`}),(0,h.jsxs)(`span`,{children:[`Kuota `,e.kuota,` `,e.jenis===`lomba`?`lembaga`:`peserta`]})]}),(0,h.jsxs)(`div`,{className:`flex items-center gap-3`,children:[e.jenis===`lomba`?(0,h.jsx)(o,{size:16,className:`text-amber-500`}):(0,h.jsx)(c,{size:16,className:`text-slate-400`}),(0,h.jsxs)(`span`,{children:[`Peserta:`,` `,e.jenis===`lomba`?`Lembaga (via Admin Pesantren)`:`Anggota`]})]}),(0,h.jsxs)(`div`,{className:`flex items-center gap-3`,children:[(0,h.jsx)(r,{size:16,className:`text-slate-400`}),(0,h.jsx)(`span`,{children:new Date(e.waktu_mulai).toLocaleDateString(`id-ID`,{day:`numeric`,month:`long`,year:`numeric`})})]})]}),(0,h.jsxs)(`div`,{className:`
          mt-6
          border-t border-slate-100
          pt-4
          flex
          items-center
          justify-between
        `,children:[(0,h.jsxs)(`span`,{className:`
            text-lg
            font-bold
            text-slate-900
          `,children:[`Rp `,Number(e.htm).toLocaleString(`id-ID`)]}),(0,h.jsxs)(`span`,{className:`
            text-sm
            font-semibold
            flex
            items-center
            text-slate-700
            group-hover:translate-x-1
            transition-transform
          `,children:[`Detail`,(0,h.jsx)(i,{size:16})]})]})]})}function _(){let{data:e,isLoading:t}=f(),[n,r]=(0,m.useState)(``),[i,o]=(0,m.useState)(null),s=e?.data??[];(0,m.useEffect)(()=>{if(s.length&&i===null){let e=s.find(e=>e.status===`published`);e&&o(String(e.id))}},[s]);let{data:c,isLoading:l}=p(i);if(t||l)return(0,h.jsx)(u,{label:`Memuat event…`});let d=(c?.data??[]).filter(e=>e.nama.toLowerCase().includes(n.toLowerCase()));return(0,h.jsxs)(`div`,{className:`space-y-8`,children:[(0,h.jsxs)(`div`,{className:`relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8`,children:[(0,h.jsx)(`div`,{className:`absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white`}),(0,h.jsxs)(`div`,{className:`relative`,children:[(0,h.jsxs)(`span`,{className:`inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200`,children:[(0,h.jsx)(a,{size:12}),`Events Page`]}),(0,h.jsx)(`h1`,{className:`mt-4 text-3xl font-bold tracking-tight text-slate-900`,children:`Event dan Kegiatan`}),(0,h.jsx)(`p`,{className:`mt-2 text-slate-500`,children:`Lihat daftar kegiatan - pendaftaran dilakukan oleh Admin Pesantren`})]})]}),(0,h.jsx)(`div`,{className:`rounded-2xl border border-slate-200 bg-white p-4`,children:(0,h.jsx)(`div`,{className:`flex justify-end`,children:(0,h.jsxs)(`select`,{value:i,onChange:e=>o(e.target.value),className:`
              rounded-xl
              border
              border-slate-200
              px-4
              py-3
              outline-none
              focus:border-emerald-500
            `,children:[(0,h.jsx)(`option`,{value:`all`,children:`Semua Festival`}),s.map(e=>(0,h.jsx)(`option`,{value:String(e.id),children:e.nama},e.id))]})})}),(0,h.jsx)(`div`,{className:`grid gap-6 md:grid-cols-2 xl:grid-cols-3`,children:d.map(e=>(0,h.jsx)(g,{event:e},e.id))}),d.length===0&&(0,h.jsxs)(`div`,{className:`rounded-3xl border border-dashed border-slate-300 bg-white p-16 text-center`,children:[(0,h.jsx)(a,{size:40,className:`mx-auto text-slate-400`}),(0,h.jsx)(`h3`,{className:`mt-4 text-lg font-semibold text-slate-900`,children:`Event tidak ditemukan`}),(0,h.jsx)(`p`,{className:`mt-1 text-slate-500`,children:`Belum ada event yang tersedia untuk festival ini`})]})]})}export{_ as default};