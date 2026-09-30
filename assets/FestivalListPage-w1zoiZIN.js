import{t as e}from"./jsx-runtime-DUXOgzKQ.js";import{n as t}from"./QueryClientProvider-CGQkb5x6.js";import{t as n}from"./calendar-BH_0HuHh.js";import{t as r}from"./pencil-e750lCds.js";import{t as i}from"./trash-2-BkCb8kM6.js";import{t as a}from"./axios-DISIYBmR.js";import{$ as o,A as s,K as c,L as l,h as u,tt as d}from"./index-Ccxp514f.js";import{n as f}from"./festivalApi-DG6ZBPyx.js";import{t as p}from"./useFestivals-CzcwQ8BV.js";var m=()=>{let e=t();return o({mutationFn:f,onSuccess:()=>{e.invalidateQueries({queryKey:[`festivals`]})}})},h=async(e,t)=>(await a.put(`/festivals/${e}`,t)).data,g=async e=>(await a.delete(`/festivals/${e}`)).data;function _(){let e=t();return{updateMutation:o({mutationFn:({id:e,payload:t})=>h(e,t),onMutate:async({id:t,payload:n})=>{await e.cancelQueries([`festivals`]);let r=e.getQueryData([`festivals`]);return e.setQueryData([`festivals`],e=>({...e,data:e.data.map(e=>e.id===t?{...e,...n}:e)})),{previous:r}},onError:(t,n,r)=>{e.setQueryData([`festivals`],r.previous)},onSettled:()=>{e.invalidateQueries([`festivals`])}}),deleteMutation:o({mutationFn:g,onSuccess:()=>{e.invalidateQueries([`festivals`])}})}}var v=e();function y({festivals:e,onDelete:t}){let{updateMutation:a}=_();if(e.length===0)return(0,v.jsxs)(`div`,{className:`rounded-3xl border border-dashed border-slate-300 bg-white p-16 text-center`,children:[(0,v.jsx)(`h3`,{className:`text-lg font-semibold text-slate-900`,children:`Belum ada festival`}),(0,v.jsx)(`p`,{className:`mt-2 text-slate-500`,children:`Festival yang dibuat akan muncul di sini`})]});let o=(e,t)=>{a.mutate({id:e.id,payload:{status:t}})};return(0,v.jsx)(`div`,{className:`space-y-4`,children:e.map(e=>(0,v.jsx)(`div`,{className:`
            group
            rounded-2xl
            border
            border-slate-200
            bg-white
            p-5
            transition-all
            hover:-translate-y-0.5
            hover:shadow-md
          `,children:(0,v.jsxs)(`div`,{className:`flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between`,children:[(0,v.jsxs)(`div`,{className:`space-y-3`,children:[(0,v.jsxs)(`div`,{className:`flex flex-wrap items-center gap-3`,children:[(0,v.jsx)(`h3`,{className:`font-semibold text-lg text-slate-900`,children:e.nama}),(0,v.jsx)(`div`,{className:`flex items-center rounded-2xl bg-slate-100 p-1 shadow-inner`,children:[`draft`,`published`,`completed`].map(t=>{let n=e.status===t;return(0,v.jsx)(`button`,{onClick:()=>o(e,t),className:`
          px-4 py-2
          rounded-xl
          text-xs
          font-semibold
          capitalize
          transition-all
          duration-200
          ${{draft:n?`bg-amber-500 text-white shadow-md`:`text-slate-500 hover:text-amber-600`,published:n?`bg-emerald-500 text-white shadow-md`:`text-slate-500 hover:text-emerald-600`,completed:n?`bg-blue-500 text-white shadow-md`:`text-slate-500 hover:text-blue-600`}[t]}
          ${!n&&`hover:bg-white`}
        `,children:t},t)})})]}),(0,v.jsxs)(`div`,{className:`flex flex-wrap gap-5 text-sm text-slate-500`,children:[(0,v.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,v.jsx)(l,{size:16}),e.lokasi]}),(0,v.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,v.jsx)(n,{size:16}),e.tanggal_mulai]}),(0,v.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,v.jsx)(n,{size:16}),e.tanggal_selesai]})]})]}),(0,v.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,v.jsx)(d,{to:`/super-admin/festivals/${e.id}/edit`,className:`
                  p-2.5
                  rounded-xl
                  border
                  border-slate-200
                  text-slate-600
                  transition
                  hover:bg-slate-50
                  hover:text-emerald-600
                `,children:(0,v.jsx)(r,{size:18})}),(0,v.jsx)(`button`,{onClick:()=>t(e.id),className:`
                  p-2.5
                  rounded-xl
                  border
                  border-red-100
                  text-red-500
                  transition
                  hover:bg-red-50
                `,children:(0,v.jsx)(i,{size:18})})]})]})},e.id))})}function b(){let{data:e,isLoading:t}=p(),n=m(),r=e?.data||[];return t?(0,v.jsx)(u,{label:`Memuat festival…`}):(0,v.jsxs)(`div`,{className:`space-y-8`,children:[(0,v.jsxs)(`div`,{className:`relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8 `,children:[(0,v.jsx)(`div`,{className:`absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white`}),(0,v.jsxs)(`div`,{className:`relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between`,children:[(0,v.jsxs)(`div`,{children:[(0,v.jsxs)(`span`,{className:`inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200`,children:[(0,v.jsx)(s,{size:12}),`Festival Management`]}),(0,v.jsx)(`h1`,{className:`mt-4 text-3xl font-bold tracking-tight text-slate-900`,children:`Festival`}),(0,v.jsx)(`p`,{className:`mt-2 text-slate-500`,children:`Kelola seluruh festival yang tersedia`})]}),(0,v.jsxs)(d,{to:`/super-admin/festivals/create`,className:`
              inline-flex items-center gap-2
              rounded-xl
              bg-gradient-to-r
              from-[#2a7d4b]
              to-[#2a7d4bcc]
              px-5 py-3
              text-sm font-semibold
              text-white
              
              transition-all
              hover:shadow-md
              hover:from-[#2a7d4b]
              hover:to-[#2a7d4bcc]
            `,children:[(0,v.jsx)(c,{size:18}),`Tambah Festival`]})]})]}),(0,v.jsx)(y,{festivals:r,onDelete:e=>{window.confirm(`Hapus festival?`)&&n.mutate(e)}})]})}export{b as default};