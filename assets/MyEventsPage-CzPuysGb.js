import{a as e,n as t,t as n}from"./jsx-runtime-DUXOgzKQ.js";import{t as r}from"./calendar-BH_0HuHh.js";import{t as i}from"./chevron-right-BRe7trxI.js";import{P as a,R as o,X as s,h as c,j as l,nt as u}from"./index-BAf3QB88.js";import{t as d}from"./usePublicFestivals-CrfUfrkS.js";import{t as f}from"./useMyRegistrations-Cu4me7aS.js";var p=n();function m({registration:e}){let t=e?.status_pembayaran,n={pending:`bg-amber-50 text-amber-700 ring-1 ring-amber-200`,settlement:`bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200`,expire:`bg-red-50 text-red-700 ring-1 ring-red-200`,cancel:`bg-red-50 text-red-700 ring-1 ring-red-200`},c=e=>e?.split(`_`).map(e=>e.charAt(0).toUpperCase()+e.slice(1).toLowerCase()).join(` `);return(0,p.jsxs)(`div`,{className:`
        group
        rounded-3xl
        border border-slate-200/70
        bg-white
        p-6
        transition-all
        duration-300
        hover:-translate-y-1
        hover:shadow-xl
      `,children:[(0,p.jsxs)(`div`,{className:`flex items-start justify-between gap-3`,children:[(0,p.jsxs)(`div`,{className:`flex flex-wrap gap-2`,children:[(0,p.jsx)(`span`,{className:`
              rounded-full
              px-3
              py-1
              text-xs
              font-semibold
              ${n[t]||`bg-slate-100 text-slate-700`}
            `,children:c(t)}),(0,p.jsx)(`span`,{className:`
              rounded-full
              px-3
              py-1
              text-xs
              font-semibold
              ${e.event.jenis===`lomba`?`bg-blue-50 text-blue-700 ring-1 ring-blue-200`:`bg-green-50 text-green-700 ring-1 ring-green-200`}
            `,children:c(e.event.jenis)})]}),(0,p.jsx)(`span`,{className:`
            text-xs
            font-medium
            uppercase
            tracking-wider
            text-slate-400
          `,children:`Registrasi`})]}),(0,p.jsx)(`h3`,{className:`
          mt-5
          text-xl
          font-bold
          text-slate-900
          leading-snug
        `,children:e.event.nama}),e.institution?.nama?(0,p.jsxs)(`p`,{className:`mt-2 inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700`,children:[(0,p.jsx)(s,{size:13}),`Peserta: `,e.institution.nama,e.pic?.nama?` · Anggota: ${e.pic.nama}`:``]}):(0,p.jsx)(`p`,{className:`mt-2 text-xs text-slate-500`,children:`Peserta: anggota individu`}),(0,p.jsxs)(`div`,{className:`
          mt-6
          space-y-4
          text-sm
          text-slate-600
        `,children:[(0,p.jsxs)(`div`,{className:`flex items-center gap-3`,children:[(0,p.jsx)(a,{size:16,className:`text-slate-400`}),(0,p.jsx)(`span`,{children:e.order_id})]}),(0,p.jsxs)(`div`,{className:`flex items-center gap-3`,children:[(0,p.jsx)(o,{size:16,className:`text-slate-400`}),(0,p.jsx)(`span`,{children:e.event.lokasi})]}),(0,p.jsxs)(`div`,{className:`flex items-center gap-3`,children:[(0,p.jsx)(r,{size:16,className:`text-slate-400`}),(0,p.jsx)(`span`,{children:new Date(e.event.waktu_mulai).toLocaleString(`id-ID`,{dateStyle:`long`,timeStyle:`short`})})]})]}),(0,p.jsxs)(`div`,{className:`
          mt-6
          border-t
          border-slate-100
          pt-4
          flex
          items-center
          justify-between
        `,children:[(0,p.jsxs)(`span`,{className:`
            text-xs
            tracking-wider
            text-slate-400
          `,children:[`ID Registrasi : #`,e.id]}),(0,p.jsxs)(u,{to:`/participant/registrations/${e.id}`,className:`
            flex
            items-center
            gap-1
            text-sm
            font-semibold
            text-slate-700
            hover:text-slate-900
          `,children:[`Detail`,(0,p.jsx)(i,{size:16})]})]})]})}var h=e(t(),1);function g(){let{data:e}=d(),t=e?.data||[],n=t.find(e=>e.status===`published`),[r,i]=(0,h.useState)(null);(0,h.useEffect)(()=>{r===null&&t.length>0&&i(n?String(n.id):`all`)},[r,t,n]);let{data:a,isLoading:o}=f(r);if(o)return(0,p.jsx)(c,{label:`Memuat event…`});let s=a?.data??[];return(0,p.jsxs)(`div`,{className:`space-y-8`,children:[(0,p.jsxs)(`div`,{className:`relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8 `,children:[(0,p.jsx)(`div`,{className:`absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white`}),(0,p.jsxs)(`div`,{className:`relative`,children:[(0,p.jsxs)(`span`,{className:`inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200`,children:[(0,p.jsx)(l,{size:12}),`My Events`]}),(0,p.jsx)(`h1`,{className:`mt-4 text-3xl font-bold tracking-tight text-slate-900`,children:`Event Saya`}),(0,p.jsx)(`p`,{className:`mt-2 text-slate-500`,children:`Daftar event yang sudah kamu ikuti`})]})]}),(0,p.jsx)(`div`,{className:`rounded-2xl border border-slate-200 bg-white p-4`,children:(0,p.jsx)(`div`,{className:`flex justify-end`,children:(0,p.jsxs)(`select`,{value:r,onChange:e=>i(e.target.value),className:`
            rounded-xl
            border
            border-slate-200
            px-4
            py-3
            outline-none
            focus:border-emerald-500
          `,children:[(0,p.jsx)(`option`,{value:`all`,children:`Semua Festival`}),t.map(e=>(0,p.jsx)(`option`,{value:String(e.id),children:e.nama},e.id))]})})}),s.length?(0,p.jsx)(`div`,{className:`grid gap-6 md:grid-cols-2`,children:s.map(e=>(0,p.jsx)(m,{registration:e,festivalId:r},e.id))}):(0,p.jsx)(`div`,{className:`space-y-8`,children:(0,p.jsxs)(`div`,{className:`rounded-3xl border border-dashed border-slate-300 bg-white p-16 text-center`,children:[(0,p.jsx)(l,{size:40,className:`mx-auto text-slate-400`}),(0,p.jsx)(`h3`,{className:`mt-4 text-lg font-semibold text-slate-900`,children:`Belum ada event`}),(0,p.jsx)(`p`,{className:`mt-1 text-slate-500`,children:`Kamu belum mendaftar ke event apa pun`})]})})]})}export{g as default};