import{a as e,n as t,t as n}from"./jsx-runtime-DUXOgzKQ.js";import{t as r}from"./arrow-left-DhKy__YO.js";import{t as i}from"./lock-Poxyzho1.js";import{C as a,_ as o,d as s,g as c,n as l,p as u,x as d}from"./index-L8t9ouql.js";import{t as f}from"./EmptyState-BLTjg1MG.js";var p=c(`triangle-alert`,[[`path`,{d:`m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3`,key:`wmoenq`}],[`path`,{d:`M12 9v4`,key:`juzpu7`}],[`path`,{d:`M12 17h.01`,key:`p32p05`}]]),m=e(t(),1),h=async e=>(await l.get(`/voting/${e}`)).data,g=async(e,t)=>(await l.post(`/public/voting/${e}/vote`,t)).data,_=async()=>(await l.get(`/auth/google`)).data;function v(e){let[t,n]=(0,m.useState)(null),[r,i]=(0,m.useState)(!0),[a,o]=(0,m.useState)(null),s=async()=>{try{i(!0),n((await h(e)).data)}catch(e){o(e?.response?.data?.message||`Gagal load voting`)}finally{i(!1)}};return(0,m.useEffect)(()=>{e&&s()},[e]),{data:t,loading:r,error:a,refetch:s}}function y(e){let[t,n]=(0,m.useState)(!1),[r,i]=(0,m.useState)(null);return{vote:async t=>{try{return n(!0),i(null),await g(e,{submission_id:t,fingerprint:navigator.userAgent})}catch(e){throw i(e?.response?.data?.message||`Vote gagal`),e}finally{n(!1)}},loading:t,error:r}}function b(){let[e,t]=(0,m.useState)(!1),[n,r]=(0,m.useState)(!!localStorage.getItem(`token`));return{login:async()=>{localStorage.setItem(`oauth_redirect`,window.location.pathname);let e=await _();window.location.href=e.url},logout:()=>{localStorage.setItem(`oauth_redirect`,window.location.pathname),localStorage.removeItem(`token`),localStorage.removeItem(`voting_user`),r(!1)},loading:e,isLoggedIn:n,setLoggedIn:r}}var x=n();function S(){let{slug:e}=a(),{data:t,loading:n,error:c,refetch:l}=v(e),{vote:h,loading:g}=y(e),{login:_,logout:S,loading:C,isLoggedIn:w}=b(),[T,E]=(0,m.useState)(1),[D,O]=(0,m.useState)(null),k=async()=>{try{await _(),o.success(`Login berhasil`)}catch(e){o.error(e?.response?.data?.message||`Gagal login`)}},A=()=>{S(),O(null),E(1),o.success(`Logout berhasil`)},j=async e=>{try{await h(e),O(e),o.success(`Vote berhasil diberikan`),l()}catch(e){o.error(e?.response?.data?.message||`Gagal memberikan vote`)}};if(n)return(0,x.jsx)(`div`,{className:`flex h-96 items-center justify-center`,children:(0,x.jsxs)(`div`,{className:`text-center space-y-3`,children:[(0,x.jsx)(`div`,{className:`animate-spin h-9 w-9 border-2 border-slate-200 border-t-emerald-500 rounded-full mx-auto`}),(0,x.jsx)(`p`,{className:`text-slate-500 text-sm`,children:`Loading votings...`})]})});if(c)return(0,x.jsx)(f,{icon:p,title:`Terjadi Kesalahan`,description:c,backTo:`/v`,backLabel:`Kembali ke Daftar Event`});let{event_name:M,submissions:N=[],voting_status:P}=t||{},F=(T-1)*8,I=F+8,L=N.slice(F,I),R=Math.max(1,Math.ceil(N.length/8));return(0,x.jsx)(`section`,{className:`
      min-h-screen
      bg-gradient-to-br
      from-green-50
      via-white
      to-yellow-50
      py-12
      px-4
    `,children:(0,x.jsxs)(`div`,{className:`max-w-6xl mx-auto`,children:[(0,x.jsxs)(`div`,{className:`card relative mb-8 overflow-hidden p-10 text-center md:p-14`,children:[(0,x.jsx)(`div`,{className:`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-green-500 via-emerald-400 to-yellow-400`}),(0,x.jsx)(`div`,{className:`mt-1`,children:(0,x.jsxs)(`span`,{className:`inline-flex items-center gap-2 px-5 py-2 rounded-full text-sm font-semibold border ${P===`open`?`bg-green-50 text-green-700 border-green-200`:`bg-red-50 text-red-600 border-red-200`}`,children:[(0,x.jsxs)(`span`,{className:`relative flex h-3 w-3`,children:[(0,x.jsx)(`span`,{className:`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${P===`open`?`bg-green-400`:`bg-red-400`}`}),(0,x.jsx)(`span`,{className:`relative inline-flex rounded-full h-3 w-3 ${P===`open`?`bg-green-500`:`bg-red-500`}`})]}),P===`open`?`Voting Aktif`:`Voting Ditutup`]})}),(0,x.jsx)(`h1`,{className:`mb-3 text-4xl font-black text-slate-900 md:text-5xl`,children:M}),(0,x.jsx)(`p`,{className:`mx-auto max-w-xl text-slate-500`,children:`Pilih karya favoritmu dan dukung peserta terbaik.`}),(0,x.jsx)(`div`,{className:`mt-4 flex justify-center`,children:(0,x.jsxs)(d,{to:`/v`,className:`
        inline-flex
        items-center
        gap-2
        text-sm
        font-medium
        text-slate-500
        transition-colors
        hover:text-green-600
      `,children:[(0,x.jsx)(r,{size:16}),`Kembali ke Daftar Event`]})})]}),(0,x.jsx)(`div`,{className:`card p-8 mb-8 text-center`,children:w?(0,x.jsxs)(x.Fragment,{children:[(0,x.jsx)(`div`,{className:`flex justify-center mb-4`,children:(0,x.jsx)(`div`,{className:`
                    h-20
                    w-20
                    rounded-full
                    bg-green-100
                    flex
                    items-center
                    justify-center
                  `,children:(0,x.jsx)(u,{size:40,className:`text-green-600`})})}),(0,x.jsx)(`h3`,{className:`text-2xl font-bold mb-2`,children:`Anda Sudah Login`}),(0,x.jsx)(`p`,{className:`text-slate-500 mb-6`,children:`Akun Google berhasil terverifikasi. Sekarang Anda dapat memberikan vote pada karya favorit Anda.`}),(0,x.jsx)(`div`,{children:(0,x.jsx)(`button`,{onClick:A,className:`
    px-6
    py-3
    mt-3
    rounded-2xl
    bg-gradient-to-r
    from-rose-400
    via-red-400
    to-pink-400
    text-white
    font-semibold
    shadow-md
    hover:from-rose-500
    hover:via-red-500
    hover:to-pink-500
    transition-all
    duration-300
  `,children:`Logout akun Google`})})]}):(0,x.jsxs)(x.Fragment,{children:[(0,x.jsx)(`div`,{className:`flex justify-center mb-4`,children:(0,x.jsx)(`div`,{className:`
                    h-20
                    w-20
                    rounded-full
                    bg-green-100
                    flex
                    items-center
                    justify-center
                  `,children:(0,x.jsx)(u,{size:40,className:`text-green-600`})})}),(0,x.jsx)(`h3`,{className:`text-2xl font-bold mb-2`,children:`Login Voting`}),(0,x.jsx)(`p`,{className:`mb-6 text-slate-500`,children:`Login menggunakan akun Google untuk memberikan suara.`}),(0,x.jsx)(`button`,{onClick:k,disabled:C,className:`mt-3 btn-primary`,children:C?`Loading...`:`Login dengan Google`})]})}),P!==`open`&&(0,x.jsxs)(`div`,{className:`mx-auto mb-8 flex max-w-xl items-center justify-center gap-3 rounded-2xl border border-red-200 bg-red-50/80 px-6 py-4 text-center text-sm font-semibold text-red-600`,children:[(0,x.jsx)(i,{size:16,className:`shrink-0`}),`Voting belum aktif atau sudah ditutup`]}),N.length===0?(0,x.jsxs)(`div`,{className:`card relative mx-auto max-w-lg overflow-hidden p-12 text-center`,children:[(0,x.jsx)(`div`,{className:`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-yellow-400 via-amber-300 to-orange-400`}),(0,x.jsx)(`div`,{className:`mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-amber-100 via-yellow-50 to-orange-50 ring-1 ring-amber-100`,children:(0,x.jsx)(s,{size:34,className:`text-amber-500`})}),(0,x.jsx)(`h3`,{className:`mt-6 text-2xl font-black text-slate-900`,children:`Belum Ada Karya`}),(0,x.jsx)(`p`,{className:`mx-auto mt-3 max-w-sm leading-relaxed text-slate-500`,children:`Peserta belum mengirimkan karya untuk event ini. Yuk kembali lagi nanti — atau jelajahi event voting lainnya.`}),(0,x.jsxs)(d,{to:`/v`,className:`mt-7 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-green-600 to-lime-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-green-500/25 transition hover:scale-[1.02]`,children:[(0,x.jsx)(r,{size:16}),`Lihat Event Lain`]})]}):(0,x.jsxs)(x.Fragment,{children:[(0,x.jsx)(`div`,{className:`grid md:grid-cols-2 gap-6`,children:L.map(e=>{let t=e.file_url?`https://api-mpj-fest.ingintau.my.id${e.file_url}`:null;return(0,x.jsxs)(`div`,{className:`
                    card
                    p-6
                    relative
                    overflow-hidden
                    group
                  `,children:[(0,x.jsx)(`div`,{className:`absolute top-5 right-5 z-10`,children:(0,x.jsxs)(`div`,{className:`
                        h-16
                        w-16
                        rounded-full
                        bg-gradient-to-br
                        from-green-500
                        to-green-700
                        text-white
                        flex
                        flex-col
                        items-center
                        justify-center
                        shadow-xl
                      `,children:[(0,x.jsx)(`span`,{className:`text-lg font-black leading-none`,children:e.votes_count}),(0,x.jsx)(`span`,{className:`text-[10px] uppercase`,children:`Vote`})]})}),(0,x.jsx)(`div`,{className:`w-full h-56 rounded-2xl mb-5 overflow-hidden bg-gray-100 flex items-center justify-center`,children:t?(0,x.jsx)(`img`,{src:t,alt:`Cover karya`,className:`
                          w-full
                          h-full
                          object-cover
                          transition-transform
                          duration-500
                          group-hover:scale-105
                        `}):(0,x.jsxs)(`div`,{className:`text-gray-400 text-center`,children:[(0,x.jsx)(s,{size:40,className:`mx-auto text-slate-400`}),(0,x.jsx)(`p`,{children:`Tidak ada cover`})]})}),(0,x.jsxs)(`div`,{className:`flex items-center gap-4 mb-5`,children:[(0,x.jsx)(`div`,{className:`
                        flex
                        h-12
                        w-12
                        items-center
                        justify-center
                        rounded-full
                        bg-green-100
                        font-bold
                        text-green-700
                      `,children:e.registration?.user?.nama?.charAt(0)?.toUpperCase()||`?`}),(0,x.jsxs)(`div`,{children:[(0,x.jsx)(`h3`,{className:`font-bold text-lg`,children:e.registration?.user?.nama}),(0,x.jsx)(`p`,{className:`text-sm text-slate-500`,children:e.registration?.user?.pesantren||`-`})]})]}),(0,x.jsx)(`button`,{onClick:()=>j(e.id),disabled:!w||g||P!==`open`||D===e.id,className:`w-full mt-3 py-3 rounded-2xl font-semibold transition ${D===e.id?`bg-green-500 text-white`:`btn-primary`}`,children:D===e.id?`Sudah Vote`:`Vote Sekarang`})]},e.id)})}),R>1&&(0,x.jsxs)(`div`,{className:`flex justify-center items-center gap-3 mt-12 flex-wrap`,children:[(0,x.jsx)(`button`,{onClick:()=>E(e=>Math.max(1,e-1)),disabled:T===1,className:`
                  glass
                  px-4
                  py-2
                  rounded-xl
                  disabled:opacity-50
                `,children:`← Prev`}),Array.from({length:R},(e,t)=>(0,x.jsx)(`button`,{onClick:()=>E(t+1),className:`
                      w-11
                      h-11
                      rounded-xl
                      font-semibold
                      transition
                      ${T===t+1?`bg-green-500 text-white shadow-lg`:`glass`}
                    `,children:t+1},t+1)),(0,x.jsx)(`button`,{onClick:()=>E(e=>Math.min(R,e+1)),disabled:T===R,className:`
                  glass
                  px-4
                  py-2
                  rounded-xl
                  disabled:opacity-50
                `,children:`Next →`})]})]})]})})}export{S as default};