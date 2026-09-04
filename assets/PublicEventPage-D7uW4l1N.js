import{a as e,n as t,t as n}from"./jsx-runtime-DUXOgzKQ.js";import{t as r}from"./arrow-left-Dbfifs8n.js";import{t as i}from"./chevron-left-CVN7ABh4.js";import{t as a}from"./chevron-right-Dr735TC6.js";import{t as o}from"./sparkles-CNSRrIqa.js";import{S as s,o as c,x as l}from"./index-BE_yZ4fi.js";import{t as u}from"./eventApi-BdO-n7of.js";var d=e(t(),1);function f(e=`all`){let[t,n]=(0,d.useState)([]),[r,i]=(0,d.useState)(!0),[a,o]=(0,d.useState)(null),s=async()=>{try{i(!0),n((await u.getAll(e)).data||[])}catch(e){o(e?.response?.data?.message||`Gagal load events`)}finally{i(!1)}};return(0,d.useEffect)(()=>{s()},[e]),{events:t,loading:r,error:a,refetch:s}}function p(e){let[t,n]=(0,d.useState)([]),[r,i]=(0,d.useState)(!0),a=async()=>{try{i(!0),n((await u.getLeaderboard(e)).data||[])}catch{n([])}finally{i(!1)}};return(0,d.useEffect)(()=>{e&&a()},[e]),{data:t,loading:r,refetch:a}}var m=n();function h(){let e=s(),{events:t,loading:n}=f(`all`),u=Array.isArray(t)?t:[],h=(0,d.useMemo)(()=>(u||[]).filter(e=>e.voting_status===`open`),[u]),[g,_]=(0,d.useState)(0),v=h[g],{data:y}=p(v?.id);return n?(0,m.jsx)(`div`,{className:`flex h-96 items-center justify-center`,children:(0,m.jsxs)(`div`,{className:`text-center space-y-3`,children:[(0,m.jsx)(`div`,{className:`animate-spin h-9 w-9 border-2 border-slate-200 border-t-emerald-500 rounded-full mx-auto`}),(0,m.jsx)(`p`,{className:`text-slate-500 text-sm`,children:`Loading votings...`})]})}):u.length?h.length?(0,m.jsx)(`section`,{className:`
        min-h-screen
        bg-gradient-to-br
        from-green-50
        via-white
        to-yellow-50
        px-4
        py-12
      `,children:(0,m.jsxs)(`div`,{className:`max-w-6xl mx-auto space-y-10`,children:[(0,m.jsxs)(`div`,{className:`card p-10 md:p-14 text-center`,children:[(0,m.jsxs)(`div`,{className:`inline-flex items-center gap-2 px-4 py-1 rounded-full bg-green-100 text-green-700 text-sm font-semibold mb-5`,children:[(0,m.jsx)(o,{size:14}),`Live Voting Platform`]}),(0,m.jsx)(`h1`,{className:` mb-4`,children:`Daftar Event Voting`}),(0,m.jsx)(`p`,{children:`Pilih event aktif dan pantau leaderboard voting secara real-time.`}),(0,m.jsx)(`div`,{className:`flex justify-center`,children:(0,m.jsxs)(l,{to:`/`,className:`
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
            `,children:[(0,m.jsx)(r,{size:16}),`Kembali ke Beranda`]})})]}),(0,m.jsxs)(`div`,{className:`card`,children:[(0,m.jsxs)(`div`,{className:`flex items-center justify-center gap-4`,children:[(0,m.jsx)(`button`,{onClick:()=>_(e=>Math.max(0,e-1)),disabled:g===0,className:`
              glass
              h-11
              w-11
              rounded-xl
              flex
              items-center
              justify-center
              disabled:opacity-40
              transition
            `,children:(0,m.jsx)(i,{size:18})}),(0,m.jsx)(`div`,{className:`
              glass
              px-6
              py-3
              rounded-2xl
              font-semibold
              min-w-[220px]
              text-center
            `,children:v?.nama}),(0,m.jsx)(`button`,{onClick:()=>_(e=>Math.min(h.length-1,e+1)),disabled:g===h.length-1,className:`
              glass
              h-11
              w-11
              rounded-xl
              flex
              items-center
              justify-center
              disabled:opacity-40
              transition
            `,children:(0,m.jsx)(a,{size:18})})]}),(0,m.jsx)(`div`,{className:`flex flex-wrap justify-center gap-6`,children:y?.slice(0,3).map((e,t)=>(0,m.jsxs)(`div`,{className:`
        p-6
        text-center
        relative
        overflow-hidden
        w-full
        max-w-sm
        md:w-[300px]
      `,children:[(0,m.jsxs)(`div`,{className:`flex items-center justify-center gap-1 text-slate-700 font-black text-2xl`,children:[(0,m.jsx)(c,{size:18}),`#`,t+1]}),(0,m.jsx)(`div`,{className:`flex justify-center mt-4`,children:(0,m.jsx)(`div`,{className:`flex h-18 w-18 items-center justify-center rounded-full bg-green-100 font-bold text-green-700`,children:e.registration?.user?.nama?.charAt(0)?.toUpperCase()||`?`})}),(0,m.jsx)(`h3`,{className:`mt-4 font-bold text-slate-900`,children:e.registration?.user?.nama}),(0,m.jsxs)(`p`,{className:`text-sm text-slate-500`,children:[e.votes_count,` votes`]})]},e.id))})]}),(0,m.jsx)(`div`,{className:`grid md:grid-cols-2 gap-5`,children:h.map(t=>(0,m.jsxs)(`div`,{className:`
                card
                group
                p-5
                flex
                justify-between
                items-center
              `,children:[(0,m.jsxs)(`div`,{children:[(0,m.jsx)(`h3`,{className:`font-bold text-slate-900 group-hover:text-green-700 transition`,children:t.nama}),(0,m.jsx)(`p`,{className:`text-sm text-slate-500`,children:`Voting aktif`})]}),(0,m.jsx)(`button`,{onClick:()=>e(`/v/${t.slug}`),className:`
                  btn-primary
                `,children:`Vote`})]},t.id))})]})}):(0,m.jsx)(`section`,{className:`min-h-screen bg-gradient-to-br from-green-50 via-white to-yellow-50 flex items-center justify-center`,children:(0,m.jsx)(`div`,{className:`card p-8 text-center`,children:`Tidak ada event voting aktif`})}):(0,m.jsx)(`section`,{className:`min-h-screen bg-gradient-to-br from-green-50 via-white to-yellow-50 flex items-center justify-center`,children:(0,m.jsx)(`div`,{className:`card p-8 text-center`,children:`Tidak ada event tersedia`})})}export{h as default};