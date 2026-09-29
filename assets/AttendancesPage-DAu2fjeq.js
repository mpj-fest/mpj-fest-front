import{a as e,n as t,t as n}from"./jsx-runtime-DUXOgzKQ.js";import{t as r}from"./circle-check-big-t59kCdMr.js";import{t as i}from"./clock-DwXn0uE2.js";import{R as a,T as o,j as s,nt as c,tt as l}from"./index-BAf3QB88.js";import{t as u}from"./usePublicFestivals-CrfUfrkS.js";import{t as d}from"./ListEmpty-DeLmzN2e.js";import{n as f}from"./attendanceApi-CvO6JgSL.js";import{i as p,t as m}from"./Skeleton-DilTCSb3.js";var h=e=>l({queryKey:[`attendances`,e],queryFn:()=>f(e)}),g=e(t(),1),_=n();function v(){let{data:e}=u(),t=e?.data||[],n=t.find(e=>e.status===`published`),[l,f]=(0,g.useState)(null);(0,g.useEffect)(()=>{l===null&&t.length>0&&f(n?String(n.id):`all`)},[l,t,n]);let{data:v,isLoading:y}=h(l);if(y)return(0,_.jsxs)(`div`,{className:`space-y-6`,children:[(0,_.jsx)(m,{className:`h-32 w-full rounded-3xl`}),(0,_.jsx)(p,{rows:4,cols:3,className:`rounded-3xl bg-white/70 p-6 shadow-sm`})]});let b=v?.data||[];return(0,_.jsxs)(`div`,{className:`space-y-8`,children:[(0,_.jsxs)(`div`,{className:`relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8`,children:[(0,_.jsx)(`div`,{className:`absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white`}),(0,_.jsxs)(`div`,{className:`relative`,children:[(0,_.jsxs)(`span`,{className:`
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
            `,children:[(0,_.jsx)(s,{size:12}),`Attendance Management`]}),(0,_.jsx)(`h1`,{className:`mt-4 text-3xl font-bold tracking-tight text-slate-900`,children:`Absensi Event`}),(0,_.jsx)(`p`,{className:`mt-2 text-slate-500`,children:`Kelola dan monitor kehadiran peserta pada setiap event festival`})]})]}),(0,_.jsx)(`div`,{className:`rounded-2xl border border-slate-200 bg-white p-4`,children:(0,_.jsx)(`div`,{className:`flex justify-end`,children:(0,_.jsxs)(`select`,{value:l??``,onChange:e=>f(e.target.value),className:`
        rounded-xl
        border
        border-slate-200
        px-4
        py-3
        outline-none

        focus:border-emerald-500
      `,children:[(0,_.jsx)(`option`,{value:`all`,children:`Semua Festival`}),t.map(e=>(0,_.jsx)(`option`,{value:String(e.id),children:e.nama},e.id))]})})}),b.length===0?(0,_.jsx)(d,{icon:o,title:`Belum ada event`,description:`Event yang memiliki absensi akan muncul di sini.`}):(0,_.jsx)(`div`,{className:`space-y-4`,children:b.map(e=>{let t=Number(e.total_hadir),n=Number(e.total_pendaftar),s=n>0?Math.round(t/n*100):0;return(0,_.jsx)(c,{to:`${e.id}?festival_id=${l}`,className:`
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
  `,children:(0,_.jsxs)(`div`,{className:`flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between`,children:[(0,_.jsxs)(`div`,{className:`space-y-3`,children:[(0,_.jsxs)(`div`,{className:`flex flex-wrap items-center gap-3`,children:[(0,_.jsx)(`h3`,{className:`text-lg font-semibold text-slate-900`,children:e.nama}),(0,_.jsx)(`span`,{className:`
                          rounded-full
                          bg-emerald-50
                          px-3
                          py-1
                          text-xs
                          font-medium
                          text-emerald-700
                        `,children:e.kategori})]}),(0,_.jsxs)(`div`,{className:`flex flex-wrap gap-5 text-sm text-slate-500`,children:[(0,_.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,_.jsx)(a,{size:16}),e.lokasi]}),(0,_.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,_.jsx)(i,{size:16}),e.waktu_mulai]})]})]}),(0,_.jsxs)(`div`,{className:`w-full lg:w-72`,children:[(0,_.jsxs)(`div`,{className:`flex items-center justify-between text-sm mb-3`,children:[(0,_.jsxs)(`div`,{className:`flex items-center gap-2 text-slate-600`,children:[(0,_.jsx)(o,{size:16}),(0,_.jsxs)(`span`,{children:[n,` Pendaftar`]})]}),(0,_.jsxs)(`div`,{className:`flex items-center gap-2 text-emerald-600 font-medium`,children:[(0,_.jsx)(r,{size:16}),(0,_.jsxs)(`span`,{children:[t,` Hadir`]})]})]}),(0,_.jsx)(`div`,{className:`h-2 rounded-full bg-slate-100 overflow-hidden`,children:(0,_.jsx)(`div`,{className:`
                          h-full
                          rounded-full
                          bg-gradient-to-r
                          from-[#2a7d4b]
                          to-[#2a7d4bcc]
                          transition-all
                        `,style:{width:`${s}%`}})}),(0,_.jsxs)(`div`,{className:`mt-2 text-right text-xs text-slate-500`,children:[`Tingkat Kehadiran `,s,`%`]})]})]})},e.id)})})]})}export{v as default};