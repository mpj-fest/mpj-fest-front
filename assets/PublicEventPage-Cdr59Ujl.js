import{a as e,n as t,t as n}from"./jsx-runtime-DUXOgzKQ.js";import{t as r}from"./arrow-left-DhKy__YO.js";import{t as i}from"./chevron-left-DOHYueYg.js";import{t as a}from"./chevron-right-DCcI94qP.js";import{t as o}from"./sparkles-Djsm16AT.js";import{S as s,g as c,o as l,x as u}from"./index-L8t9ouql.js";import{t as d}from"./eventApi-Ci03Kn0t.js";import{t as f}from"./usePublicEvents-C7y9svvb.js";import{t as p}from"./EmptyState-BLTjg1MG.js";var m=c(`calendar-x-2`,[[`path`,{d:`M8 2v4`,key:`1cmpym`}],[`path`,{d:`M16 2v4`,key:`4m81vk`}],[`path`,{d:`M21 13V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8`,key:`3spt84`}],[`path`,{d:`M3 10h18`,key:`8toen8`}],[`path`,{d:`m17 22 5-5`,key:`1k6ppv`}],[`path`,{d:`m17 17 5 5`,key:`p7ous7`}]]),h=c(`video-off`,[[`path`,{d:`M10.66 6H14a2 2 0 0 1 2 2v2.5l5.248-3.062A.5.5 0 0 1 22 7.87v8.196`,key:`w8jjjt`}],[`path`,{d:`M16 16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2`,key:`1xawa7`}],[`path`,{d:`m2 2 20 20`,key:`1ooewy`}]]),g=e(t(),1);function _(e){let[t,n]=(0,g.useState)([]),[r,i]=(0,g.useState)(!0),a=async()=>{try{i(!0),n((await d.getLeaderboard(e)).data||[])}catch{n([])}finally{i(!1)}};return(0,g.useEffect)(()=>{e&&a()},[e]),{data:t,loading:r,refetch:a}}var v=n();function y(){let e=s(),{events:t,loading:n}=f(`all`),c=Array.isArray(t)?t:[],d=(0,g.useMemo)(()=>(c||[]).filter(e=>e.voting_status===`open`),[c]),[y,b]=(0,g.useState)(0),x=d[y],{data:S}=_(x?.id);return n?(0,v.jsx)(`div`,{className:`flex h-96 items-center justify-center`,children:(0,v.jsxs)(`div`,{className:`text-center space-y-3`,children:[(0,v.jsx)(`div`,{className:`animate-spin h-9 w-9 border-2 border-slate-200 border-t-emerald-500 rounded-full mx-auto`}),(0,v.jsx)(`p`,{className:`text-slate-500 text-sm`,children:`Loading votings...`})]})}):c.length?d.length?(0,v.jsx)(`section`,{className:`
        min-h-screen
        bg-gradient-to-br
        from-green-50
        via-white
        to-yellow-50
        px-4
        py-12
      `,children:(0,v.jsxs)(`div`,{className:`max-w-6xl mx-auto space-y-10`,children:[(0,v.jsxs)(`div`,{className:`card relative overflow-hidden p-10 text-center md:p-14`,children:[(0,v.jsx)(`div`,{className:`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-green-500 via-emerald-400 to-yellow-400`}),(0,v.jsxs)(`div`,{className:`inline-flex items-center gap-2 px-4 py-1 rounded-full bg-green-100 text-green-700 text-sm font-semibold mb-5`,children:[(0,v.jsx)(o,{size:14}),`Live Voting Platform`]}),(0,v.jsx)(`h1`,{className:`mb-3 text-4xl font-black text-slate-900 md:text-5xl`,children:`Daftar Event Voting`}),(0,v.jsx)(`p`,{className:`mx-auto max-w-xl text-slate-500`,children:`Pilih event aktif dan pantau leaderboard voting secara real-time.`}),(0,v.jsx)(`div`,{className:`flex justify-center`,children:(0,v.jsxs)(u,{to:`/`,className:`
              glass
              inline-flex
              items-center
              gap-2
              mb-1
              py-2
              rounded-2xl
              text-sm
              font-medium
              text-slate-600
              transition
              hover:text-green-600
            `,children:[(0,v.jsx)(r,{size:16}),`Kembali ke Beranda`]})})]}),(0,v.jsxs)(`div`,{className:`card`,children:[(0,v.jsxs)(`div`,{className:`flex items-center justify-center gap-4`,children:[(0,v.jsx)(`button`,{onClick:()=>b(e=>Math.max(0,e-1)),disabled:y===0,className:`
              glass
              h-11
              w-11
              rounded-xl
              flex
              items-center
              justify-center
              disabled:opacity-40
              transition
            `,children:(0,v.jsx)(i,{size:18})}),(0,v.jsx)(`div`,{className:`
              glass
              px-6
              py-3
              rounded-2xl
              font-semibold
              min-w-[220px]
              text-center
            `,children:x?.nama}),(0,v.jsx)(`button`,{onClick:()=>b(e=>Math.min(d.length-1,e+1)),disabled:y===d.length-1,className:`
              glass
              h-11
              w-11
              rounded-xl
              flex
              items-center
              justify-center
              disabled:opacity-40
              transition
            `,children:(0,v.jsx)(a,{size:18})})]}),(0,v.jsx)(`div`,{className:`flex flex-wrap justify-center gap-6`,children:S?.slice(0,3).map((e,t)=>{let n=[`text-amber-400`,`text-slate-400`,`text-amber-700`][t]||`text-slate-500`,r=t===0?`ring-4 ring-amber-300/70 shadow-lg shadow-amber-200/50`:t===1?`ring-4 ring-slate-300/70`:t===2?`ring-4 ring-amber-700/40`:``;return(0,v.jsxs)(`div`,{className:`
        p-6
        text-center
        relative
        overflow-hidden
        w-full
        max-w-sm
        md:w-[300px]
      `,children:[(0,v.jsxs)(`div`,{className:`flex items-center justify-center gap-1 text-2xl font-black ${n}`,children:[(0,v.jsx)(l,{size:18}),`#`,t+1]}),(0,v.jsx)(`div`,{className:`flex justify-center mt-4`,children:(0,v.jsx)(`div`,{className:`flex h-18 w-18 items-center justify-center rounded-full bg-green-100 font-bold text-green-700 ${r}`,children:e.registration?.user?.nama?.charAt(0)?.toUpperCase()||`?`})}),(0,v.jsx)(`h3`,{className:`mt-4 font-bold text-slate-900`,children:e.registration?.user?.nama}),(0,v.jsxs)(`p`,{className:`text-sm text-slate-500`,children:[e.votes_count,` votes`]})]},e.id)})})]}),(0,v.jsx)(`div`,{className:`grid md:grid-cols-2 gap-5`,children:d.map(t=>(0,v.jsxs)(`div`,{className:`
                card
                group
                p-5
                flex
                justify-between
                items-center
              `,children:[(0,v.jsxs)(`div`,{children:[(0,v.jsx)(`h3`,{className:`font-bold text-slate-900 group-hover:text-green-700 transition`,children:t.nama}),(0,v.jsx)(`p`,{className:`text-sm text-slate-500`,children:`Voting aktif`})]}),(0,v.jsx)(`button`,{onClick:()=>e(`/v/${t.slug}`),className:`
                  btn-primary
                `,children:`Vote`})]},t.id))})]})}):(0,v.jsx)(p,{icon:h,title:`Voting Belum Dibuka`,description:`Event sudah tersedia, tapi jendela voting-nya belum aktif. Silakan kembali lagi saat voting dibuka!`,backTo:`/`,backLabel:`Kembali ke Beranda`}):(0,v.jsx)(p,{icon:m,title:`Belum Ada Event Voting`,description:`Belum ada event yang tersedia untuk voting saat ini. Pantau terus — event baru akan segera hadir!`,backTo:`/`,backLabel:`Kembali ke Beranda`})}export{y as default};