import{t as e}from"./jsx-runtime-DUXOgzKQ.js";import{t}from"./arrow-left-BaetBI3u.js";import{F as n,L as r,M as i,N as a,n as o,t as s}from"./index-D9FTG8Vg.js";import{i as c,n as l,r as u,t as d}from"./schemas-Dhzj8Dop.js";var f=d({nama:l().min(3,`Nama minimal 3 karakter`),email:l().email(`Email tidak valid`),password:l().min(8,`Password minimal 8 karakter`),confirmPassword:l()}).refine(e=>e.password===e.confirmPassword,{message:`Password tidak sama`,path:[`confirmPassword`]}),p=()=>a({mutationFn:s.register}),m=e();function h(){let e=r(),t=o(),n=p(),{register:a,handleSubmit:s,formState:{errors:l}}=c({resolver:u(f)});return(0,m.jsxs)(`form`,{onSubmit:s(async r=>{try{let a=await n.mutateAsync({nama:r.nama,email:r.email,password:r.password});t.login(a.data,a.token),i.success(`Registrasi berhasil`),e(`/participant`)}catch(e){i.error(e.response?.data?.message||`Registrasi gagal`)}}),className:`space-y-5`,children:[(0,m.jsxs)(`div`,{children:[(0,m.jsx)(`label`,{className:`
          mb-2
          block
          text-sm
          font-medium
          text-slate-700
        `,children:`Nama Lengkap`}),(0,m.jsx)(`input`,{...a(`nama`),placeholder:`Masukkan nama lengkap`,className:`
      h-14
      w-full

      rounded-2xl

      border
      border-slate-200

      bg-white/90

      px-4

      shadow-sm

      transition-all
      duration-300

      focus:border-green-500
      focus:ring-4
      focus:ring-green-500/10
    `}),l.nama&&(0,m.jsx)(`p`,{className:`mt-2 text-sm text-red-500`,children:l.nama.message})]}),(0,m.jsxs)(`div`,{children:[(0,m.jsx)(`label`,{className:`
      mb-2
      block
      text-sm
      font-medium
      text-slate-700
    `,children:`Email`}),(0,m.jsx)(`input`,{type:`email`,...a(`email`),placeholder:`nama@email.com`,className:`
      h-14
      w-full

      rounded-2xl

      border
      border-slate-200

      bg-white/90

      px-4

      shadow-sm

      transition-all
      duration-300

      focus:border-green-500
      focus:ring-4
      focus:ring-green-500/10
    `}),l.email&&(0,m.jsx)(`p`,{className:`mt-2 text-sm text-red-500`,children:l.email.message})]}),(0,m.jsxs)(`div`,{children:[(0,m.jsx)(`label`,{className:`
      mb-2
      block
      text-sm
      font-medium
      text-slate-700
    `,children:`Password`}),(0,m.jsx)(`input`,{type:`password`,...a(`password`),placeholder:`Minimal 8 karakter`,className:`
      h-14
      w-full

      rounded-2xl

      border
      border-slate-200

      bg-white/90

      px-4

      shadow-sm

      transition-all
      duration-300

      focus:border-green-500
      focus:ring-4
      focus:ring-green-500/10
    `}),l.password&&(0,m.jsx)(`p`,{className:`mt-2 text-sm text-red-500`,children:l.password.message})]}),(0,m.jsxs)(`div`,{children:[(0,m.jsx)(`label`,{className:`
      mb-2
      block
      text-sm
      font-medium
      text-slate-700
    `,children:`Konfirmasi Password`}),(0,m.jsx)(`input`,{type:`password`,...a(`confirmPassword`),placeholder:`Ulangi password`,className:`
      h-14
      w-full

      rounded-2xl

      border
      border-slate-200

      bg-white/90

      px-4

      shadow-sm

      transition-all
      duration-300

      focus:border-green-500
      focus:ring-4
      focus:ring-green-500/10
    `}),l.confirmPassword&&(0,m.jsx)(`p`,{className:`mt-2 text-sm text-red-500`,children:l.confirmPassword.message})]}),(0,m.jsx)(`button`,{type:`submit`,disabled:n.isPending,className:`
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

    disabled:cursor-not-allowed
    disabled:opacity-60
  `,children:n.isPending?(0,m.jsxs)(`span`,{className:`flex items-center justify-center gap-3`,children:[(0,m.jsx)(`div`,{className:`
          h-5
          w-5

          animate-spin

          rounded-full

          border-2
          border-white/30
          border-t-white
        `}),`Memproses...`]}):`Daftar Sekarang`})]})}function g(){return(0,m.jsx)(`section`,{className:`
      min-h-screen
      flex
      items-center
      justify-center
      bg-gradient-to-br
      from-green-50
      via-white
      to-yellow-50
      px-4
  `,children:(0,m.jsxs)(`div`,{className:`
        bg-white
        rounded-3xl
        shadow-lg
        p-8
        w-full
        max-w-xl
        `,children:[(0,m.jsx)(`h1`,{className:`
        text-3xl
        font-bold
        text-center
        mb-6
      `,children:`Register Akun`}),(0,m.jsx)(`div`,{className:`mb-6 mt-5 flex justify-center`,children:(0,m.jsxs)(n,{to:`/`,className:`
          inline-flex
          items-center
          gap-2

          text-sm
          font-medium

          text-slate-500

          transition-colors

          hover:text-green-600
        `,children:[(0,m.jsx)(t,{size:16}),`Kembali ke Beranda`]})}),(0,m.jsx)(h,{})]})})}export{g as default};