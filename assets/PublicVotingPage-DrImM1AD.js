import{a as e,n as t,t as n}from"./jsx-runtime-DUXOgzKQ.js";import{t as r}from"./arrow-left-CpVpf1Si.js";import{C as i,_ as a,d as o,n as s,p as c,x as l}from"./index-Dhi0_ynM.js";var u=e(t(),1),d=async e=>(await s.get(`/voting/${e}`)).data,f=async(e,t)=>(await s.post(`/public/voting/${e}/vote`,t)).data,p=async()=>(await s.get(`/auth/google`)).data;function m(e){let[t,n]=(0,u.useState)(null),[r,i]=(0,u.useState)(!0),[a,o]=(0,u.useState)(null),s=async()=>{try{i(!0),n((await d(e)).data)}catch(e){o(e?.response?.data?.message||`Gagal load voting`)}finally{i(!1)}};return(0,u.useEffect)(()=>{e&&s()},[e]),{data:t,loading:r,error:a,refetch:s}}function h(e){let[t,n]=(0,u.useState)(!1),[r,i]=(0,u.useState)(null);return{vote:async t=>{try{return n(!0),i(null),await f(e,{submission_id:t,fingerprint:navigator.userAgent})}catch(e){throw i(e?.response?.data?.message||`Vote gagal`),e}finally{n(!1)}},loading:t,error:r}}function g(){let[e,t]=(0,u.useState)(!1),[n,r]=(0,u.useState)(!!localStorage.getItem(`token`));return{login:async()=>{localStorage.setItem(`oauth_redirect`,window.location.pathname);let e=await p();window.location.href=e.url},logout:()=>{localStorage.setItem(`oauth_redirect`,window.location.pathname),localStorage.removeItem(`token`),localStorage.removeItem(`voting_user`),r(!1)},loading:e,isLoggedIn:n,setLoggedIn:r}}var _=n();function v(){let{slug:e}=i(),{data:t,loading:n,error:s,refetch:d}=m(e),{vote:f,loading:p}=h(e),{login:v,logout:y,loading:b,isLoggedIn:x}=g(),[S,C]=(0,u.useState)(1),[w,T]=(0,u.useState)(null),E=async()=>{try{await v(),a.success(`Login berhasil`)}catch(e){a.error(e?.response?.data?.message||`Gagal login`)}},D=()=>{y(),T(null),C(1),a.success(`Logout berhasil`)},O=async e=>{try{await f(e),T(e),a.success(`Vote berhasil diberikan`),d()}catch(e){a.error(e?.response?.data?.message||`Gagal memberikan vote`)}};if(n)return(0,_.jsx)(`div`,{className:`flex h-96 items-center justify-center`,children:(0,_.jsxs)(`div`,{className:`text-center space-y-3`,children:[(0,_.jsx)(`div`,{className:`animate-spin h-9 w-9 border-2 border-slate-200 border-t-emerald-500 rounded-full mx-auto`}),(0,_.jsx)(`p`,{className:`text-slate-500 text-sm`,children:`Loading votings...`})]})});if(s)return(0,_.jsx)(`div`,{className:`text-center text-red-500 py-10`,children:s});let{event_name:k,submissions:A=[],voting_status:j}=t||{},M=(S-1)*8,N=M+8,P=A.slice(M,N),F=Math.max(1,Math.ceil(A.length/8));return(0,_.jsx)(`section`,{className:`
      min-h-screen
      bg-gradient-to-br
      from-green-50
      via-white
      to-yellow-50
      py-12
      px-4
    `,children:(0,_.jsxs)(`div`,{className:`max-w-6xl mx-auto`,children:[(0,_.jsxs)(`div`,{className:`card p-10 md:p-14 mb-8 text-center`,children:[(0,_.jsx)(`div`,{className:`mt-1`,children:(0,_.jsxs)(`span`,{className:`inline-flex items-center gap-2 px-5 py-2 rounded-full text-sm font-semibold border ${j===`open`?`bg-green-50 text-green-700 border-green-200`:`bg-red-50 text-red-600 border-red-200`}`,children:[(0,_.jsxs)(`span`,{className:`relative flex h-3 w-3`,children:[(0,_.jsx)(`span`,{className:`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${j===`open`?`bg-green-400`:`bg-red-400`}`}),(0,_.jsx)(`span`,{className:`relative inline-flex rounded-full h-3 w-3 ${j===`open`?`bg-green-500`:`bg-red-500`}`})]}),j===`open`?`Voting Aktif`:`Voting Ditutup`]})}),(0,_.jsx)(`h1`,{className:`mb-4`,children:k}),(0,_.jsx)(`p`,{children:`Pilih karya favoritmu dan dukung peserta terbaik.`}),(0,_.jsx)(`div`,{className:`mt-4 flex justify-center`,children:(0,_.jsxs)(l,{to:`/v`,className:`
        inline-flex
        items-center
        gap-2
        text-sm
        font-medium
        text-slate-500
        transition-colors
        hover:text-green-600
      `,children:[(0,_.jsx)(r,{size:16}),`Kembali ke Daftar Event`]})})]}),(0,_.jsx)(`div`,{className:`card p-8 mb-8 text-center`,children:x?(0,_.jsxs)(_.Fragment,{children:[(0,_.jsx)(`div`,{className:`flex justify-center mb-4`,children:(0,_.jsx)(`div`,{className:`
                    h-20
                    w-20
                    rounded-full
                    bg-green-100
                    flex
                    items-center
                    justify-center
                  `,children:(0,_.jsx)(c,{size:40,className:`text-green-600`})})}),(0,_.jsx)(`h3`,{className:`text-2xl font-bold mb-2`,children:`Anda Sudah Login`}),(0,_.jsx)(`p`,{className:`text-slate-500 mb-6`,children:`Akun Google berhasil terverifikasi. Sekarang Anda dapat memberikan vote pada karya favorit Anda.`}),(0,_.jsx)(`div`,{children:(0,_.jsx)(`button`,{onClick:D,className:`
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
  `,children:`Logout akun Google`})})]}):(0,_.jsxs)(_.Fragment,{children:[(0,_.jsx)(`div`,{className:`flex justify-center mb-4`,children:(0,_.jsx)(`div`,{className:`
                    h-20
                    w-20
                    rounded-full
                    bg-green-100
                    flex
                    items-center
                    justify-center
                  `,children:(0,_.jsx)(c,{size:40,className:`text-green-600`})})}),(0,_.jsx)(`h3`,{className:`text-2xl font-bold mb-2`,children:`Login Voting`}),(0,_.jsx)(`p`,{className:`mb-6 text-slate-500`,children:`Login menggunakan akun Google untuk memberikan suara.`}),(0,_.jsx)(`button`,{onClick:E,disabled:b,className:`mt-3 btn-primary`,children:b?`Loading...`:`Login dengan Google`})]})}),j!==`open`&&(0,_.jsx)(`div`,{className:`mb-8 text-center bg-red-50 text-red-600 p-5 rounded-3xl border border-red-200`,children:`Voting belum aktif atau sudah ditutup`}),A.length===0?(0,_.jsxs)(`div`,{className:`card p-12 text-center`,children:[(0,_.jsx)(o,{size:52,className:`mx-auto text-slate-300 mb-4`}),(0,_.jsx)(`h3`,{className:`text-2xl font-bold mb-2`,children:`Belum Ada Karya`}),(0,_.jsx)(`p`,{children:`Peserta belum mengirimkan karya untuk event ini.`})]}):(0,_.jsxs)(_.Fragment,{children:[(0,_.jsx)(`div`,{className:`grid md:grid-cols-2 gap-6`,children:P.map(e=>{let t=e.file_url?`https://api-mpj-fest.ingintau.my.id${e.file_url}`:null;return(0,_.jsxs)(`div`,{className:`
                    card
                    p-6
                    relative
                    overflow-hidden
                    group
                  `,children:[(0,_.jsx)(`div`,{className:`absolute top-5 right-5 z-10`,children:(0,_.jsxs)(`div`,{className:`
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
                      `,children:[(0,_.jsx)(`span`,{className:`text-lg font-black leading-none`,children:e.votes_count}),(0,_.jsx)(`span`,{className:`text-[10px] uppercase`,children:`Vote`})]})}),(0,_.jsx)(`div`,{className:`w-full h-56 rounded-2xl mb-5 overflow-hidden bg-gray-100 flex items-center justify-center`,children:t?(0,_.jsx)(`img`,{src:t,alt:`Cover karya`,className:`
                          w-full
                          h-full
                          object-cover
                          transition-transform
                          duration-500
                          group-hover:scale-105
                        `}):(0,_.jsxs)(`div`,{className:`text-gray-400 text-center`,children:[(0,_.jsx)(o,{size:40,className:`mx-auto text-slate-400`}),(0,_.jsx)(`p`,{children:`Tidak ada cover`})]})}),(0,_.jsxs)(`div`,{className:`flex items-center gap-4 mb-5`,children:[(0,_.jsx)(`div`,{className:`
                        flex
                        h-12
                        w-12
                        items-center
                        justify-center
                        rounded-full
                        bg-green-100
                        font-bold
                        text-green-700
                      `,children:e.registration?.user?.nama?.charAt(0)?.toUpperCase()||`?`}),(0,_.jsxs)(`div`,{children:[(0,_.jsx)(`h3`,{className:`font-bold text-lg`,children:e.registration?.user?.nama}),(0,_.jsx)(`p`,{className:`text-sm text-slate-500`,children:e.registration?.user?.pesantren||`-`})]})]}),(0,_.jsx)(`button`,{onClick:()=>O(e.id),disabled:!x||p||j!==`open`||w===e.id,className:`w-full mt-3 py-3 rounded-2xl font-semibold transition ${w===e.id?`bg-green-500 text-white`:`btn-primary`}`,children:w===e.id?`Sudah Vote`:`Vote Sekarang`})]},e.id)})}),F>1&&(0,_.jsxs)(`div`,{className:`flex justify-center items-center gap-3 mt-12 flex-wrap`,children:[(0,_.jsx)(`button`,{onClick:()=>C(e=>Math.max(1,e-1)),disabled:S===1,className:`
                  glass
                  px-4
                  py-2
                  rounded-xl
                  disabled:opacity-50
                `,children:`← Prev`}),Array.from({length:F},(e,t)=>(0,_.jsx)(`button`,{onClick:()=>C(t+1),className:`
                      w-11
                      h-11
                      rounded-xl
                      font-semibold
                      transition
                      ${S===t+1?`bg-green-500 text-white shadow-lg`:`glass`}
                    `,children:t+1},t+1)),(0,_.jsx)(`button`,{onClick:()=>C(e=>Math.min(F,e+1)),disabled:S===F,className:`
                  glass
                  px-4
                  py-2
                  rounded-xl
                  disabled:opacity-50
                `,children:`Next →`})]})]})]})})}export{v as default};