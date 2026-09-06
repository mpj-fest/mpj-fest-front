import{a as e,n as t,t as n}from"./jsx-runtime-DUXOgzKQ.js";import{t as r}from"./createLucideIcon-CVL6fCyA.js";import{t as i}from"./calendar-BH_0HuHh.js";import{t as a}from"./folder-kanban-CZDbGtkJ.js";import{t as o}from"./mail-BWc2NZ2F.js";import{t as s}from"./pencil-e750lCds.js";import{t as c}from"./plus-BIdYMPeE.js";import{t as l}from"./trash-2-BkCb8kM6.js";import{B as u,C as d,H as f,U as p,V as m,l as h,v as g}from"./index-CQsrlJHi.js";import{t as _}from"./useFestivals-B4JDPMXK.js";import{o as v,r as y}from"./judgeApi-D7uLZnE1.js";var b=r(`gavel`,[[`path`,{d:`m14 13-8.381 8.38a1 1 0 0 1-3.001-3l8.384-8.381`,key:`pgg06f`}],[`path`,{d:`m16 16 6-6`,key:`vzrcl6`}],[`path`,{d:`m21.5 10.5-8-8`,key:`a17d9x`}],[`path`,{d:`m8 8 6-6`,key:`18bi4p`}],[`path`,{d:`m8.5 7.5 8 8`,key:`1oyaui`}]]),x=e(t(),1);function S(e){return f({queryKey:[`judges`,e],queryFn:async()=>{let{data:t}=await v(e);return t},enabled:e!==null})}var C=()=>m({mutationFn:y,onSuccess:()=>{u.success(`Juri berhasil dihapus`)},onError:()=>{u.error(`Gagal menghapus juri`)}}),w=n();function T({judges:e,onDelete:t}){return e.length===0?(0,w.jsxs)(`div`,{className:`rounded-3xl border border-dashed border-slate-300 bg-white p-16 text-center`,children:[(0,w.jsx)(`h3`,{className:`text-lg font-semibold text-slate-900`,children:`Belum ada judge`}),(0,w.jsx)(`p`,{className:`mt-2 text-slate-500`,children:`Tambahkan judge untuk mulai melakukan penilaian event`})]}):(0,w.jsx)(`div`,{className:`space-y-4`,children:e.map(e=>{let n=Number(e.judged_events_count)||0;return(0,w.jsx)(`div`,{className:`
              group
              rounded-2xl
              border
              border-slate-200
              bg-white
              p-5
              transition-all
              hover:-translate-y-0.5
              hover:shadow-md
            `,children:(0,w.jsxs)(`div`,{className:`flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between`,children:[(0,w.jsxs)(`div`,{className:`space-y-3`,children:[(0,w.jsxs)(`div`,{className:`flex items-center gap-3`,children:[(0,w.jsx)(`h3`,{className:`text-lg font-semibold text-slate-900`,children:e.nama}),(0,w.jsx)(`span`,{className:`rounded-full bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-700 ring-1 ring-purple-200`,children:`Juri`})]}),(0,w.jsxs)(`div`,{className:`flex flex-wrap gap-5 text-sm text-slate-500`,children:[(0,w.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,w.jsx)(o,{size:16}),e.email]}),(0,w.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,w.jsx)(a,{size:16}),n,` Event`]}),(0,w.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,w.jsx)(i,{size:16}),new Date(e.created_at).toLocaleDateString(`id-ID`)]})]})]}),(0,w.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,w.jsxs)(p,{to:`/super-admin/judges/${e.id}/assign`,className:`
                    inline-flex items-center gap-2
                    rounded-xl
                    bg-gradient-to-r from-emerald-500 to-emerald-600
                    px-4 py-2.5
                    text-sm font-semibold text-white
                    hover:from-emerald-600 hover:to-emerald-700
                  `,children:[(0,w.jsx)(b,{size:16}),`Assign`]}),(0,w.jsx)(p,{to:`/super-admin/judges/${e.id}/edit`,className:`
                    p-2.5
                    rounded-xl
                    border border-slate-200
                    text-slate-600
                    hover:bg-slate-50
                    hover:text-emerald-600
                  `,children:(0,w.jsx)(s,{size:18})}),(0,w.jsx)(`button`,{onClick:()=>t(e.id),className:`
                    p-2.5
                    rounded-xl
                    border border-red-100
                    text-red-500
                    hover:bg-red-50
                  `,children:(0,w.jsx)(l,{size:18})})]})]})},e.id)})})}function E(){let[e,t]=(0,x.useState)(null),{data:n}=_(),r=n?.data||[],i=r.find(e=>e.status===`published`);(0,x.useEffect)(()=>{e===null&&r.length>0&&t(i?String(i.id):`all`)},[e,r,i]);let{data:a,isLoading:o}=S(e),s=C(),l=a?.data||[];return o||e===null?(0,w.jsx)(h,{label:`Memuat juri…`}):(0,w.jsxs)(`div`,{className:`space-y-10`,children:[(0,w.jsx)(`div`,{className:`rounded-3xl border border-slate-200 bg-white p-8`,children:(0,w.jsxs)(`div`,{className:`flex items-start justify-between`,children:[(0,w.jsxs)(`div`,{children:[(0,w.jsxs)(`span`,{className:`inline-flex items-center gap-2 rounded-full bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-700 ring-1 ring-purple-200`,children:[(0,w.jsx)(d,{size:12}),`Management`]}),(0,w.jsx)(`h1`,{className:`mt-4 text-3xl font-bold text-slate-900`,children:`Judge Event`}),(0,w.jsx)(`p`,{className:`mt-2 text-slate-500`,children:`Kelola judge dan event yang mereka nilai`})]}),(0,w.jsxs)(p,{to:`create`,className:`
              flex items-center gap-2
              rounded-2xl
              bg-purple-50
              px-5 py-3
              font-semibold text-purple-700
              ring-1 ring-purple-200
              transition-all
              hover:bg-purple-100
            `,children:[(0,w.jsx)(c,{size:18}),`Tambah Judge`]})]})}),(0,w.jsx)(`div`,{className:`rounded-2xl border border-slate-200 bg-white p-4`,children:(0,w.jsx)(`div`,{className:`flex justify-end`,children:(0,w.jsxs)(`select`,{value:e,onChange:e=>t(e.target.value),className:`
              rounded-xl
              border border-slate-200
              px-4 py-3
              outline-none
              focus:border-purple-500
            `,children:[(0,w.jsx)(`option`,{value:`all`,children:`Semua Festival`}),r.map(e=>(0,w.jsx)(`option`,{value:String(e.id),children:e.nama},e.id))]})})}),l.length===0?(0,w.jsxs)(`div`,{className:`rounded-3xl border border-dashed border-slate-300 bg-white p-16 text-center`,children:[(0,w.jsx)(g,{size:40,className:`mx-auto text-slate-400`}),(0,w.jsx)(`h3`,{className:`mt-4 text-lg font-semibold text-slate-900`,children:`Belum ada judge`}),(0,w.jsx)(`p`,{className:`mt-1 text-slate-500`,children:`Tambahkan judge untuk mulai melakukan penilaian event`}),(0,w.jsxs)(p,{to:`create`,className:`
              mt-6 inline-flex
              items-center gap-2
              rounded-2xl
              bg-purple-50
              px-5 py-3
              font-semibold
              text-purple-700
              ring-1 ring-purple-200
              hover:bg-purple-100
            `,children:[(0,w.jsx)(c,{size:18}),`Tambah Judge`]})]}):(0,w.jsx)(T,{judges:l,onDelete:e=>{window.confirm(`Hapus juri ini?`)&&s.mutate(e)}})]})}export{E as default};