import{a as e,n as t,t as n}from"./jsx-runtime-DUXOgzKQ.js";import{n as r}from"./QueryClientProvider-CGQkb5x6.js";import{t as i}from"./circle-check-big-t59kCdMr.js";import{t as a}from"./clock-3-Y2p7p5aj.js";import{C as o,D as s,I as c,L as l,N as u,j as d}from"./index-By9Q1TZM.js";import{t as f}from"./registrationApi-dEavMTZR.js";var p=e=>u({queryKey:[`registration`,e],queryFn:()=>f.registrationDetail(e),enabled:!!e}),m=e(t(),1);function h(){return(0,m.useEffect)(()=>{let e=`midtrans-snap-script`;if(document.getElementById(e))return;let t=document.createElement(`script`);return t.id=e,t.src=`https://app.sandbox.midtrans.com/snap/snap.js`,t.setAttribute(`data-client-key`,`Mid-client-dTvGzmyxVZnR2efc`),t.async=!0,document.body.appendChild(t),t.onload=()=>{console.log(`Midtrans Snap loaded successfully`)},t.onerror=()=>{console.error(`Failed to load Midtrans Snap`)},()=>{let t=document.getElementById(e);t&&t.remove()}},[]),null}var g=n();function _(){let{id:e}=l(),t=c(),n=r(),{data:i,isLoading:a,isError:u}=p(e);if(a)return(0,g.jsx)(`div`,{className:`mx-auto max-w-4xl space-y-10`,children:`Loading...`});if(u||!i)return(0,g.jsx)(`div`,{className:`mx-auto max-w-4xl space-y-10`,children:`Data registrasi tidak ditemukan`});let f=i?.data,m=f?.event;return(0,g.jsxs)(`div`,{className:`mx-auto max-w-4xl space-y-10`,children:[(0,g.jsx)(h,{}),(0,g.jsxs)(`div`,{className:`
          bg-white
          rounded-3xl
          border
          border-slate-200
          overflow-hidden
        `,children:[(0,g.jsxs)(`div`,{className:`p-6 md:p-8 border-b border-slate-100`,children:[(0,g.jsxs)(`div`,{className:`flex items-center gap-2 flex-wrap`,children:[(0,g.jsx)(`span`,{className:`
                inline-flex
                items-center
                rounded-full
                bg-green-100
                px-3
                py-1
                text-xs
                font-medium
                text-green-700
              `,children:m?.kategori}),(0,g.jsx)(v,{status:f?.status_pembayaran})]}),(0,g.jsx)(`h1`,{className:`mt-4 text-2xl md:text-3xl font-bold text-slate-900`,children:m?.nama}),(0,g.jsxs)(`p`,{className:`mt-3 text-slate-600`,children:[`Order ID: `,f?.order_id]})]}),(0,g.jsxs)(`div`,{className:`p-6 md:p-8`,children:[(0,g.jsxs)(`div`,{className:`grid md:grid-cols-2 gap-6`,children:[(0,g.jsx)(y,{icon:(0,g.jsx)(s,{size:18}),label:`Status`,value:f?.status_pembayaran}),(0,g.jsx)(y,{icon:(0,g.jsx)(o,{size:18}),label:`Jenis`,value:m?.jenis}),(0,g.jsx)(y,{icon:(0,g.jsx)(o,{size:18}),label:`Kategori`,value:m?.kategori}),(0,g.jsx)(y,{icon:(0,g.jsx)(o,{size:18}),label:`Lokasi`,value:m?.lokasi})]}),(0,g.jsxs)(`div`,{className:`mt-8 pt-6 border-t border-slate-100`,children:[f?.status_pembayaran===`pending`&&(0,g.jsx)(`button`,{onClick:()=>{if(!window.snap){d.error(`Midtrans belum dimuat`);return}if(!f?.snap_token){d.error(`Token pembayaran tidak ditemukan`);return}window.snap.pay(f.snap_token,{onSuccess:()=>{d.success(`Pembayaran berhasil`),setTimeout(()=>t(`/participant/my-events`),1200)},onPending:()=>{d.info(`Menunggu pembayaran`),n.invalidateQueries({queryKey:[`registration`,e]})},onError:()=>d.error(`Pembayaran gagal`)})},className:`
                  w-full
                  h-12
                  rounded-xl
                  bg-green-600
                  hover:bg-green-700
                  text-white
                  font-semibold
                  transition-colors
                `,children:`Bayar Sekarang`}),f?.status_pembayaran===`settlement`&&m?.jenis===`lomba`&&(0,g.jsx)(`button`,{onClick:()=>t(`/participant/submissions/${f.id}`),className:`
                    w-full
                    h-12
                    rounded-xl
                    bg-blue-50
                    text-blue-700
                    font-semibold
                    border border-blue-200
                    hover:bg-blue-100
                    transition-colors
                  `,children:`Upload Karya`}),f?.status_pembayaran===`settlement`&&m?.jenis===`non_lomba`&&(0,g.jsx)(`button`,{onClick:()=>t(`/participant/tickets/${f.id}`),className:`
                    w-full
                    h-12
                    rounded-xl
                    bg-green-50
                    text-green-700
                    font-semibold
                    border border-green-200
                    hover:bg-green-100
                    transition-colors
                  `,children:`Lihat Tiket`})]})]})]})]})}function v({status:e}){let t={pending:{className:`bg-amber-100 text-amber-700`,icon:(0,g.jsx)(a,{size:14})},settlement:{className:`bg-green-100 text-green-700`,icon:(0,g.jsx)(i,{size:14})},expire:{className:`bg-red-100 text-red-700`,icon:(0,g.jsx)(a,{size:14})}},n=t[e]||t.pending;return(0,g.jsxs)(`span`,{className:`
        inline-flex items-center gap-1
        rounded-full px-3 py-1
        text-xs font-medium
        ${n.className}
      `,children:[n.icon,e]})}function y({icon:e,label:t,value:n}){return(0,g.jsxs)(`div`,{className:`flex items-start gap-3`,children:[(0,g.jsx)(`div`,{className:`flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-700`,children:e}),(0,g.jsxs)(`div`,{children:[(0,g.jsx)(`p`,{className:`text-xs uppercase tracking-wide text-slate-400`,children:t}),(0,g.jsx)(`p`,{className:`mt-1 font-medium text-slate-800`,children:n||`-`})]})]})}export{_ as default};