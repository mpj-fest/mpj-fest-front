import{t as e}from"./jsx-runtime-DUXOgzKQ.js";import{t}from"./createLucideIcon-CVL6fCyA.js";import{t as n}from"./clock-DwXn0uE2.js";import{t as r}from"./folder-kanban-CZDbGtkJ.js";import{A as i,O as a,b as o,et as s,h as c}from"./index-Ba-7CuQp.js";import{t as l}from"./StatCard-Bxi5SbEZ.js";import{t as u}from"./judgeApi-BrkIxzwH.js";var d=t(`file-check`,[[`path`,{d:`M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z`,key:`1oefj6`}],[`path`,{d:`M14 2v5a1 1 0 0 0 1 1h5`,key:`wfsgrz`}],[`path`,{d:`m9 15 2 2 4-4`,key:`1grp1n`}]]),f=()=>s({queryKey:[`judge-dashboard`],queryFn:u}),p=e();function m(){let{data:e,isLoading:t}=f(),{data:s}=o();if(t)return(0,p.jsx)(c,{label:`Memuat data…`});let u=e?.data,m=s?.data,h=Number(u?.total_karya??0),g=Number(u?.sudah_dinilai??0),_=h>0?Math.round(g/h*100):0;return(0,p.jsxs)(`div`,{className:`space-y-8`,children:[(0,p.jsxs)(`div`,{className:`
          relative
          overflow-hidden
          rounded-[32px]
          border
          p-8
          md:p-10
        `,style:{background:`linear-gradient(135deg,#ffffff,#eef7f0)`,borderColor:`rgba(37,106,74,.08)`},children:[(0,p.jsx)(`div`,{className:`
            absolute
            top-0
            right-0
            h-56
            w-56
            rounded-full
            blur-3xl
          `,style:{background:`rgba(42,125,75,.15)`}}),(0,p.jsx)(`div`,{className:`
            absolute
            bottom-0
            left-0
            h-40
            w-40
            rounded-full
            blur-3xl
          `,style:{background:`rgba(228,185,58,.10)`}}),(0,p.jsxs)(`div`,{className:`relative z-10`,children:[(0,p.jsxs)(`span`,{className:`inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-700 ring-1 ring-emerald-200`,children:[(0,p.jsx)(i,{size:15}),m?.nama]}),(0,p.jsx)(`h1`,{className:`
              mt-4
              text-5xl
              font-black
            `,style:{color:`#256a4a`},children:`Dashboard Juri`}),(0,p.jsx)(`p`,{className:`mt-3 max-w-2xl text-slate-600`,children:`Pantau progres penilaian, karya yang sudah diperiksa, dan tugas yang masih perlu diselesaikan.`})]})]}),(0,p.jsxs)(`div`,{className:`grid gap-6 md:grid-cols-2 xl:grid-cols-4`,children:[(0,p.jsx)(l,{title:`Total Event`,value:u?.total_event??0,icon:r,iconColor:`rgba(59,130,246,.12)`,description:(0,p.jsxs)(`div`,{className:`mt-4 flex items-center gap-3`,children:[(0,p.jsx)(`div`,{className:`flex h-10 w-10 items-center justify-center rounded-xl`,style:{background:`rgba(59,130,246,.12)`,color:`#2563EB`},children:(0,p.jsx)(r,{size:18})}),(0,p.jsx)(`span`,{className:`text-sm text-slate-500`,children:`Total event yang dinilai`})]})}),(0,p.jsx)(l,{title:`Total Karya`,value:u?.total_karya??0,icon:a,iconColor:`rgba(168,85,247,.12)`,description:(0,p.jsxs)(`div`,{className:`mt-4 flex items-center gap-3`,children:[(0,p.jsx)(`div`,{className:`flex h-10 w-10 items-center justify-center rounded-xl`,style:{background:`rgba(168,85,247,.12)`,color:`#9333EA`},children:(0,p.jsx)(a,{size:18})}),(0,p.jsx)(`span`,{className:`text-sm text-slate-500`,children:`Total karya masuk`})]})}),(0,p.jsx)(l,{title:`Sudah Dinilai`,value:u?.sudah_dinilai??0,icon:d,iconColor:`rgba(42,125,75,.15)`,description:(0,p.jsxs)(`div`,{className:`mt-4 flex items-center gap-3`,children:[(0,p.jsx)(`div`,{className:`flex h-10 w-10 items-center justify-center rounded-xl`,style:{background:`rgba(42,125,75,.15)`,color:`#16A34A`},children:(0,p.jsx)(d,{size:18})}),(0,p.jsx)(`span`,{className:`text-sm text-slate-500`,children:`Karya sudah diberi nilai`})]})}),(0,p.jsx)(l,{title:`Belum Dinilai`,value:u?.belum_dinilai??0,icon:n,iconColor:`rgba(249,115,22,.12)`,description:(0,p.jsxs)(`div`,{className:`mt-4 flex items-center gap-3`,children:[(0,p.jsx)(`div`,{className:`flex h-10 w-10 items-center justify-center rounded-xl`,style:{background:`rgba(249,115,22,.12)`,color:`#EA580C`},children:(0,p.jsx)(n,{size:18})}),(0,p.jsx)(`span`,{className:`text-sm text-slate-500`,children:`Karya menunggu penilaian`})]})})]}),(0,p.jsxs)(`div`,{className:`
          rounded-[32px]
          border
          bg-white
          p-8
          shadow-sm
        `,style:{borderColor:`rgba(37,106,74,.08)`},children:[(0,p.jsxs)(`div`,{className:`flex items-center justify-between`,children:[(0,p.jsxs)(`div`,{children:[(0,p.jsx)(`h2`,{className:`text-xl font-bold`,children:`Persentase Penilaian`}),(0,p.jsx)(`p`,{className:`mt-1 text-slate-500`,children:`Persentase karya yang telah dinilai`})]}),(0,p.jsxs)(`div`,{className:`
              text-4xl
              font-black
            `,style:{color:`#256a4a`},children:[_,`%`]})]}),(0,p.jsxs)(`div`,{className:`
    mt-6
    rounded-[24px]
    border
    bg-white
    p-6
    shadow-sm
  `,style:{borderColor:`rgba(37,106,74,.08)`},children:[(0,p.jsxs)(`div`,{className:`flex items-end justify-between`,children:[(0,p.jsxs)(`div`,{children:[(0,p.jsx)(`h2`,{className:`text-lg font-bold text-slate-800`,children:`Progress Penilaian`}),(0,p.jsx)(`p`,{className:`text-sm text-slate-500`,children:`Karya yang sudah dan belum dinilai`})]}),(0,p.jsxs)(`div`,{className:`text-right`,children:[(0,p.jsxs)(`div`,{className:`text-3xl font-black text-[#256a4a]`,children:[_,`%`]}),(0,p.jsxs)(`p`,{className:`text-xs text-slate-500`,children:[g,` / `,h,` karya`]})]})]}),(0,p.jsxs)(`div`,{className:`mt-6 relative h-5 rounded-full bg-slate-100 overflow-hidden`,children:[(0,p.jsx)(`div`,{className:`absolute inset-0 opacity-10 bg-[radial-gradient(circle,_#256a4a_1px,_transparent_1px)] [background-size:10px_10px]`}),(0,p.jsx)(`div`,{className:`relative h-full rounded-full transition-all duration-700`,style:{width:`${_}%`,background:`linear-gradient(90deg,#256a4a,#22C55E,#86EFAC)`,boxShadow:`0 0 18px rgba(42,125,75,.35)`}})]}),(0,p.jsxs)(`div`,{className:`mt-4 flex justify-between text-xs text-slate-500`,children:[(0,p.jsx)(`span`,{children:`Belum dinilai`}),(0,p.jsx)(`span`,{className:`font-medium text-slate-700`,children:`Target selesai`})]})]})]})]})}export{m as default};