import{a as e,n as t,t as n}from"./jsx-runtime-DUXOgzKQ.js";import{t as r}from"./arrow-left-BaetBI3u.js";import{t as i}from"./badge-check-ChdUIuTr.js";import{t as a}from"./search-B_KpAZBq.js";import{t as o}from"./user-B14SQHG0.js";import{B as s,J as c,K as l,M as u,U as d,W as f,_ as p,c as m}from"./index-Bic00Hll.js";import{i as h,n as g,r as _,t as v}from"./schemas-Dhzj8Dop.js";var y=e(t(),1),b=v({email:g().email(`Email tidak valid`),password:g().min(8,`Minimal 8 karakter`),password_confirmation:g()}).refine(e=>e.password===e.password_confirmation,{message:`Password tidak sama`,path:[`password_confirmation`]}),x={register:async e=>{let{data:t}=await p.post(`/auth/register/niam`,e);return t}},S=()=>f({mutationFn:x.register}),C=n();function w({member:e}){let t=S(),{register:n,handleSubmit:r,formState:{errors:i}}=h({resolver:_(b)}),a=c(),o=m(e=>e.login);return(0,C.jsxs)(`div`,{className:`
      mt-6

      rounded-[32px]

      border
      border-white/70

      bg-white/75

      p-8

      shadow-[0_30px_80px_rgba(15,23,42,.08)]
      `,children:[(0,C.jsx)(`h3`,{className:`
        text-xl
        font-bold
        mb-6
        `,children:`Lengkapi Akun`}),(0,C.jsxs)(`form`,{onSubmit:r(async n=>{try{let r={niam:e.niam,nama:e.nama,pesantren:e.pesantren||null,pesantren_region:e.regional&&e.regional!==`-`?e.regional:null,email:n.email,password:n.password,password_confirmation:n.password_confirmation},i=await t.mutateAsync(r);o(i.data,i.token),d.success(`Akun berhasil dibuat`),a(`/participant`)}catch(e){if(e.response?.status===429){d.error(`Terlalu banyak percobaan. Tunggu beberapa saat, lalu coba lagi.`,{duration:6e3});return}d.error(e.response?.data?.message||`Gagal membuat akun`)}}),className:`space-y-4`,children:[(0,C.jsx)(`input`,{...n(`email`),type:`email`,placeholder:`Email`,className:`
            w-full
            h-14
            px-4

            rounded-2xl
            border
          `}),(0,C.jsx)(`input`,{...n(`password`),type:`password`,placeholder:`Password`,className:`
            w-full
            h-14
            px-4

            rounded-2xl
            border
          `}),(0,C.jsx)(`input`,{...n(`password_confirmation`),type:`password`,placeholder:`Konfirmasi Password`,className:`
            w-full
            h-14
            px-4

            rounded-2xl
            border
          `}),(0,C.jsx)(`button`,{type:`submit`,className:`
            h-14
            w-full

            rounded-2xl

            bg-gradient-to-r
            from-[#2a7d4b]
            to-[#2a7d4bcc]

            text-white
            font-semibold
          `,children:`Klaim Akun`})]})]})}var T=v({niam:g().min(1,`NIAM wajib diisi`).min(5,`NIAM minimal 5 digit`).regex(/^\d+$/,`NIAM hanya boleh berisi angka`)});function E({onSearch:e,loading:t}){let{register:n,handleSubmit:r,formState:{errors:i}}=h({resolver:_(T)});return(0,C.jsxs)(`div`,{className:`
relative
w-full
max-w-xl


    overflow-hidden

    rounded-[32px]

    p-8
    md:p-10
  `,children:[(0,C.jsx)(`div`,{className:`
      absolute
      -right-24
      -top-24

      h-56
      w-56

      rounded-full

      blur-3xl
    `}),(0,C.jsx)(`div`,{className:`
      absolute
      -left-24
      -bottom-24

      h-56
      w-56

      rounded-full

    `}),(0,C.jsxs)(`div`,{className:`relative z-10`,children:[(0,C.jsx)(`h3`,{className:`
        text-3xl
        font-black
        tracking-tight
      `,children:`Pencarian NIAM`}),(0,C.jsx)(`p`,{className:`
        mt-2
        text-slate-500
      `,children:`Masukkan Nomor Induk Anggota Madrasah untuk melakukan pencarian data.`}),(0,C.jsxs)(`form`,{onSubmit:r(e),className:`mt-8 space-y-5`,children:[(0,C.jsxs)(`div`,{children:[(0,C.jsx)(`label`,{className:`
            mb-2
            block
            text-sm
            font-medium
            text-slate-700
          `,children:`Nomor NIAM`}),(0,C.jsxs)(`div`,{className:`relative`,children:[(0,C.jsx)(a,{size:18,className:`
              absolute
              left-4
              top-1/2
              -translate-y-1/2
              text-slate-400
            `}),(0,C.jsx)(`input`,{...n(`niam`,{onChange:e=>{let t=e.target.value.replace(/\D/g,``);t!==e.target.value&&(e.target.value=t)}}),inputMode:`numeric`,autoComplete:`off`,maxLength:20,placeholder:`Masukkan nomor NIAM`,className:`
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
            `})]}),i.niam&&(0,C.jsx)(`p`,{className:`
              mt-2
              text-sm
              text-red-500
            `,children:i.niam.message})]}),(0,C.jsx)(`button`,{type:`submit`,disabled:t,className:`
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
        `,children:t?(0,C.jsxs)(`span`,{className:`flex items-center justify-center gap-3`,children:[(0,C.jsx)(`div`,{className:`
                h-5
                w-5

                animate-spin

                rounded-full

                border-2
                border-white/30
                border-t-white
              `}),`Mencari...`]}):`Cari Data`})]})]})]})}function D({data:e}){return(0,C.jsxs)(`div`,{className:`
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
  `,children:[(0,C.jsx)(`div`,{className:`
      absolute
      -right-20
      -top-20

      h-40
      w-40

      rounded-full

      bg-green-400/10

      blur-3xl
    `}),(0,C.jsxs)(`div`,{className:`relative z-10`,children:[(0,C.jsxs)(`div`,{className:`flex items-center gap-3`,children:[(0,C.jsx)(`div`,{className:`
          flex
          h-12
          w-12
          items-center
          justify-center

          rounded-2xl

          bg-green-100
          text-green-600
        `,children:(0,C.jsx)(i,{size:24})}),(0,C.jsxs)(`div`,{children:[(0,C.jsx)(`h3`,{className:`
            text-xl
            font-bold
          `,children:`Data Anggota Ditemukan`}),(0,C.jsx)(`p`,{className:`
            text-sm
            text-slate-500
          `,children:`Data berhasil diverifikasi`})]})]}),(0,C.jsxs)(`div`,{className:`
        mt-8
        space-y-4
      `,children:[(0,C.jsxs)(`div`,{className:`
          flex
          items-center
          justify-between

          rounded-2xl

          bg-slate-50

          p-4
        `,children:[(0,C.jsx)(`span`,{className:`text-slate-500`,children:`NIAM`}),(0,C.jsx)(`span`,{className:`font-semibold`,children:e.niam})]}),(0,C.jsxs)(`div`,{className:`
          flex
          items-center
          justify-between

          rounded-2xl

          bg-slate-50

          p-4
        `,children:[(0,C.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,C.jsx)(o,{size:16}),(0,C.jsx)(`span`,{className:`text-slate-500`,children:`Nama`})]}),(0,C.jsx)(`span`,{className:`font-semibold`,children:e.nama})]}),(0,C.jsxs)(`div`,{className:`
          flex
          items-center
          justify-between

          rounded-2xl

          bg-slate-50

          p-4
        `,children:[(0,C.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,C.jsx)(s,{size:16}),(0,C.jsx)(`span`,{className:`text-slate-500`,children:`Pesantren`})]}),(0,C.jsx)(`span`,{className:`font-semibold text-right`,children:e.pesantren})]}),(0,C.jsxs)(`div`,{className:`
          flex
          items-center
          justify-between

          rounded-2xl

          bg-slate-50

          p-4
        `,children:[(0,C.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,C.jsx)(u,{size:16}),(0,C.jsx)(`span`,{className:`text-slate-500`,children:`Regional`})]}),(0,C.jsx)(`span`,{className:`font-semibold`,children:e.regional})]}),(0,C.jsxs)(`div`,{className:`
          flex
          items-center
          justify-between

          rounded-2xl

          bg-slate-50

          p-4
        `,children:[(0,C.jsx)(`span`,{className:`text-slate-500`,children:`Jabatan`}),(0,C.jsx)(`span`,{className:`font-semibold`,children:e.jabatan_media})]})]})]})]})}function O(){return(0,C.jsxs)(`div`,{className:`
      mt-6
      bg-yellow-50
      border
      border-yellow-300
      rounded-2xl
      p-6
      text-center
    `,children:[(0,C.jsx)(`h3`,{className:`font-bold`,children:`NIAM Tidak Ditemukan`}),(0,C.jsx)(`p`,{className:`text-gray-600 mt-2`,children:`Silakan daftar sebagai peserta umum.`}),(0,C.jsx)(l,{to:`/register`,className:`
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
  `,children:`Daftar Umum`})]})}var k={check:async e=>{let{data:t}=await p.get(`/check-niam/${e}`);return t}},A=()=>f({mutationFn:k.check});function j(){let[e,t]=(0,y.useState)(null),[n,i]=(0,y.useState)(!1),a=A();return(0,C.jsx)(`section`,{className:`
      min-h-screen
      flex
      items-center
      justify-center
      bg-gradient-to-br
      from-green-50
      via-white
      to-yellow-50
      px-4
    `,children:(0,C.jsxs)(`div`,{className:`
        bg-white
        rounded-3xl
        shadow-lg
        p-8
        w-full
        max-w-xl
        `,children:[(0,C.jsx)(`h1`,{className:`
          text-3xl
          font-bold
          text-center
          mb-6
          `,children:`Klaim Akun`}),(0,C.jsx)(`div`,{className:`mb-6 mt-5 flex justify-center`,children:(0,C.jsxs)(l,{to:`/`,className:`
      inline-flex
      items-center
      gap-2

      text-sm
      font-medium

      text-slate-500

      transition-colors

      hover:text-green-600
    `,children:[(0,C.jsx)(r,{size:16}),`Kembali ke Beranda`]})}),(0,C.jsx)(E,{onSearch:async e=>{t(null),i(!1);try{t((await a.mutateAsync(e.niam)).data)}catch(e){let t=e.response?.status;if(t===404){i(!0);return}if(t===429){d.error(`Terlalu banyak percobaan. Tunggu beberapa saat, lalu coba lagi.`,{duration:6e3});return}d.error(e.response?.data?.message||`Terjadi kesalahan. Silakan coba lagi.`)}},loading:a.isPending}),e&&(0,C.jsxs)(C.Fragment,{children:[(0,C.jsx)(D,{data:e}),(0,C.jsx)(w,{member:e})]}),n&&(0,C.jsx)(O,{})]})})}export{j as default};