import{t as e}from"./jsx-runtime-DUXOgzKQ.js";import{n as t}from"./QueryClientProvider-CGQkb5x6.js";import{t as n}from"./circle-check-big-t59kCdMr.js";import{t as r}from"./clock-3-Y2p7p5aj.js";import{C as i,D as a,M as o,N as s,k as c,x as l}from"./index-Bky4zLTi.js";import{t as u}from"./registrationApi-BgoJLPzk.js";var d=e=>c({queryKey:[`registration`,e],queryFn:()=>u.registrationDetail(e),enabled:!!e}),f=e();function p(){let{id:e}=s(),n=o(),r=t(),{data:c,isLoading:u,isError:p}=d(e);if(u)return(0,f.jsx)(`div`,{className:`mx-auto max-w-4xl space-y-10`,children:`Loading...`});if(p||!c)return(0,f.jsx)(`div`,{className:`mx-auto max-w-4xl space-y-10`,children:`Data registrasi tidak ditemukan`});let g=c?.data,_=g?.event;return(0,f.jsx)(`div`,{className:`mx-auto max-w-4xl space-y-10`,children:(0,f.jsxs)(`div`,{className:`
          bg-white
          rounded-3xl
          border
          border-slate-200
          overflow-hidden
        `,children:[(0,f.jsxs)(`div`,{className:`p-6 md:p-8 border-b border-slate-100`,children:[(0,f.jsxs)(`div`,{className:`flex items-center gap-2 flex-wrap`,children:[(0,f.jsx)(`span`,{className:`
                inline-flex
                items-center
                rounded-full
                bg-green-100
                px-3
                py-1
                text-xs
                font-medium
                text-green-700
              `,children:_?.kategori}),(0,f.jsx)(m,{status:g?.status_pembayaran})]}),(0,f.jsx)(`h1`,{className:`mt-4 text-2xl md:text-3xl font-bold text-slate-900`,children:_?.nama}),(0,f.jsxs)(`p`,{className:`mt-3 text-slate-600`,children:[`Order ID: `,g?.order_id]})]}),(0,f.jsxs)(`div`,{className:`p-6 md:p-8`,children:[(0,f.jsxs)(`div`,{className:`grid md:grid-cols-2 gap-6`,children:[(0,f.jsx)(h,{icon:(0,f.jsx)(i,{size:18}),label:`Status`,value:g?.status_pembayaran}),(0,f.jsx)(h,{icon:(0,f.jsx)(l,{size:18}),label:`Jenis`,value:_?.jenis}),(0,f.jsx)(h,{icon:(0,f.jsx)(l,{size:18}),label:`Kategori`,value:_?.kategori}),(0,f.jsx)(h,{icon:(0,f.jsx)(l,{size:18}),label:`Lokasi`,value:_?.lokasi})]}),(0,f.jsxs)(`div`,{className:`mt-8 pt-6 border-t border-slate-100`,children:[g?.status_pembayaran===`pending`&&(0,f.jsx)(`button`,{onClick:()=>{if(!window.snap){a.error(`Midtrans belum dimuat`);return}if(!g?.snap_token){a.error(`Token pembayaran tidak ditemukan`);return}window.snap.pay(g.snap_token,{onSuccess:()=>{a.success(`Pembayaran berhasil`),setTimeout(()=>n(`/participant/my-events`),1200)},onPending:()=>{a.info(`Menunggu pembayaran`),r.invalidateQueries({queryKey:[`registration`,e]})},onError:()=>a.error(`Pembayaran gagal`)})},className:`
                  w-full
                  h-12
                  rounded-xl
                  bg-green-600
                  hover:bg-green-700
                  text-white
                  font-semibold
                  transition-colors
                `,children:`Bayar Sekarang`}),g?.status_pembayaran===`settlement`&&_?.jenis===`lomba`&&(0,f.jsx)(`button`,{onClick:()=>n(`/participant/submissions/${g.id}`),className:`
                    w-full
                    h-12
                    rounded-xl
                    bg-blue-50
                    text-blue-700
                    font-semibold
                    border border-blue-200
                    hover:bg-blue-100
                    transition-colors
                  `,children:`Upload Karya`}),g?.status_pembayaran===`settlement`&&_?.jenis===`non_lomba`&&(0,f.jsx)(`button`,{onClick:()=>n(`/participant/tickets/${g.id}`),className:`
                    w-full
                    h-12
                    rounded-xl
                    bg-green-50
                    text-green-700
                    font-semibold
                    border border-green-200
                    hover:bg-green-100
                    transition-colors
                  `,children:`Lihat Tiket`})]})]})]})})}function m({status:e}){let t={pending:{className:`bg-amber-100 text-amber-700`,icon:(0,f.jsx)(r,{size:14})},settlement:{className:`bg-green-100 text-green-700`,icon:(0,f.jsx)(n,{size:14})},expire:{className:`bg-red-100 text-red-700`,icon:(0,f.jsx)(r,{size:14})}},i=t[e]||t.pending;return(0,f.jsxs)(`span`,{className:`
        inline-flex items-center gap-1
        rounded-full px-3 py-1
        text-xs font-medium
        ${i.className}
      `,children:[i.icon,e]})}function h({icon:e,label:t,value:n}){return(0,f.jsxs)(`div`,{className:`flex items-start gap-3`,children:[(0,f.jsx)(`div`,{className:`flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-700`,children:e}),(0,f.jsxs)(`div`,{children:[(0,f.jsx)(`p`,{className:`text-xs uppercase tracking-wide text-slate-400`,children:t}),(0,f.jsx)(`p`,{className:`mt-1 font-medium text-slate-800`,children:n||`-`})]})]})}export{p as default};