import{t as e}from"./jsx-runtime-DUXOgzKQ.js";import{t}from"./calendar-kCZdvcV4.js";import{t as n}from"./map-pin-CSFqHfpr.js";import{t as r}from"./pencil-DXtXnwT4.js";import{t as i}from"./sparkles-DV8goeyu.js";import{t as a}from"./trash-2-5zgmqs-o.js";import{f as o,g as s,n as c,v as l,y as u}from"./index-ChJE5wmj.js";import{n as d}from"./festivalApi-BF1KD_Ca.js";import{t as f}from"./useFestivals-BPmTKuK6.js";var p=()=>{let e=l();return s({mutationFn:d,onSuccess:()=>{e.invalidateQueries({queryKey:[`festivals`]})}})},m=async(e,t)=>(await c.put(`/festivals/${e}`,t)).data,h=async e=>(await c.delete(`/festivals/${e}`)).data;function g(){let e=l();return{updateMutation:s({mutationFn:({id:e,payload:t})=>m(e,t),onMutate:async({id:t,payload:n})=>{await e.cancelQueries([`festivals`]);let r=e.getQueryData([`festivals`]);return e.setQueryData([`festivals`],e=>({...e,data:e.data.map(e=>e.id===t?{...e,...n}:e)})),{previous:r}},onError:(t,n,r)=>{e.setQueryData([`festivals`],r.previous)},onSettled:()=>{e.invalidateQueries([`festivals`])}}),deleteMutation:s({mutationFn:h,onSuccess:()=>{e.invalidateQueries([`festivals`])}})}}var _=e();function v({festivals:e,onDelete:i}){if(e.length===0)return(0,_.jsxs)(`div`,{className:`rounded-3xl border border-dashed border-slate-300 bg-white p-16 text-center`,children:[(0,_.jsx)(`h3`,{className:`text-lg font-semibold text-slate-900`,children:`Belum ada festival`}),(0,_.jsx)(`p`,{className:`mt-2 text-slate-500`,children:`Festival yang dibuat akan muncul di sini`})]});let{updateMutation:o,deleteMutation:s}=g(),c=(e,t)=>{o.mutate({id:e.id,payload:{status:t}})};return(0,_.jsx)(`div`,{className:`space-y-4`,children:e.map(e=>(0,_.jsx)(`div`,{className:`
            group
            rounded-2xl
            border
            border-slate-200
            bg-white
            p-5
            transition-all
            hover:-translate-y-0.5
            hover:shadow-md
          `,children:(0,_.jsxs)(`div`,{className:`flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between`,children:[(0,_.jsxs)(`div`,{className:`space-y-3`,children:[(0,_.jsxs)(`div`,{className:`flex flex-wrap items-center gap-3`,children:[(0,_.jsx)(`h3`,{className:`font-semibold text-lg text-slate-900`,children:e.nama}),(0,_.jsx)(`div`,{className:`flex items-center rounded-2xl bg-slate-100 p-1 shadow-inner`,children:[`draft`,`published`,`completed`].map(t=>{let n=e.status===t;return(0,_.jsx)(`button`,{onClick:()=>c(e,t),className:`
          px-4 py-2
          rounded-xl
          text-xs
          font-semibold
          capitalize
          transition-all
          duration-200
          ${{draft:n?`bg-amber-500 text-white shadow-md`:`text-slate-500 hover:text-amber-600`,published:n?`bg-emerald-500 text-white shadow-md`:`text-slate-500 hover:text-emerald-600`,completed:n?`bg-blue-500 text-white shadow-md`:`text-slate-500 hover:text-blue-600`}[t]}
          ${!n&&`hover:bg-white`}
        `,children:t},t)})})]}),(0,_.jsxs)(`div`,{className:`flex flex-wrap gap-5 text-sm text-slate-500`,children:[(0,_.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,_.jsx)(n,{size:16}),e.lokasi]}),(0,_.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,_.jsx)(t,{size:16}),e.tanggal_mulai]}),(0,_.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,_.jsx)(t,{size:16}),e.tanggal_selesai]})]})]}),(0,_.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,_.jsx)(u,{to:`/super-admin/festivals/${e.id}/edit`,className:`
                  p-2.5
                  rounded-xl
                  border
                  border-slate-200
                  text-slate-600
                  transition
                  hover:bg-slate-50
                  hover:text-emerald-600
                `,children:(0,_.jsx)(r,{size:18})}),(0,_.jsx)(`button`,{onClick:()=>i(e.id),className:`
                  p-2.5
                  rounded-xl
                  border
                  border-red-100
                  text-red-500
                  transition
                  hover:bg-red-50
                `,children:(0,_.jsx)(a,{size:18})})]})]})},e.id))})}function y(){let{data:e,isLoading:t}=f(),n=p(),r=e?.data||[];return t?(0,_.jsx)(`div`,{className:`flex h-96 items-center justify-center`,children:(0,_.jsxs)(`div`,{className:`text-center space-y-3`,children:[(0,_.jsx)(`div`,{className:`animate-spin h-9 w-9 border-2 border-slate-200 border-t-emerald-500 rounded-full mx-auto`}),(0,_.jsx)(`p`,{className:`text-slate-500 text-sm`,children:`Loading festivals...`})]})}):(0,_.jsxs)(`div`,{className:`space-y-8`,children:[(0,_.jsxs)(`div`,{className:`relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8 `,children:[(0,_.jsx)(`div`,{className:`absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white`}),(0,_.jsxs)(`div`,{className:`relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between`,children:[(0,_.jsxs)(`div`,{children:[(0,_.jsxs)(`span`,{className:`inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200`,children:[(0,_.jsx)(i,{size:12}),`Festival Management`]}),(0,_.jsx)(`h1`,{className:`mt-4 text-3xl font-bold tracking-tight text-slate-900`,children:`Festival`}),(0,_.jsx)(`p`,{className:`mt-2 text-slate-500`,children:`Kelola seluruh festival yang tersedia`})]}),(0,_.jsxs)(u,{to:`/super-admin/festivals/create`,className:`
              inline-flex items-center gap-2
              rounded-xl
              bg-gradient-to-r
              from-emerald-500
              to-emerald-600
              px-5 py-3
              text-sm font-semibold
              text-white
              
              transition-all
              hover:shadow-md
              hover:from-emerald-600
              hover:to-emerald-700
            `,children:[(0,_.jsx)(o,{size:18}),`Tambah Festival`]})]})]}),(0,_.jsx)(v,{festivals:r,onDelete:e=>{window.confirm(`Hapus festival?`)&&n.mutate(e)}})]})}export{y as default};