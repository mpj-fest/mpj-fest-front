import{a as e,n as t,t as n}from"./jsx-runtime-DUXOgzKQ.js";import{t as r}from"./createLucideIcon-CVL6fCyA.js";import{t as i}from"./arrow-left-BaetBI3u.js";import{t as a}from"./search-B_KpAZBq.js";import{t as o}from"./user-B14SQHG0.js";import{A as s,D as c,M as l,O as u,n as d,u as f,x as p}from"./index-Bky4zLTi.js";import{i as m,n as h,r as g,t as _}from"./schemas-Dhzj8Dop.js";var v=r(`badge-check`,[[`path`,{d:`M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z`,key:`3c2336`}],[`path`,{d:`m9 12 2 2 4-4`,key:`dzmm74`}]]),y=r(`building-2`,[[`path`,{d:`M10 12h4`,key:`a56b0p`}],[`path`,{d:`M10 8h4`,key:`1sr2af`}],[`path`,{d:`M14 21v-3a2 2 0 0 0-4 0v3`,key:`1rgiei`}],[`path`,{d:`M6 10H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2`,key:`secmi2`}],[`path`,{d:`M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16`,key:`16ra0t`}]]),b=e(t(),1),x=_({email:h().email(`Email tidak valid`),password:h().min(8,`Minimal 8 karakter`),password_confirmation:h()}).refine(e=>e.password===e.password_confirmation,{message:`Password tidak sama`,path:[`password_confirmation`]}),S={register:async e=>{let{data:t}=await f.post(`/auth/register/niam`,e);return t}},C=()=>u({mutationFn:S.register}),w=n();function T({member:e}){let t=C(),{register:n,handleSubmit:r,formState:{errors:i}}=m({resolver:g(x)}),a=l(),o=d(e=>e.login);return(0,w.jsxs)(`div`,{className:`
      mt-6

      rounded-[32px]

      border
      border-white/70

      bg-white/75

      p-8

      shadow-[0_30px_80px_rgba(15,23,42,.08)]
      `,children:[(0,w.jsx)(`h3`,{className:`
        text-xl
        font-bold
        mb-6
        `,children:`Lengkapi Akun`}),(0,w.jsxs)(`form`,{onSubmit:r(async n=>{try{let r={niam:e.niam,nama:e.nama,email:n.email,password:n.password,password_confirmation:n.password_confirmation},i=await t.mutateAsync(r);o(i.data,i.token),c.success(`Akun berhasil dibuat`),a(`/participant`)}catch(e){c.error(e.response?.data?.message||`Gagal membuat akun`)}}),className:`space-y-4`,children:[(0,w.jsx)(`input`,{...n(`email`),type:`email`,placeholder:`Email`,className:`
            w-full
            h-14
            px-4

            rounded-2xl
            border
          `}),(0,w.jsx)(`input`,{...n(`password`),type:`password`,placeholder:`Password`,className:`
            w-full
            h-14
            px-4

            rounded-2xl
            border
          `}),(0,w.jsx)(`input`,{...n(`password_confirmation`),type:`password`,placeholder:`Konfirmasi Password`,className:`
            w-full
            h-14
            px-4

            rounded-2xl
            border
          `}),(0,w.jsx)(`button`,{type:`submit`,className:`
            h-14
            w-full

            rounded-2xl

            bg-gradient-to-r
            from-green-500
            to-green-600

            text-white
            font-semibold
          `,children:`Klaim Akun`})]})]})}var E=_({niam:h().min(5,`NIAM wajib diisi`)});function D({onSearch:e,loading:t}){let{register:n,handleSubmit:r,formState:{errors:i}}=m({resolver:g(E)});return(0,w.jsxs)(`div`,{className:`
relative
w-full
max-w-xl


    overflow-hidden

    rounded-[32px]

    p-8
    md:p-10
  `,children:[(0,w.jsx)(`div`,{className:`
      absolute
      -right-24
      -top-24

      h-56
      w-56

      rounded-full

      blur-3xl
    `}),(0,w.jsx)(`div`,{className:`
      absolute
      -left-24
      -bottom-24

      h-56
      w-56

      rounded-full

    `}),(0,w.jsxs)(`div`,{className:`relative z-10`,children:[(0,w.jsx)(`h3`,{className:`
        text-3xl
        font-black
        tracking-tight
      `,children:`Pencarian NIAM`}),(0,w.jsx)(`p`,{className:`
        mt-2
        text-slate-500
      `,children:`Masukkan Nomor Induk Anggota Madrasah untuk melakukan pencarian data.`}),(0,w.jsxs)(`form`,{onSubmit:r(e),className:`mt-8 space-y-5`,children:[(0,w.jsxs)(`div`,{children:[(0,w.jsx)(`label`,{className:`
            mb-2
            block
            text-sm
            font-medium
            text-slate-700
          `,children:`Nomor NIAM`}),(0,w.jsxs)(`div`,{className:`relative`,children:[(0,w.jsx)(a,{size:18,className:`
              absolute
              left-4
              top-1/2
              -translate-y-1/2
              text-slate-400
            `}),(0,w.jsx)(`input`,{...n(`niam`),placeholder:`Masukkan nomor NIAM`,className:`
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
            `})]}),i.niam&&(0,w.jsx)(`p`,{className:`
              mt-2
              text-sm
              text-red-500
            `,children:i.niam.message})]}),(0,w.jsx)(`button`,{type:`submit`,disabled:t,className:`
          h-14
          w-full

          rounded-2xl

          bg-gradient-to-r
          from-green-500
          to-green-600

          text-white
          font-semibold

          shadow-[0_15px_35px_rgba(34,197,94,.25)]

          transition-all
          duration-300

          hover:-translate-y-0.5
          hover:shadow-[0_20px_45px_rgba(34,197,94,.35)]

          disabled:opacity-60
          disabled:cursor-not-allowed
        `,children:t?(0,w.jsxs)(`span`,{className:`flex items-center justify-center gap-3`,children:[(0,w.jsx)(`div`,{className:`
                h-5
                w-5

                animate-spin

                rounded-full

                border-2
                border-white/30
                border-t-white
              `}),`Mencari...`]}):`Cari Data`})]})]})]})}function O({data:e}){return(0,w.jsxs)(`div`,{className:`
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
  `,children:[(0,w.jsx)(`div`,{className:`
      absolute
      -right-20
      -top-20

      h-40
      w-40

      rounded-full

      bg-green-400/10

      blur-3xl
    `}),(0,w.jsxs)(`div`,{className:`relative z-10`,children:[(0,w.jsxs)(`div`,{className:`flex items-center gap-3`,children:[(0,w.jsx)(`div`,{className:`
          flex
          h-12
          w-12
          items-center
          justify-center

          rounded-2xl

          bg-green-100
          text-green-600
        `,children:(0,w.jsx)(v,{size:24})}),(0,w.jsxs)(`div`,{children:[(0,w.jsx)(`h3`,{className:`
            text-xl
            font-bold
          `,children:`Data Anggota Ditemukan`}),(0,w.jsx)(`p`,{className:`
            text-sm
            text-slate-500
          `,children:`Data berhasil diverifikasi`})]})]}),(0,w.jsxs)(`div`,{className:`
        mt-8
        space-y-4
      `,children:[(0,w.jsxs)(`div`,{className:`
          flex
          items-center
          justify-between

          rounded-2xl

          bg-slate-50

          p-4
        `,children:[(0,w.jsx)(`span`,{className:`text-slate-500`,children:`NIAM`}),(0,w.jsx)(`span`,{className:`font-semibold`,children:e.niam})]}),(0,w.jsxs)(`div`,{className:`
          flex
          items-center
          justify-between

          rounded-2xl

          bg-slate-50

          p-4
        `,children:[(0,w.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,w.jsx)(o,{size:16}),(0,w.jsx)(`span`,{className:`text-slate-500`,children:`Nama`})]}),(0,w.jsx)(`span`,{className:`font-semibold`,children:e.nama})]}),(0,w.jsxs)(`div`,{className:`
          flex
          items-center
          justify-between

          rounded-2xl

          bg-slate-50

          p-4
        `,children:[(0,w.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,w.jsx)(y,{size:16}),(0,w.jsx)(`span`,{className:`text-slate-500`,children:`Pesantren`})]}),(0,w.jsx)(`span`,{className:`font-semibold text-right`,children:e.pesantren})]}),(0,w.jsxs)(`div`,{className:`
          flex
          items-center
          justify-between

          rounded-2xl

          bg-slate-50

          p-4
        `,children:[(0,w.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,w.jsx)(p,{size:16}),(0,w.jsx)(`span`,{className:`text-slate-500`,children:`Regional`})]}),(0,w.jsx)(`span`,{className:`font-semibold`,children:e.regional})]}),(0,w.jsxs)(`div`,{className:`
          flex
          items-center
          justify-between

          rounded-2xl

          bg-slate-50

          p-4
        `,children:[(0,w.jsx)(`span`,{className:`text-slate-500`,children:`Jabatan`}),(0,w.jsx)(`span`,{className:`font-semibold`,children:e.jabatan_media})]})]})]})]})}function k(){return(0,w.jsxs)(`div`,{className:`
      mt-6
      bg-yellow-50
      border
      border-yellow-300
      rounded-2xl
      p-6
      text-center
    `,children:[(0,w.jsx)(`h3`,{className:`font-bold`,children:`NIAM Tidak Ditemukan`}),(0,w.jsx)(`p`,{className:`text-gray-600 mt-2`,children:`Silakan daftar sebagai peserta umum.`}),(0,w.jsx)(s,{to:`/register`,className:`
    mt-6

    inline-flex
    w-full
    items-center
    justify-center

    rounded-2xl

    bg-gradient-to-r
    from-yellow-500
    to-amber-500

    px-4
    py-3

    font-semibold
    text-white

    shadow-[0_15px_35px_rgba(234,179,8,.25)]

    transition-all
    duration-300

    hover:-translate-y-0.5
    hover:shadow-[0_20px_45px_rgba(234,179,8,.35)]
  `,children:`Daftar Umum`})]})}var A={check:async e=>{let{data:t}=await f.get(`/check-niam/${e}`);return t}},j=()=>u({mutationFn:A.check});function M(){let[e,t]=(0,b.useState)(null),[n,r]=(0,b.useState)(!1),a=j();return(0,w.jsx)(`section`,{className:`
      min-h-screen
      flex
      items-center
      justify-center
      bg-gradient-to-br
      from-green-50
      via-white
      to-yellow-50
      px-4
    `,children:(0,w.jsxs)(`div`,{className:`
        bg-white
        rounded-3xl
        shadow-lg
        p-8
        w-full
        max-w-xl
        `,children:[(0,w.jsx)(`h1`,{className:`
          text-3xl
          font-bold
          text-center
          mb-6
          `,children:`Klaim Akun`}),(0,w.jsx)(`div`,{className:`mb-6 mt-5 flex justify-center`,children:(0,w.jsxs)(s,{to:`/`,className:`
      inline-flex
      items-center
      gap-2

      text-sm
      font-medium

      text-slate-500

      transition-colors

      hover:text-green-600
    `,children:[(0,w.jsx)(i,{size:16}),`Kembali ke Beranda`]})}),(0,w.jsx)(D,{onSearch:async e=>{t(null),r(!1);try{t((await a.mutateAsync(e.niam)).data)}catch(e){e.response?.status===404&&r(!0)}},loading:a.isPending}),e&&(0,w.jsxs)(w.Fragment,{children:[(0,w.jsx)(O,{data:e}),(0,w.jsx)(T,{member:e})]}),n&&(0,w.jsx)(k,{})]})})}export{M as default};