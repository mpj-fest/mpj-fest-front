import{a as e,n as t,t as n}from"./jsx-runtime-DUXOgzKQ.js";import{t as r}from"./circle-check-big-t59kCdMr.js";import{t as i}from"./clock-DwXn0uE2.js";import{A as a,L as o,et as s,h as c,tt as l,w as u}from"./index-C8s9zJ5k.js";import{t as d}from"./usePublicFestivals-Dx_egZL2.js";import{n as f}from"./attendanceApi-CR_2f0_U.js";var p=e=>s({queryKey:[`attendances`,e],queryFn:()=>f(e)}),m=e(t(),1),h=n();function g(){let{data:e}=d(),t=e?.data||[],n=t.find(e=>e.status===`published`),[s,f]=(0,m.useState)(null);(0,m.useEffect)(()=>{s===null&&t.length>0&&f(n?String(n.id):`all`)},[s,t,n]);let{data:g,isLoading:_}=p(s);if(_)return(0,h.jsx)(c,{label:`Memuat event…`});let v=g?.data||[];return(0,h.jsxs)(`div`,{className:`space-y-8`,children:[(0,h.jsxs)(`div`,{className:`relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8`,children:[(0,h.jsx)(`div`,{className:`absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white`}),(0,h.jsxs)(`div`,{className:`relative`,children:[(0,h.jsxs)(`span`,{className:`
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
            `,children:[(0,h.jsx)(a,{size:12}),`Attendance Management`]}),(0,h.jsx)(`h1`,{className:`mt-4 text-3xl font-bold tracking-tight text-slate-900`,children:`Absensi Event`}),(0,h.jsx)(`p`,{className:`mt-2 text-slate-500`,children:`Kelola dan monitor kehadiran peserta pada setiap event festival`})]})]}),(0,h.jsx)(`div`,{className:`rounded-2xl border border-slate-200 bg-white p-4`,children:(0,h.jsx)(`div`,{className:`flex justify-end`,children:(0,h.jsxs)(`select`,{value:s??``,onChange:e=>f(e.target.value),className:`
        rounded-xl
        border
        border-slate-200
        px-4
        py-3
        outline-none

        focus:border-emerald-500
      `,children:[(0,h.jsx)(`option`,{value:`all`,children:`Semua Festival`}),t.map(e=>(0,h.jsx)(`option`,{value:String(e.id),children:e.nama},e.id))]})})}),v.length===0?(0,h.jsxs)(`div`,{className:`rounded-3xl border border-dashed border-slate-300 bg-white p-16 text-center`,children:[(0,h.jsx)(u,{size:40,className:`mx-auto text-slate-400`}),(0,h.jsx)(`h3`,{className:`mt-4 text-lg font-semibold text-slate-900`,children:`Belum ada event`}),(0,h.jsx)(`p`,{className:`mt-1 text-slate-500`,children:`Event yang memiliki absensi akan muncul di sini`})]}):(0,h.jsx)(`div`,{className:`space-y-4`,children:v.map(e=>{let t=Number(e.total_hadir),n=Number(e.total_pendaftar),a=n>0?Math.round(t/n*100):0;return(0,h.jsx)(l,{to:`${e.id}?festival_id=${s}`,className:`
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
  `,children:(0,h.jsxs)(`div`,{className:`flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between`,children:[(0,h.jsxs)(`div`,{className:`space-y-3`,children:[(0,h.jsxs)(`div`,{className:`flex flex-wrap items-center gap-3`,children:[(0,h.jsx)(`h3`,{className:`text-lg font-semibold text-slate-900`,children:e.nama}),(0,h.jsx)(`span`,{className:`
                          rounded-full
                          bg-emerald-50
                          px-3
                          py-1
                          text-xs
                          font-medium
                          text-emerald-700
                        `,children:e.kategori})]}),(0,h.jsxs)(`div`,{className:`flex flex-wrap gap-5 text-sm text-slate-500`,children:[(0,h.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,h.jsx)(o,{size:16}),e.lokasi]}),(0,h.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,h.jsx)(i,{size:16}),e.waktu_mulai]})]})]}),(0,h.jsxs)(`div`,{className:`w-full lg:w-72`,children:[(0,h.jsxs)(`div`,{className:`flex items-center justify-between text-sm mb-3`,children:[(0,h.jsxs)(`div`,{className:`flex items-center gap-2 text-slate-600`,children:[(0,h.jsx)(u,{size:16}),(0,h.jsxs)(`span`,{children:[n,` Pendaftar`]})]}),(0,h.jsxs)(`div`,{className:`flex items-center gap-2 text-emerald-600 font-medium`,children:[(0,h.jsx)(r,{size:16}),(0,h.jsxs)(`span`,{children:[t,` Hadir`]})]})]}),(0,h.jsx)(`div`,{className:`h-2 rounded-full bg-slate-100 overflow-hidden`,children:(0,h.jsx)(`div`,{className:`
                          h-full
                          rounded-full
                          bg-gradient-to-r
                          from-[#2a7d4b]
                          to-[#2a7d4bcc]
                          transition-all
                        `,style:{width:`${a}%`}})}),(0,h.jsxs)(`div`,{className:`mt-2 text-right text-xs text-slate-500`,children:[`Tingkat Kehadiran `,a,`%`]})]})]})},e.id)})})]})}export{g as default};