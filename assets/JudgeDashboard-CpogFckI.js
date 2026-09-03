import{t as e}from"./jsx-runtime-DUXOgzKQ.js";import{t}from"./clock-CujBrVtu.js";import{t as n}from"./folder-kanban-fYDWANlU.js";import{t as r}from"./sparkles-rUxLvo_x.js";import{g as i,o as a,y as o}from"./index-MWm65FrD.js";import{t as s}from"./useActiveFestival-B7L11fca.js";import{t as c}from"./StatCard-BIJ88tmB.js";import{t as l}from"./judgeApi-vtVbxVpV.js";var u=i(`file-check`,[[`path`,{d:`M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z`,key:`1oefj6`}],[`path`,{d:`M14 2v5a1 1 0 0 0 1 1h5`,key:`wfsgrz`}],[`path`,{d:`m9 15 2 2 4-4`,key:`1grp1n`}]]),d=()=>o({queryKey:[`judge-dashboard`],queryFn:l}),f=e();function p(){let{data:e,isLoading:i}=d(),{data:o}=s();if(i)return(0,f.jsx)(`div`,{className:`p-6`,children:`Loading dashboard...`});let l=e?.data,p=o?.data,m=Number(l?.total_karya??0),h=Number(l?.sudah_dinilai??0),g=m>0?Math.round(h/m*100):0;return(0,f.jsxs)(`div`,{className:`space-y-8`,children:[(0,f.jsxs)(`div`,{className:`
          relative
          overflow-hidden
          rounded-[32px]
          border
          p-8
          md:p-10
        `,style:{background:`linear-gradient(135deg,#ffffff,#f0fdf4)`,borderColor:`rgba(6,70,34,.08)`},children:[(0,f.jsx)(`div`,{className:`
            absolute
            top-0
            right-0
            h-56
            w-56
            rounded-full
            blur-3xl
          `,style:{background:`rgba(34,197,94,.15)`}}),(0,f.jsx)(`div`,{className:`
            absolute
            bottom-0
            left-0
            h-40
            w-40
            rounded-full
            blur-3xl
          `,style:{background:`rgba(234,179,8,.10)`}}),(0,f.jsxs)(`div`,{className:`relative z-10`,children:[(0,f.jsxs)(`span`,{className:`inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-700 ring-1 ring-emerald-200`,children:[(0,f.jsx)(r,{size:15}),p?.nama]}),(0,f.jsx)(`h1`,{className:`
              mt-4
              text-5xl
              font-black
            `,style:{color:`#43A047`},children:`Dashboard Juri`}),(0,f.jsx)(`p`,{className:`mt-3 max-w-2xl text-slate-600`,children:`Pantau progres penilaian, karya yang sudah diperiksa, dan tugas yang masih perlu diselesaikan.`})]})]}),(0,f.jsxs)(`div`,{className:`grid gap-6 md:grid-cols-2 xl:grid-cols-4`,children:[(0,f.jsx)(c,{title:`Total Event`,value:l?.total_event??0,icon:n,iconColor:`rgba(59,130,246,.12)`,description:(0,f.jsxs)(`div`,{className:`mt-4 flex items-center gap-3`,children:[(0,f.jsx)(`div`,{className:`flex h-10 w-10 items-center justify-center rounded-xl`,style:{background:`rgba(59,130,246,.12)`,color:`#2563EB`},children:(0,f.jsx)(n,{size:18})}),(0,f.jsx)(`span`,{className:`text-sm text-slate-500`,children:`Total event yang dinilai`})]})}),(0,f.jsx)(c,{title:`Total Karya`,value:l?.total_karya??0,icon:a,iconColor:`rgba(168,85,247,.12)`,description:(0,f.jsxs)(`div`,{className:`mt-4 flex items-center gap-3`,children:[(0,f.jsx)(`div`,{className:`flex h-10 w-10 items-center justify-center rounded-xl`,style:{background:`rgba(168,85,247,.12)`,color:`#9333EA`},children:(0,f.jsx)(a,{size:18})}),(0,f.jsx)(`span`,{className:`text-sm text-slate-500`,children:`Total karya masuk`})]})}),(0,f.jsx)(c,{title:`Sudah Dinilai`,value:l?.sudah_dinilai??0,icon:u,iconColor:`rgba(34,197,94,.15)`,description:(0,f.jsxs)(`div`,{className:`mt-4 flex items-center gap-3`,children:[(0,f.jsx)(`div`,{className:`flex h-10 w-10 items-center justify-center rounded-xl`,style:{background:`rgba(34,197,94,.15)`,color:`#16A34A`},children:(0,f.jsx)(u,{size:18})}),(0,f.jsx)(`span`,{className:`text-sm text-slate-500`,children:`Karya sudah diberi nilai`})]})}),(0,f.jsx)(c,{title:`Belum Dinilai`,value:l?.belum_dinilai??0,icon:t,iconColor:`rgba(249,115,22,.12)`,description:(0,f.jsxs)(`div`,{className:`mt-4 flex items-center gap-3`,children:[(0,f.jsx)(`div`,{className:`flex h-10 w-10 items-center justify-center rounded-xl`,style:{background:`rgba(249,115,22,.12)`,color:`#EA580C`},children:(0,f.jsx)(t,{size:18})}),(0,f.jsx)(`span`,{className:`text-sm text-slate-500`,children:`Karya menunggu penilaian`})]})})]}),(0,f.jsxs)(`div`,{className:`
          rounded-[32px]
          border
          bg-white
          p-8
          shadow-sm
        `,style:{borderColor:`rgba(6,70,34,.08)`},children:[(0,f.jsxs)(`div`,{className:`flex items-center justify-between`,children:[(0,f.jsxs)(`div`,{children:[(0,f.jsx)(`h2`,{className:`text-xl font-bold`,children:`Persentase Penilaian`}),(0,f.jsx)(`p`,{className:`mt-1 text-slate-500`,children:`Persentase karya yang telah dinilai`})]}),(0,f.jsxs)(`div`,{className:`
              text-4xl
              font-black
            `,style:{color:`#43A047`},children:[g,`%`]})]}),(0,f.jsxs)(`div`,{className:`
    mt-6
    rounded-[24px]
    border
    bg-white
    p-6
    shadow-sm
  `,style:{borderColor:`rgba(6,70,34,.08)`},children:[(0,f.jsxs)(`div`,{className:`flex items-end justify-between`,children:[(0,f.jsxs)(`div`,{children:[(0,f.jsx)(`h2`,{className:`text-lg font-bold text-slate-800`,children:`Progress Penilaian`}),(0,f.jsx)(`p`,{className:`text-sm text-slate-500`,children:`Karya yang sudah dan belum dinilai`})]}),(0,f.jsxs)(`div`,{className:`text-right`,children:[(0,f.jsxs)(`div`,{className:`text-3xl font-black text-[#43A047]`,children:[g,`%`]}),(0,f.jsxs)(`p`,{className:`text-xs text-slate-500`,children:[h,` / `,m,` karya`]})]})]}),(0,f.jsxs)(`div`,{className:`mt-6 relative h-5 rounded-full bg-slate-100 overflow-hidden`,children:[(0,f.jsx)(`div`,{className:`absolute inset-0 opacity-10 bg-[radial-gradient(circle,_#43A047_1px,_transparent_1px)] [background-size:10px_10px]`}),(0,f.jsx)(`div`,{className:`relative h-full rounded-full transition-all duration-700`,style:{width:`${g}%`,background:`linear-gradient(90deg,#064622,#22C55E,#86EFAC)`,boxShadow:`0 0 18px rgba(34,197,94,.35)`}})]}),(0,f.jsxs)(`div`,{className:`mt-4 flex justify-between text-xs text-slate-500`,children:[(0,f.jsx)(`span`,{children:`Belum dinilai`}),(0,f.jsx)(`span`,{className:`font-medium text-slate-700`,children:`Target selesai`})]})]})]})]})}export{p as default};