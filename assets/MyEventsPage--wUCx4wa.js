import{a as e,n as t,t as n}from"./jsx-runtime-DUXOgzKQ.js";import{t as r}from"./calendar-BH_0HuHh.js";import{t as i}from"./chevron-right-BRe7trxI.js";import{R as a,S as o,T as s,a as c,y as l}from"./index-BQVELWZ5.js";import{t as u}from"./usePublicFestivals-CZAyHy8U.js";import{t as d}from"./useMyRegistrations-DLMJasS4.js";var f=n();function p({registration:e}){let t=e?.status_pembayaran,n={pending:`bg-amber-50 text-amber-700 ring-1 ring-amber-200`,settlement:`bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200`,expire:`bg-red-50 text-red-700 ring-1 ring-red-200`,cancel:`bg-red-50 text-red-700 ring-1 ring-red-200`},c=e=>e?.split(`_`).map(e=>e.charAt(0).toUpperCase()+e.slice(1).toLowerCase()).join(` `);return(0,f.jsxs)(`div`,{className:`
        group
        rounded-3xl
        border border-slate-200/70
        bg-white
        p-6
        transition-all
        duration-300
        hover:-translate-y-1
        hover:shadow-xl
      `,children:[(0,f.jsxs)(`div`,{className:`flex items-start justify-between gap-3`,children:[(0,f.jsxs)(`div`,{className:`flex flex-wrap gap-2`,children:[(0,f.jsx)(`span`,{className:`
              rounded-full
              px-3
              py-1
              text-xs
              font-semibold
              ${n[t]||`bg-slate-100 text-slate-700`}
            `,children:c(t)}),(0,f.jsx)(`span`,{className:`
              rounded-full
              px-3
              py-1
              text-xs
              font-semibold
              ${e.event.jenis===`lomba`?`bg-blue-50 text-blue-700 ring-1 ring-blue-200`:`bg-green-50 text-green-700 ring-1 ring-green-200`}
            `,children:c(e.event.jenis)})]}),(0,f.jsx)(`span`,{className:`
            text-xs
            font-medium
            uppercase
            tracking-wider
            text-slate-400
          `,children:`Registrasi`})]}),(0,f.jsx)(`h3`,{className:`
          mt-5
          text-xl
          font-bold
          text-slate-900
          leading-snug
        `,children:e.event.nama}),(0,f.jsxs)(`div`,{className:`
          mt-6
          space-y-4
          text-sm
          text-slate-600
        `,children:[(0,f.jsxs)(`div`,{className:`flex items-center gap-3`,children:[(0,f.jsx)(o,{size:16,className:`text-slate-400`}),(0,f.jsx)(`span`,{children:e.order_id})]}),(0,f.jsxs)(`div`,{className:`flex items-center gap-3`,children:[(0,f.jsx)(s,{size:16,className:`text-slate-400`}),(0,f.jsx)(`span`,{children:e.event.lokasi})]}),(0,f.jsxs)(`div`,{className:`flex items-center gap-3`,children:[(0,f.jsx)(r,{size:16,className:`text-slate-400`}),(0,f.jsx)(`span`,{children:new Date(e.event.waktu_mulai).toLocaleString(`id-ID`,{dateStyle:`long`,timeStyle:`short`})})]})]}),(0,f.jsxs)(`div`,{className:`
          mt-6
          border-t
          border-slate-100
          pt-4
          flex
          items-center
          justify-between
        `,children:[(0,f.jsxs)(`span`,{className:`
            text-xs
            tracking-wider
            text-slate-400
          `,children:[`ID Registrasi : #`,e.id]}),(0,f.jsxs)(a,{to:`/participant/registrations/${e.id}`,className:`
            flex
            items-center
            gap-1
            text-sm
            font-semibold
            text-slate-700
            hover:text-slate-900
          `,children:[`Detail`,(0,f.jsx)(i,{size:16})]})]})]})}var m=e(t(),1);function h(){let{data:e}=u(),t=e?.data||[],n=t.find(e=>e.status===`published`),[r,i]=(0,m.useState)(null);(0,m.useEffect)(()=>{r===null&&t.length>0&&i(n?String(n.id):`all`)},[r,t,n]);let{data:a,isLoading:o}=d(r);if(o)return(0,f.jsx)(c,{label:`Memuat event…`});let s=a?.data??[];return(0,f.jsxs)(`div`,{className:`space-y-8`,children:[(0,f.jsxs)(`div`,{className:`relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8 `,children:[(0,f.jsx)(`div`,{className:`absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white`}),(0,f.jsxs)(`div`,{className:`relative`,children:[(0,f.jsxs)(`span`,{className:`inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200`,children:[(0,f.jsx)(l,{size:12}),`My Events`]}),(0,f.jsx)(`h1`,{className:`mt-4 text-3xl font-bold tracking-tight text-slate-900`,children:`Event Saya`}),(0,f.jsx)(`p`,{className:`mt-2 text-slate-500`,children:`Daftar event yang sudah kamu ikuti`})]})]}),(0,f.jsx)(`div`,{className:`rounded-2xl border border-slate-200 bg-white p-4`,children:(0,f.jsx)(`div`,{className:`flex justify-end`,children:(0,f.jsxs)(`select`,{value:r,onChange:e=>i(e.target.value),className:`
            rounded-xl
            border
            border-slate-200
            px-4
            py-3
            outline-none
            focus:border-emerald-500
          `,children:[(0,f.jsx)(`option`,{value:`all`,children:`Semua Festival`}),t.map(e=>(0,f.jsx)(`option`,{value:String(e.id),children:e.nama},e.id))]})})}),s.length?(0,f.jsx)(`div`,{className:`grid gap-6 md:grid-cols-2`,children:s.map(e=>(0,f.jsx)(p,{registration:e,festivalId:r},e.id))}):(0,f.jsx)(`div`,{className:`space-y-8`,children:(0,f.jsxs)(`div`,{className:`rounded-3xl border border-dashed border-slate-300 bg-white p-16 text-center`,children:[(0,f.jsx)(l,{size:40,className:`mx-auto text-slate-400`}),(0,f.jsx)(`h3`,{className:`mt-4 text-lg font-semibold text-slate-900`,children:`Belum ada event`}),(0,f.jsx)(`p`,{className:`mt-1 text-slate-500`,children:`Kamu belum mendaftar ke event apa pun`})]})})]})}export{h as default};