import{a as e,n as t,t as n}from"./jsx-runtime-DUXOgzKQ.js";import{t as r}from"./arrow-left-BaetBI3u.js";import{n as i,t as a}from"./PondokPicker-BkY3a9jH.js";import{$ as o,a as s,et as c,f as l,it as u,nt as d}from"./index-BwAuIKRD.js";import{i as f,n as p,r as m,t as h}from"./schemas-Dhzj8Dop.js";var g=e(t(),1),_=h({nama:p().min(3,`Nama minimal 3 karakter`),email:p().email(`Email tidak valid`),password:p().min(8,`Password minimal 8 karakter`),confirmPassword:p()}).refine(e=>e.password===e.confirmPassword,{message:`Password tidak sama`,path:[`confirmPassword`]}),v=()=>c({mutationFn:s.register}),y=n(),b=`h-14 w-full rounded-2xl border border-slate-200 bg-white/90 px-4 shadow-sm transition-all duration-300 focus:border-green-500 focus:ring-4 focus:ring-green-500/10 outline-none`,x=`mb-2 block text-sm font-medium text-slate-700`;function S(){let e=u(),t=l(),n=v(),[r,s]=(0,g.useState)(``),[c,d]=(0,g.useState)(null),{register:p,handleSubmit:h,formState:{errors:S}}=f({resolver:m(_)});return(0,y.jsxs)(`form`,{onSubmit:h(async i=>{try{let a=await n.mutateAsync({nama:i.nama,email:i.email,password:i.password,whatsapp:r.trim()||null,pesantren:c?.name||null,pesantren_region:c?.region||null,alamat_pondok:c?.alamat||null});t.login(a.data,a.token),o.success(`Registrasi berhasil`),e(`/participant`)}catch(e){o.error(e.response?.data?.message||`Registrasi gagal`)}}),className:`space-y-5`,children:[(0,y.jsxs)(`div`,{children:[(0,y.jsx)(`label`,{className:x,children:`Nama Lengkap`}),(0,y.jsx)(`input`,{...p(`nama`),placeholder:`Masukkan nama lengkap`,className:b}),S.nama&&(0,y.jsx)(`p`,{className:`mt-2 text-sm text-red-500`,children:S.nama.message})]}),(0,y.jsxs)(`div`,{children:[(0,y.jsx)(`label`,{className:x,children:`Email`}),(0,y.jsx)(`input`,{type:`email`,...p(`email`),placeholder:`nama@email.com`,className:b}),S.email&&(0,y.jsx)(`p`,{className:`mt-2 text-sm text-red-500`,children:S.email.message})]}),(0,y.jsxs)(`div`,{children:[(0,y.jsxs)(`label`,{className:x,children:[`No. WhatsApp `,(0,y.jsx)(`span`,{className:`font-normal text-slate-400`,children:`(opsional)`})]}),(0,y.jsx)(`input`,{type:`tel`,value:r,onChange:e=>s(e.target.value),placeholder:`08xxxxxxxxxx — untuk info pembayaran & acara`,className:b})]}),(0,y.jsxs)(`div`,{children:[(0,y.jsx)(`label`,{className:x,children:`Password`}),(0,y.jsx)(`input`,{type:`password`,...p(`password`),placeholder:`Minimal 8 karakter`,className:b}),S.password&&(0,y.jsx)(`p`,{className:`mt-2 text-sm text-red-500`,children:S.password.message})]}),(0,y.jsxs)(`div`,{children:[(0,y.jsx)(`label`,{className:x,children:`Konfirmasi Password`}),(0,y.jsx)(`input`,{type:`password`,...p(`confirmPassword`),placeholder:`Ulangi password`,className:b}),S.confirmPassword&&(0,y.jsx)(`p`,{className:`mt-2 text-sm text-red-500`,children:S.confirmPassword.message})]}),(0,y.jsxs)(`div`,{className:`rounded-3xl border border-slate-200 bg-slate-50/60 p-5`,children:[(0,y.jsxs)(`p`,{className:`flex items-center gap-2 text-sm font-bold text-slate-800`,children:[(0,y.jsx)(i,{size:16,className:`text-emerald-600`}),`Asal Pondok `,(0,y.jsx)(`span`,{className:`font-normal text-slate-400`,children:`(opsional)`})]}),(0,y.jsx)(`p`,{className:`mt-1 text-xs text-slate-500`,children:`Ketik minimal 3 huruf nama pondokmu, lalu pilih dari daftar — alamat & wilayah terisi otomatis.`}),(0,y.jsx)(a,{value:c,onChange:d})]}),(0,y.jsx)(`button`,{type:`submit`,disabled:n.isPending,className:`h-14 w-full rounded-2xl bg-gradient-to-r from-[#2a7d4b] to-[#2a7d4bcc] font-semibold text-white shadow-[0_15px_35px_rgba(42,125,75,.25)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_20px_45px_rgba(42,125,75,.35)] disabled:cursor-not-allowed disabled:opacity-60`,children:n.isPending?(0,y.jsxs)(`span`,{className:`flex items-center justify-center gap-3`,children:[(0,y.jsx)(`div`,{className:`h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white`}),`Memproses...`]}):`Daftar Sekarang`})]})}function C(){return(0,y.jsx)(`section`,{className:`
      min-h-screen
      flex
      items-center
      justify-center
      bg-gradient-to-br
      from-green-50
      via-white
      to-yellow-50
      px-4
  `,children:(0,y.jsxs)(`div`,{className:`
        bg-white
        rounded-3xl
        shadow-lg
        p-8
        w-full
        max-w-xl
        `,children:[(0,y.jsx)(`h1`,{className:`
        text-3xl
        font-bold
        text-center
        mb-6
      `,children:`Register Akun`}),(0,y.jsx)(`div`,{className:`mb-6 mt-5 flex justify-center`,children:(0,y.jsxs)(d,{to:`/`,className:`
          inline-flex
          items-center
          gap-2

          text-sm
          font-medium

          text-slate-500

          transition-colors

          hover:text-green-600
        `,children:[(0,y.jsx)(r,{size:16}),`Kembali ke Beranda`]})}),(0,y.jsx)(S,{})]})})}export{C as default};