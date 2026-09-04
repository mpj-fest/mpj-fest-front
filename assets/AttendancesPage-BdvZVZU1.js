import{a as e,n as t,t as n}from"./jsx-runtime-DUXOgzKQ.js";import{t as r}from"./circle-check-big-Dc_x7LkQ.js";import{t as i}from"./clock-nfipBhHu.js";import{t as a}from"./map-pin-CALYEBPp.js";import{t as o}from"./sparkles-g8XH2j78.js";import{a as s,b as c,v as l}from"./index-Cj4ZhOXD.js";import{t as u}from"./usePublicFestivals-CHF-t5p6.js";import{n as d}from"./attendanceApi-Dsj3u5Qh.js";var f=e=>l({queryKey:[`attendances`,e],queryFn:()=>d(e)}),p=e(t(),1),m=n();function h(){let{data:e}=u(),t=e?.data||[],n=t.find(e=>e.status===`published`),[l,d]=(0,p.useState)(null);(0,p.useEffect)(()=>{l===null&&t.length>0&&d(n?String(n.id):`all`)},[l,t,n]);let{data:h,isLoading:g}=f(l);if(g)return(0,m.jsx)(`div`,{className:`flex h-96 items-center justify-center`,children:(0,m.jsxs)(`div`,{className:`text-center space-y-3`,children:[(0,m.jsx)(`div`,{className:`animate-spin h-9 w-9 border-2 border-slate-200 border-t-emerald-500 rounded-full mx-auto`}),(0,m.jsx)(`p`,{className:`text-slate-500 text-sm`,children:`Loading attendance events...`})]})});let _=h?.data||[];return(0,m.jsxs)(`div`,{className:`space-y-8`,children:[(0,m.jsxs)(`div`,{className:`relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8`,children:[(0,m.jsx)(`div`,{className:`absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white`}),(0,m.jsxs)(`div`,{className:`relative`,children:[(0,m.jsxs)(`span`,{className:`
              inline-flex
              items-center
              gap-2
              rounded-full
              bg-emerald-50
              px-3
              py-1
              text-xs
              font-semibold
              text-emerald-700
              ring-1
              ring-emerald-200
            `,children:[(0,m.jsx)(o,{size:12}),`Attendance Management`]}),(0,m.jsx)(`h1`,{className:`mt-4 text-3xl font-bold tracking-tight text-slate-900`,children:`Absensi Event`}),(0,m.jsx)(`p`,{className:`mt-2 text-slate-500`,children:`Kelola dan monitor kehadiran peserta pada setiap event festival`})]})]}),(0,m.jsx)(`div`,{className:`rounded-2xl border border-slate-200 bg-white p-4`,children:(0,m.jsx)(`div`,{className:`flex justify-end`,children:(0,m.jsxs)(`select`,{value:l??``,onChange:e=>d(e.target.value),className:`
        rounded-xl
        border
        border-slate-200
        px-4
        py-3
        outline-none

        focus:border-emerald-500
      `,children:[(0,m.jsx)(`option`,{value:`all`,children:`Semua Festival`}),t.map(e=>(0,m.jsx)(`option`,{value:String(e.id),children:e.nama},e.id))]})})}),_.length===0?(0,m.jsxs)(`div`,{className:`rounded-3xl border border-dashed border-slate-300 bg-white p-16 text-center`,children:[(0,m.jsx)(s,{size:40,className:`mx-auto text-slate-400`}),(0,m.jsx)(`h3`,{className:`mt-4 text-lg font-semibold text-slate-900`,children:`Belum ada event`}),(0,m.jsx)(`p`,{className:`mt-1 text-slate-500`,children:`Event yang memiliki absensi akan muncul di sini`})]}):(0,m.jsx)(`div`,{className:`space-y-4`,children:_.map(e=>{let t=Number(e.total_hadir),n=Number(e.total_pendaftar),o=n>0?Math.round(t/n*100):0;return(0,m.jsx)(c,{to:`${e.id}?festival_id=${l}`,className:`
    group
    block
    rounded-2xl
    border
    border-slate-200
    bg-white
    p-5
    transition-all
    hover:-translate-y-0.5
    hover:shadow-md
  `,children:(0,m.jsxs)(`div`,{className:`flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between`,children:[(0,m.jsxs)(`div`,{className:`space-y-3`,children:[(0,m.jsxs)(`div`,{className:`flex flex-wrap items-center gap-3`,children:[(0,m.jsx)(`h3`,{className:`text-lg font-semibold text-slate-900`,children:e.nama}),(0,m.jsx)(`span`,{className:`
                          rounded-full
                          bg-emerald-50
                          px-3
                          py-1
                          text-xs
                          font-medium
                          text-emerald-700
                        `,children:e.kategori})]}),(0,m.jsxs)(`div`,{className:`flex flex-wrap gap-5 text-sm text-slate-500`,children:[(0,m.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,m.jsx)(a,{size:16}),e.lokasi]}),(0,m.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,m.jsx)(i,{size:16}),e.waktu_mulai]})]})]}),(0,m.jsxs)(`div`,{className:`w-full lg:w-72`,children:[(0,m.jsxs)(`div`,{className:`flex items-center justify-between text-sm mb-3`,children:[(0,m.jsxs)(`div`,{className:`flex items-center gap-2 text-slate-600`,children:[(0,m.jsx)(s,{size:16}),(0,m.jsxs)(`span`,{children:[n,` Pendaftar`]})]}),(0,m.jsxs)(`div`,{className:`flex items-center gap-2 text-emerald-600 font-medium`,children:[(0,m.jsx)(r,{size:16}),(0,m.jsxs)(`span`,{children:[t,` Hadir`]})]})]}),(0,m.jsx)(`div`,{className:`h-2 rounded-full bg-slate-100 overflow-hidden`,children:(0,m.jsx)(`div`,{className:`
                          h-full
                          rounded-full
                          bg-gradient-to-r
                          from-emerald-500
                          to-emerald-600
                          transition-all
                        `,style:{width:`${o}%`}})}),(0,m.jsxs)(`div`,{className:`mt-2 text-right text-xs text-slate-500`,children:[`Tingkat Kehadiran `,o,`%`]})]})]})},e.id)})})]})}export{h as default};