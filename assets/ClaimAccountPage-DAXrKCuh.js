import{a as e,n as t,t as n}from"./jsx-runtime-DUXOgzKQ.js";import{t as r}from"./arrow-left-BaetBI3u.js";import{t as i}from"./badge-check-ChdUIuTr.js";import{t as a}from"./external-link-C6-UF8-X.js";import{t as o}from"./search-B_KpAZBq.js";import{t as s}from"./shield-alert-COJFO5ia.js";import{t as c}from"./user-B14SQHG0.js";import{J as l,P as u,Q as d,W as f,X as p,l as m,q as h,v as g,w as _}from"./index-XB2JqPYO.js";import{i as v,n as y,r as b,t as x}from"./schemas-Dhzj8Dop.js";var S=e(t(),1),C=x({email:y().email(`Email tidak valid`),password:y().min(8,`Minimal 8 karakter`),password_confirmation:y()}).refine(e=>e.password===e.password_confirmation,{message:`Password tidak sama`,path:[`password_confirmation`]}),w={register:async e=>{let{data:t}=await g.post(`/auth/register/niam`,e);return t}},T=()=>l({mutationFn:w.register}),E=n();function D({member:e}){let t=T(),{register:n,handleSubmit:r,formState:{errors:i}}=v({resolver:b(C)}),a=d(),o=m(e=>e.login);return(0,E.jsxs)(`div`,{className:`
      mt-6

      rounded-[32px]

      border
      border-white/70

      bg-white/75

      p-8

      shadow-[0_30px_80px_rgba(15,23,42,.08)]
      `,children:[(0,E.jsx)(`h3`,{className:`
        text-xl
        font-bold
        mb-6
        `,children:`Lengkapi Akun`}),(0,E.jsxs)(`form`,{onSubmit:r(async n=>{try{let r={niam:e.niam,nama:e.nama,pesantren:e.pesantren||null,pesantren_region:e.regional&&e.regional!==`-`?e.regional:null,email:n.email,password:n.password,password_confirmation:n.password_confirmation},i=await t.mutateAsync(r);o(i.data,i.token),h.success(`Akun berhasil dibuat`),a(`/participant`)}catch(e){if(e.response?.status===429){h.error(`Terlalu banyak percobaan. Tunggu beberapa saat, lalu coba lagi.`,{duration:6e3});return}if(e.response?.status===409){let t=e.response?.data?.data;h.error(e.response?.data?.message||`Pesantren ini sudah memiliki akun Admin Pesantren.`,{duration:8e3}),t?.nama_admin&&h.info(`Pemegang akun saat ini: ${t.nama_admin} (${t.whatsapp_masked||`-`})`,{duration:8e3});return}h.error(e.response?.data?.message||`Gagal membuat akun`)}}),className:`space-y-4`,children:[(0,E.jsx)(`input`,{...n(`email`),type:`email`,placeholder:`Email`,className:`
            w-full
            h-14
            px-4

            rounded-2xl
            border
          `}),(0,E.jsx)(`input`,{...n(`password`),type:`password`,placeholder:`Password`,className:`
            w-full
            h-14
            px-4

            rounded-2xl
            border
          `}),(0,E.jsx)(`input`,{...n(`password_confirmation`),type:`password`,placeholder:`Konfirmasi Password`,className:`
            w-full
            h-14
            px-4

            rounded-2xl
            border
          `}),(0,E.jsx)(`button`,{type:`submit`,className:`
            h-14
            w-full

            rounded-2xl

            bg-gradient-to-r
            from-[#2a7d4b]
            to-[#2a7d4bcc]

            text-white
            font-semibold
          `,children:`Klaim Akun`})]})]})}var O=x({niam:y().min(1,`NIAM wajib diisi`).min(5,`NIAM minimal 5 digit`).regex(/^\d+$/,`NIAM hanya boleh berisi angka`)});function k({onSearch:e,loading:t}){let{register:n,handleSubmit:r,formState:{errors:i}}=v({resolver:b(O)});return(0,E.jsxs)(`div`,{className:`
relative
w-full
max-w-xl


    overflow-hidden

    rounded-[32px]

    p-8
    md:p-10
  `,children:[(0,E.jsx)(`div`,{className:`
      absolute
      -right-24
      -top-24

      h-56
      w-56

      rounded-full

      blur-3xl
    `}),(0,E.jsx)(`div`,{className:`
      absolute
      -left-24
      -bottom-24

      h-56
      w-56

      rounded-full

    `}),(0,E.jsxs)(`div`,{className:`relative z-10`,children:[(0,E.jsx)(`h3`,{className:`
        text-3xl
        font-black
        tracking-tight
      `,children:`Pencarian NIAM`}),(0,E.jsxs)(`p`,{className:`
        mt-2
        text-slate-500
      `,children:[`Masukkan `,(0,E.jsx)(`strong`,{children:`Nomor Induk Anggota Media (NIAM)`}),` untuk melakukan pencarian data.`]}),(0,E.jsx)(`p`,{className:`
        mt-1
        text-xs
        text-slate-400
      `,children:`NIAM = Nomor Induk Anggota Media · NIP = Nomor Induk Pesantren`}),(0,E.jsxs)(`form`,{onSubmit:r(e),className:`mt-8 space-y-5`,children:[(0,E.jsxs)(`div`,{children:[(0,E.jsxs)(`label`,{className:`
            mb-2
            block
            text-sm
            font-medium
            text-slate-700
          `,children:[`Nomor NIAM`,(0,E.jsx)(`span`,{className:`block text-xs font-normal text-slate-400`,children:`Nomor Induk Anggota Media`})]}),(0,E.jsxs)(`div`,{className:`relative`,children:[(0,E.jsx)(o,{size:18,className:`
              absolute
              left-4
              top-1/2
              -translate-y-1/2
              text-slate-400
            `}),(0,E.jsx)(`input`,{...n(`niam`,{onChange:e=>{let t=e.target.value.replace(/\D/g,``);t!==e.target.value&&(e.target.value=t)}}),inputMode:`numeric`,autoComplete:`off`,maxLength:20,placeholder:`Masukkan nomor NIAM`,className:`
              h-14
              w-full

              rounded-2xl

              border
              border-slate-200

              bg-white/90

              pl-12
              pr-4

              shadow-sm

              transition-all
              duration-300

              focus:border-green-500
              focus:ring-4
              focus:ring-green-500/10
            `})]}),i.niam&&(0,E.jsx)(`p`,{className:`
              mt-2
              text-sm
              text-red-500
            `,children:i.niam.message})]}),(0,E.jsx)(`button`,{type:`submit`,disabled:t,className:`
          h-14
          w-full

          rounded-2xl

          bg-gradient-to-r
          from-[#2a7d4b]
          to-[#2a7d4bcc]

          text-white
          font-semibold

          shadow-[0_15px_35px_rgba(42,125,75,.25)]

          transition-all
          duration-300

          hover:-translate-y-0.5
          hover:shadow-[0_20px_45px_rgba(42,125,75,.35)]

          disabled:opacity-60
          disabled:cursor-not-allowed
        `,children:t?(0,E.jsxs)(`span`,{className:`flex items-center justify-center gap-3`,children:[(0,E.jsx)(`div`,{className:`
                h-5
                w-5

                animate-spin

                rounded-full

                border-2
                border-white/30
                border-t-white
              `}),`Mencari...`]}):`Cari Data`})]})]})]})}function A({data:e}){return(0,E.jsxs)(`div`,{className:`
relative
mt-6


    overflow-hidden

    rounded-[32px]

    border
    border-white/70

    bg-white/75

    p-8

    shadow-[0_30px_80px_rgba(15,23,42,.08)]

    backdrop-blur-3xl
  `,children:[(0,E.jsx)(`div`,{className:`
      absolute
      -right-20
      -top-20

      h-40
      w-40

      rounded-full

      bg-green-400/10

      blur-3xl
    `}),(0,E.jsxs)(`div`,{className:`relative z-10`,children:[(0,E.jsxs)(`div`,{className:`flex items-center gap-3`,children:[(0,E.jsx)(`div`,{className:`
          flex
          h-12
          w-12
          items-center
          justify-center

          rounded-2xl

          bg-green-100
          text-green-600
        `,children:(0,E.jsx)(i,{size:24})}),(0,E.jsxs)(`div`,{children:[(0,E.jsx)(`h3`,{className:`
            text-xl
            font-bold
          `,children:`Data Anggota Ditemukan`}),(0,E.jsx)(`p`,{className:`
            text-sm
            text-slate-500
          `,children:`Data berhasil diverifikasi`})]})]}),(0,E.jsxs)(`div`,{className:`
        mt-8
        space-y-4
      `,children:[(0,E.jsxs)(`div`,{className:`
          flex
          items-center
          justify-between

          rounded-2xl

          bg-slate-50

          p-4
        `,children:[(0,E.jsx)(`span`,{className:`text-slate-500`,children:`NIAM`}),(0,E.jsx)(`span`,{className:`font-semibold`,children:e.niam})]}),(0,E.jsxs)(`div`,{className:`
          flex
          items-center
          justify-between

          rounded-2xl

          bg-slate-50

          p-4
        `,children:[(0,E.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,E.jsx)(c,{size:16}),(0,E.jsx)(`span`,{className:`text-slate-500`,children:`Nama`})]}),(0,E.jsx)(`span`,{className:`font-semibold`,children:e.nama})]}),(0,E.jsxs)(`div`,{className:`
          flex
          items-center
          justify-between

          rounded-2xl

          bg-slate-50

          p-4
        `,children:[(0,E.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,E.jsx)(f,{size:16}),(0,E.jsx)(`span`,{className:`text-slate-500`,children:`Pesantren`})]}),(0,E.jsx)(`span`,{className:`font-semibold text-right`,children:e.pesantren})]}),(0,E.jsxs)(`div`,{className:`
          flex
          items-center
          justify-between

          rounded-2xl

          bg-slate-50

          p-4
        `,children:[(0,E.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,E.jsx)(u,{size:16}),(0,E.jsx)(`span`,{className:`text-slate-500`,children:`Regional`})]}),(0,E.jsx)(`span`,{className:`font-semibold`,children:e.regional})]}),(0,E.jsxs)(`div`,{className:`
          flex
          items-center
          justify-between

          rounded-2xl

          bg-slate-50

          p-4
        `,children:[(0,E.jsx)(`span`,{className:`text-slate-500`,children:`Jabatan`}),(0,E.jsx)(`span`,{className:`font-semibold`,children:e.jabatan_media})]})]})]})]})}function j(){return(0,E.jsxs)(`div`,{className:`
      mt-6
      bg-yellow-50
      border
      border-yellow-300
      rounded-2xl
      p-6
      text-center
    `,children:[(0,E.jsx)(`h3`,{className:`font-bold`,children:`NIAM Tidak Ditemukan`}),(0,E.jsx)(`p`,{className:`text-gray-600 mt-2`,children:`Silakan daftar sebagai peserta umum.`}),(0,E.jsx)(p,{to:`/register`,className:`
    mt-6

    inline-flex
    w-full
    items-center
    justify-center

    rounded-2xl

    bg-gradient-to-r
    from-[#e4b93a]
    to-[#c88f1e]

    px-4
    py-3

    font-semibold
    text-white

    shadow-[0_15px_35px_rgba(228,185,58,.25)]

    transition-all
    duration-300

    hover:-translate-y-0.5
    hover:shadow-[0_20px_45px_rgba(228,185,58,.35)]
  `,children:`Daftar Umum`})]})}var M={check:async e=>{let{data:t}=await g.get(`/check-niam/${e}`);return t}},N=()=>l({mutationFn:M.check});function P(){let[e,t]=(0,S.useState)(null),[n,i]=(0,S.useState)(!1),[o,c]=(0,S.useState)(!1),l=N();return(0,E.jsx)(`section`,{className:`
      min-h-screen
      flex
      items-center
      justify-center
      bg-gradient-to-br
      from-green-50
      via-white
      to-yellow-50
      px-4
    `,children:(0,E.jsxs)(`div`,{className:`
        bg-white
        rounded-3xl
        shadow-lg
        p-8
        w-full
        max-w-xl
        `,children:[(0,E.jsx)(`h1`,{className:`
          text-3xl
          font-bold
          text-center
          mb-6
          `,children:`Klaim Akun`}),(0,E.jsxs)(`p`,{className:`mx-auto -mt-2 mb-4 max-w-md text-center text-sm text-slate-500`,children:[`Halaman ini `,(0,E.jsx)(`strong`,{children:`khusus Admin Pesantren`}),` (pengurus pesantren). Anggota tidak perlu klaim akun — akunnya dibuatkan otomatis oleh Admin Pesantren.`]}),(0,E.jsx)(`div`,{className:`mb-6 mt-5 flex justify-center`,children:(0,E.jsxs)(p,{to:`/`,className:`
      inline-flex
      items-center
      gap-2

      text-sm
      font-medium

      text-slate-500

      transition-colors

      hover:text-green-600
    `,children:[(0,E.jsx)(r,{size:16}),`Kembali ke Beranda`]})}),(0,E.jsx)(k,{onSearch:async e=>{t(null),i(!1),c(!1);try{let n=await l.mutateAsync(e.niam);if(!n?.data?.is_admin_lembaga){c(!0);return}t(n.data)}catch(e){let t=e.response?.status;if(t===404){i(!0);return}if(t===429){h.error(`Terlalu banyak percobaan. Tunggu beberapa saat, lalu coba lagi.`,{duration:6e3});return}h.error(e.response?.data?.message||`Terjadi kesalahan. Silakan coba lagi.`)}},loading:l.isPending}),(0,E.jsxs)(`div`,{className:`mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900`,children:[(0,E.jsx)(`p`,{className:`font-semibold`,children:`Belum punya NIAM atau NIP?`}),(0,E.jsxs)(`p`,{className:`mt-1 leading-relaxed text-emerald-800`,children:[`Data pesantren (NIP) dan anggota media (NIAM) bersumber dari`,` `,(0,E.jsx)(`strong`,{children:`MPJApps`}),`. Urus/ajukan datanya di MPJApps lebih dulu, setelah itu baru klaim akun di sini.`]}),(0,E.jsxs)(`a`,{href:`https://mpj.demotesting.fun`,target:`_blank`,rel:`noreferrer`,className:`mt-3 inline-flex items-center gap-2 rounded-xl border border-emerald-300 bg-white px-4 py-2 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100`,children:[(0,E.jsx)(a,{size:14}),`Buka MPJApps`]})]}),e&&(0,E.jsxs)(E.Fragment,{children:[(0,E.jsx)(A,{data:e}),(0,E.jsx)(D,{member:e})]}),n&&(0,E.jsx)(j,{}),o&&(0,E.jsxs)(`div`,{className:`mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-center`,children:[(0,E.jsx)(s,{size:28,className:`mx-auto text-amber-600`}),(0,E.jsx)(`p`,{className:`mt-3 font-semibold text-amber-900`,children:`Klaim akun khusus Admin Pesantren`}),(0,E.jsxs)(`p`,{className:`mx-auto mt-1 max-w-md text-sm leading-relaxed text-amber-800`,children:[`NIAM ini terdaftar sebagai `,(0,E.jsx)(`strong`,{children:`anggota biasa`}),`. Anggota tidak perlu klaim akun — akun anggota dibuatkan otomatis oleh Admin Pesantren. Silakan hubungi pengurus pesantren Anda.`]}),(0,E.jsxs)(p,{to:`/login`,className:`mt-4 inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-white px-5 py-2.5 text-sm font-semibold text-amber-800 transition hover:bg-amber-100`,children:[(0,E.jsx)(_,{size:16}),`Saya Admin Pesantren — Masuk`]})]})]})})}export{P as default};