import{t as e}from"./jsx-runtime-DUXOgzKQ.js";import{t}from"./calendar-CRYY8Inp.js";import{t as n}from"./chevron-right-DLWjm9oE.js";import{t as r}from"./sparkles-C0nWOZSn.js";import{f as i,h as a,i as o,x as s}from"./index-DE5CNu8F.js";import{t as c}from"./useActiveFestival-DmlAbIz1.js";import{t as l}from"./StatCard-DkX7Zl3s.js";import{t as u}from"./useMyRegistrations-BsN45rWH.js";var d=e();function f({totalEvents:e=0,paidCount:n=0,certificateCount:r=0}){return(0,d.jsx)(`div`,{className:`grid gap-6 md:grid-cols-3`,children:[{title:`Event Saya`,value:e,icon:t,color:`rgba(34,197,94,.15)`},{title:`Pembayaran`,value:n,icon:i,color:`rgba(234,179,8,.15)`},{title:`Sertifikat`,value:r,icon:a,color:`rgba(59,130,246,.12)`}].map((e,t)=>{let n=e.icon;return(0,d.jsx)(l,{title:e.title,value:e.value,description:(0,d.jsxs)(`div`,{className:`mt-4 flex items-center gap-3`,children:[(0,d.jsx)(`div`,{className:`flex h-10 w-10 items-center justify-center rounded-xl`,style:{background:e.color,color:`#064622`},children:(0,d.jsx)(n,{size:18})}),(0,d.jsxs)(`span`,{className:`text-sm text-slate-500`,children:[`Total `,e.title.toLowerCase()]})]})},t)})})}function p(){return(0,d.jsxs)(`div`,{className:`space-y-4`,children:[(0,d.jsx)(`h2`,{className:`text-lg font-semibold text-slate-900`,children:`Aksi Cepat`}),(0,d.jsx)(`div`,{className:`grid gap-4 md:grid-cols-3`,children:[{title:`Lihat Event`,desc:`Daftar & detail event`,icon:t,to:`/participant/events`},{title:`Pembayaran`,desc:`Status & transaksi`,icon:i,to:`/participant/payments`},{title:`Sertifikat`,desc:`Sertifikat digital kamu`,icon:a,to:`/participant/certificates`}].map((e,t)=>{let r=e.icon;return(0,d.jsxs)(s,{to:e.to,className:`
                group
                rounded-3xl
                border
                border-slate-200/70
                bg-white
                p-5
                text-left
                transition-all
                duration-300
                hover:-translate-y-1
                hover:shadow-md
              `,children:[(0,d.jsxs)(`div`,{className:`flex items-center justify-between`,children:[(0,d.jsx)(`div`,{className:`flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100`,children:(0,d.jsx)(r,{size:20,className:`text-slate-700`})}),(0,d.jsx)(n,{size:18,className:`
                    text-slate-400
                    transition-transform
                    group-hover:translate-x-1
                  `})]}),(0,d.jsx)(`h3`,{className:`mt-5 font-bold text-slate-900`,children:e.title}),(0,d.jsx)(`p`,{className:`mt-2 text-sm text-slate-500`,children:e.desc})]},t)})})]})}function m(){let e=o(e=>e.user),{data:t}=c(),n=t?.data?.status===`published`?t.data:null,{data:i,isLoading:a}=u(),s=i?.data||[],l=s.length,m=s.filter(e=>e.status_pembayaran===`settlement`).length,h=s.filter(e=>e.nomor_sertifikat!==null).length;return(0,d.jsxs)(`div`,{className:`space-y-8`,children:[(0,d.jsxs)(`div`,{className:`
          relative
          overflow-hidden

          rounded-[32px]

          border

          p-8
          md:p-10
        `,style:{background:`linear-gradient(135deg,#ffffff,#f0fdf4)`,borderColor:`rgba(6,70,34,.08)`},children:[(0,d.jsx)(`div`,{className:`
            absolute
            right-0
            top-0
            h-48
            w-48
            rounded-full
            blur-3xl
          `,style:{background:`rgba(34,197,94,.15)`}}),(0,d.jsx)(`div`,{className:`
            absolute
            bottom-0
            left-0
            h-40
            w-40
            rounded-full
            blur-3xl
          `,style:{background:`rgba(234,179,8,.12)`}}),(0,d.jsxs)(`div`,{className:`relative z-10`,children:[(0,d.jsxs)(`span`,{className:`inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-700 ring-1 ring-emerald-200`,children:[(0,d.jsx)(r,{size:15}),n?.nama]}),(0,d.jsx)(`h1`,{className:`
              mt-4
              text-4xl
              md:text-5xl
              font-black
            `,style:{color:`#43A047`},children:`Dashboard Peserta`}),(0,d.jsxs)(`p`,{className:`mt-3 max-w-2xl text-slate-600`,children:[`Selamat datang, `,e?.nama,`. Festival aktif saat ini adalah`,` `,(0,d.jsx)(`strong`,{children:n?.nama}),`. Pilih event yang ingin Anda ikuti dan pantau seluruh aktivitas pendaftaran melalui dashboard ini.`]})]})]}),(0,d.jsx)(f,{totalEvents:l,paidCount:m,certificateCount:h}),(0,d.jsx)(p,{})]})}export{m as default};