import{a as e,n as t,t as n}from"./jsx-runtime-DUXOgzKQ.js";import{t as r}from"./createLucideIcon-CVL6fCyA.js";import{t as i}from"./circle-check-7N24MoAb.js";import{t as a}from"./clock-3-Y2p7p5aj.js";import{t as o}from"./external-link-C6-UF8-X.js";import{t as s}from"./file-text-CY_at272.js";import{t as c}from"./lock-BTQGhMPz.js";import{t as l}from"./search-B_KpAZBq.js";import{t as u}from"./user-B14SQHG0.js";import{C as d,G as f,l as p,z as m}from"./index-DiLajIOG.js";import{n as h}from"./useJudgeSubmissions-qVqlwFjc.js";var g=r(`folder-open`,[[`path`,{d:`m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2`,key:`usdka0`}]]),_=e(t(),1),v=n();function y({submission:e}){let t=f();return(0,v.jsxs)(`div`,{className:`
        group
        rounded-2xl
        border
        border-slate-200
        bg-white
        p-5
        transition-all
        hover:-translate-y-0.5
        hover:shadow-md
      `,children:[(0,v.jsxs)(`div`,{className:`flex items-start justify-between`,children:[(0,v.jsxs)(`div`,{children:[(0,v.jsxs)(`div`,{className:`flex items-center gap-2 text-sm text-slate-500`,children:[(0,v.jsx)(s,{size:15}),e.event]}),(0,v.jsx)(`h3`,{className:`mt-2 text-lg font-semibold text-slate-900`,children:e.judul_karya})]}),e.terkunci?(0,v.jsxs)(`span`,{className:`
              inline-flex
              items-center
              gap-1
              rounded-full
              bg-amber-100
              px-3 py-1
              text-xs
              font-semibold
              text-amber-800
            `,children:[(0,v.jsx)(c,{size:11}),`Terkunci`]}):e.sudah_dinilai?(0,v.jsx)(`span`,{className:`
              rounded-full
              bg-emerald-50
              px-3 py-1
              text-xs
              font-semibold
              text-emerald-700
            `,children:`Dinilai`}):(0,v.jsx)(`span`,{className:`
              rounded-full
              bg-amber-50
              px-3 py-1
              text-xs
              font-semibold
              text-amber-700
            `,children:`Pending`})]}),(0,v.jsx)(`p`,{className:`mt-3 text-sm text-slate-500 line-clamp-2`,children:e.deskripsi_karya}),(0,v.jsxs)(`div`,{className:`mt-4 flex items-center gap-2 text-sm text-slate-600`,children:[(0,v.jsx)(u,{size:15}),e.participant]}),(0,v.jsxs)(`div`,{className:`mt-4 flex flex-wrap gap-2`,children:[e.file_url&&(0,v.jsxs)(`a`,{href:e.file_url,target:`_blank`,rel:`noreferrer`,className:`
              inline-flex
              items-center
              gap-2
              rounded-xl
              border
              border-slate-200
              px-3 py-2
              text-sm
              hover:bg-slate-50
            `,children:[(0,v.jsx)(o,{size:14}),`File`]}),e.link_drive&&(0,v.jsxs)(`a`,{href:e.link_drive,target:`_blank`,rel:`noreferrer`,className:`
              inline-flex
              items-center
              gap-2
              rounded-xl
              border
              border-slate-200
              px-3 py-2
              text-sm
              hover:bg-slate-50
            `,children:[(0,v.jsx)(g,{size:14}),`Drive`]})]}),(0,v.jsxs)(`button`,{onClick:()=>t(`/judge/submission/${e.id}`),className:`
          mt-5
          inline-flex
          w-full
          items-center
          justify-center
          gap-2
          rounded-xl
          bg-gradient-to-r
          from-[#2a7d4b]
          to-[#2a7d4bcc]
          px-4
          py-3
          font-semibold
          text-white
          hover:from-[#2a7d4b]
          hover:to-[#2a7d4bcc]
        `,children:[e.terkunci?(0,v.jsxs)(v.Fragment,{children:[(0,v.jsx)(c,{size:16}),`Lihat Nilai`]}):e.sudah_dinilai?(0,v.jsxs)(v.Fragment,{children:[(0,v.jsx)(i,{size:16}),`Edit Penilaian`]}):(0,v.jsxs)(v.Fragment,{children:[(0,v.jsx)(a,{size:16}),`Nilai Karya`]}),(0,v.jsx)(m,{size:16})]})]})}function b(){let{data:e,isLoading:t,refetch:n}=h(),[r,i]=(0,_.useState)(``),[a,o]=(0,_.useState)(`all`),s=e?.data||[],c=(0,_.useMemo)(()=>s.filter(e=>{let t=e.judul_karya?.toLowerCase().includes(r.toLowerCase())||e.participant?.toLowerCase().includes(r.toLowerCase())||e.event?.toLowerCase().includes(r.toLowerCase()),n=a===`all`?!0:a===`done`?e.sudah_dinilai:!e.sudah_dinilai;return t&&n}),[s,r,a]);return t?(0,v.jsx)(p,{label:`Memuat karya…`}):(0,v.jsxs)(`div`,{className:`space-y-8`,children:[(0,v.jsxs)(`div`,{className:`relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8`,children:[(0,v.jsx)(`div`,{className:`absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white`}),(0,v.jsxs)(`div`,{className:`relative`,children:[(0,v.jsxs)(`span`,{className:`
              inline-flex
              items-center
              gap-2
              rounded-full
              bg-emerald-50
              px-3 py-1
              text-xs
              font-semibold
              text-emerald-700
              ring-1
              ring-emerald-200
            `,children:[(0,v.jsx)(d,{size:12}),`Judge Dashboard`]}),(0,v.jsx)(`h1`,{className:`mt-4 text-3xl font-bold tracking-tight text-slate-900`,children:`Penilaian Karya`}),(0,v.jsx)(`p`,{className:`mt-2 text-slate-500`,children:`Kelola dan nilai seluruh karya peserta yang masuk`})]})]}),(0,v.jsx)(`div`,{className:`rounded-2xl border border-slate-200 bg-white p-4`,children:(0,v.jsxs)(`div`,{className:`flex flex-col gap-3 md:flex-row`,children:[(0,v.jsxs)(`div`,{className:`relative flex-1`,children:[(0,v.jsx)(l,{size:18,className:`
                absolute
                left-3
                top-1/2
                -translate-y-1/2
                text-slate-400
              `}),(0,v.jsx)(`input`,{type:`text`,placeholder:`Cari karya, peserta, atau event...`,value:r,onChange:e=>i(e.target.value),className:`
                w-full
                rounded-xl
                border
                border-slate-200
                py-3
                pl-10
                pr-4
                outline-none
                focus:border-emerald-500
                focus:ring-2
                focus:ring-emerald-100
              `})]}),(0,v.jsxs)(`select`,{value:a,onChange:e=>o(e.target.value),className:`
              rounded-xl
              border
              border-slate-200
              px-4
              py-3
              outline-none
              focus:border-emerald-500
            `,children:[(0,v.jsx)(`option`,{value:`all`,children:`Semua`}),(0,v.jsx)(`option`,{value:`pending`,children:`Belum Dinilai`}),(0,v.jsx)(`option`,{value:`done`,children:`Sudah Dinilai`})]})]})}),c.length===0?(0,v.jsxs)(`div`,{className:`rounded-3xl border border-dashed border-slate-300 bg-white p-16 text-center`,children:[(0,v.jsx)(d,{size:40,className:`mx-auto text-slate-400`}),(0,v.jsx)(`h3`,{className:`mt-4 text-lg font-semibold text-slate-900`,children:`Tidak ada data`}),(0,v.jsx)(`p`,{className:`mt-1 text-slate-500`,children:`Belum ada submission yang sesuai filter`})]}):(0,v.jsx)(`div`,{className:`
            grid
            gap-6
            md:grid-cols-2
            xl:grid-cols-3
          `,children:c.map(e=>(0,v.jsx)(y,{submission:e},e.id))})]})}export{b as default};