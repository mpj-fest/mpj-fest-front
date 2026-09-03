import{a as e,n as t,t as n}from"./jsx-runtime-DUXOgzKQ.js";import{t as r}from"./calendar-8E5Xu7fZ.js";import{t as i}from"./chevron-right-a6iJGn2K.js";import{t as a}from"./map-pin-DRyt33N5.js";import{t as o}from"./sparkles-CXY6gUop.js";import{c as s,x as c}from"./index-Dhi0_ynM.js";import{t as l}from"./usePublicFestivals-CjLnlOt3.js";import{t as u}from"./useMyRegistrations-DXlVHnkW.js";var d=n();function f({registration:e}){let t=e?.status_pembayaran,n={pending:`bg-amber-50 text-amber-700 ring-1 ring-amber-200`,settlement:`bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200`,expire:`bg-red-50 text-red-700 ring-1 ring-red-200`,cancel:`bg-red-50 text-red-700 ring-1 ring-red-200`},o=e=>e?.split(`_`).map(e=>e.charAt(0).toUpperCase()+e.slice(1).toLowerCase()).join(` `);return(0,d.jsxs)(`div`,{className:`
        group
        rounded-3xl
        border border-slate-200/70
        bg-white
        p-6
        transition-all
        duration-300
        hover:-translate-y-1
        hover:shadow-xl
      `,children:[(0,d.jsxs)(`div`,{className:`flex items-start justify-between gap-3`,children:[(0,d.jsxs)(`div`,{className:`flex flex-wrap gap-2`,children:[(0,d.jsx)(`span`,{className:`
              rounded-full
              px-3
              py-1
              text-xs
              font-semibold
              ${n[t]||`bg-slate-100 text-slate-700`}
            `,children:o(t)}),(0,d.jsx)(`span`,{className:`
              rounded-full
              px-3
              py-1
              text-xs
              font-semibold
              ${e.event.jenis===`lomba`?`bg-blue-50 text-blue-700 ring-1 ring-blue-200`:`bg-green-50 text-green-700 ring-1 ring-green-200`}
            `,children:o(e.event.jenis)})]}),(0,d.jsx)(`span`,{className:`
            text-xs
            font-medium
            uppercase
            tracking-wider
            text-slate-400
          `,children:`Registrasi`})]}),(0,d.jsx)(`h3`,{className:`
          mt-5
          text-xl
          font-bold
          text-slate-900
          leading-snug
        `,children:e.event.nama}),(0,d.jsxs)(`div`,{className:`
          mt-6
          space-y-4
          text-sm
          text-slate-600
        `,children:[(0,d.jsxs)(`div`,{className:`flex items-center gap-3`,children:[(0,d.jsx)(s,{size:16,className:`text-slate-400`}),(0,d.jsx)(`span`,{children:e.order_id})]}),(0,d.jsxs)(`div`,{className:`flex items-center gap-3`,children:[(0,d.jsx)(a,{size:16,className:`text-slate-400`}),(0,d.jsx)(`span`,{children:e.event.lokasi})]}),(0,d.jsxs)(`div`,{className:`flex items-center gap-3`,children:[(0,d.jsx)(r,{size:16,className:`text-slate-400`}),(0,d.jsx)(`span`,{children:new Date(e.event.waktu_mulai).toLocaleString(`id-ID`,{dateStyle:`long`,timeStyle:`short`})})]})]}),(0,d.jsxs)(`div`,{className:`
          mt-6
          border-t
          border-slate-100
          pt-4
          flex
          items-center
          justify-between
        `,children:[(0,d.jsxs)(`span`,{className:`
            text-xs
            tracking-wider
            text-slate-400
          `,children:[`ID Registrasi : #`,e.id]}),(0,d.jsxs)(c,{to:`/participant/registrations/${e.id}`,className:`
            flex
            items-center
            gap-1
            text-sm
            font-semibold
            text-slate-700
            hover:text-slate-900
          `,children:[`Detail`,(0,d.jsx)(i,{size:16})]})]})]})}var p=e(t(),1);function m(){let{data:e}=l(),t=e?.data||[],n=t.find(e=>e.status===`published`),[r,i]=(0,p.useState)(null);(0,p.useEffect)(()=>{r===null&&t.length>0&&i(n?String(n.id):`all`)},[r,t,n]);let{data:a,isLoading:s}=u(r);if(s)return(0,d.jsx)(`div`,{className:`flex h-96 items-center justify-center`,children:(0,d.jsxs)(`div`,{className:`text-center space-y-3`,children:[(0,d.jsx)(`div`,{className:`animate-spin h-9 w-9 border-2 border-slate-200 border-t-emerald-500 rounded-full mx-auto`}),(0,d.jsx)(`p`,{className:`text-sm text-slate-500`,children:`Loading events...`})]})});let c=a?.data??[];return(0,d.jsxs)(`div`,{className:`space-y-8`,children:[(0,d.jsxs)(`div`,{className:`relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8 `,children:[(0,d.jsx)(`div`,{className:`absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white`}),(0,d.jsxs)(`div`,{className:`relative`,children:[(0,d.jsxs)(`span`,{className:`inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200`,children:[(0,d.jsx)(o,{size:12}),`My Events`]}),(0,d.jsx)(`h1`,{className:`mt-4 text-3xl font-bold tracking-tight text-slate-900`,children:`Event Saya`}),(0,d.jsx)(`p`,{className:`mt-2 text-slate-500`,children:`Daftar event yang sudah kamu ikuti`})]})]}),(0,d.jsx)(`div`,{className:`rounded-2xl border border-slate-200 bg-white p-4`,children:(0,d.jsx)(`div`,{className:`flex justify-end`,children:(0,d.jsxs)(`select`,{value:r,onChange:e=>i(e.target.value),className:`
            rounded-xl
            border
            border-slate-200
            px-4
            py-3
            outline-none
            focus:border-emerald-500
          `,children:[(0,d.jsx)(`option`,{value:`all`,children:`Semua Festival`}),t.map(e=>(0,d.jsx)(`option`,{value:String(e.id),children:e.nama},e.id))]})})}),c.length?(0,d.jsx)(`div`,{className:`grid gap-6 md:grid-cols-2`,children:c.map(e=>(0,d.jsx)(f,{registration:e,festivalId:r},e.id))}):(0,d.jsx)(`div`,{className:`space-y-8`,children:(0,d.jsxs)(`div`,{className:`rounded-3xl border border-dashed border-slate-300 bg-white p-16 text-center`,children:[(0,d.jsx)(o,{size:40,className:`mx-auto text-slate-400`}),(0,d.jsx)(`h3`,{className:`mt-4 text-lg font-semibold text-slate-900`,children:`Belum ada event`}),(0,d.jsx)(`p`,{className:`mt-1 text-slate-500`,children:`Kamu belum mendaftar ke event apa pun`})]})})]})}export{m as default};