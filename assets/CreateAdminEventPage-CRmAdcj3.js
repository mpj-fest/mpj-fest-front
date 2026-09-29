import{a as e,n as t,t as n}from"./jsx-runtime-DUXOgzKQ.js";import{t as r}from"./arrow-left-BaetBI3u.js";import{t as i}from"./lock-BTQGhMPz.js";import{t as a}from"./mail-BWc2NZ2F.js";import{t as o}from"./shield-check-BJdZq-ao.js";import{t as s}from"./user-B14SQHG0.js";import{$ as c,et as l,it as u,j as d}from"./index-BAf3QB88.js";import{t as f}from"./useFestivals-D15SOW7Q.js";import{n as p}from"./adminEventsApi-B8EETgHA.js";var m=e(t(),1);function h(){return l({mutationFn:p})}var g=n();function _(){let e=u(),t=h(),{data:n}=f(),l=n?.data||[],[p,_]=(0,m.useState)({nama:``,email:``,password:``,password_confirmation:``,festival_id:``}),v=(e,t)=>{_(n=>({...n,[e]:t}))};return(0,g.jsxs)(`div`,{className:`mx-auto max-w-3xl space-y-8`,children:[(0,g.jsx)(`div`,{className:`rounded-3xl border border-slate-200 bg-white p-8 shadow-sm`,children:(0,g.jsxs)(`div`,{className:`flex items-start justify-between`,children:[(0,g.jsxs)(`div`,{children:[(0,g.jsxs)(`span`,{className:`inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-200`,children:[(0,g.jsx)(d,{size:12}),`Admin Event`]}),(0,g.jsx)(`h1`,{className:`mt-4 text-3xl font-bold text-slate-900`,children:`Tambah Admin Event`}),(0,g.jsx)(`p`,{className:`mt-2 text-slate-500`,children:`Buat akun admin untuk mengelola event festival`})]}),(0,g.jsx)(`div`,{className:`flex h-14 w-14 items-center justify-center rounded-3xl bg-blue-50`,children:(0,g.jsx)(o,{size:24,className:`text-blue-600`})})]})}),(0,g.jsxs)(`form`,{onSubmit:async n=>{if(n.preventDefault(),!p.nama.trim())return c.error(`Nama lengkap wajib diisi`);if(!p.email.trim())return c.error(`Email wajib diisi`);if(!/^\S+@\S+\.\S+$/.test(p.email))return c.error(`Format email tidak valid`);if(p.password.length<6)return c.error(`Password minimal 6 karakter`);if(p.password!==p.password_confirmation)return c.error(`Konfirmasi password tidak sama`);if(!p.festival_id)return c.error(`Pilih festival terlebih dahulu`);try{await t.mutateAsync(p),c.success(`Admin event berhasil dibuat`),e(`/super-admin/admin-events`)}catch(e){let t=e.response?.data?.errors,n=t?Object.values(t)[0]?.[0]:null;c.error(n||e.response?.data?.message||`Gagal membuat admin event. Periksa kembali data yang diisi.`)}},className:`rounded-3xl border border-slate-200 bg-white p-8 shadow-sm`,children:[(0,g.jsxs)(`div`,{className:`grid gap-6 md:grid-cols-2`,children:[(0,g.jsxs)(`div`,{children:[(0,g.jsx)(`label`,{className:`mb-2 block text-sm font-medium text-slate-700`,children:`Nama Lengkap`}),(0,g.jsxs)(`div`,{className:`relative`,children:[(0,g.jsx)(s,{size:18,className:`absolute left-4 top-1/2 -translate-y-1/2 text-slate-400`}),(0,g.jsx)(`input`,{value:p.nama,onChange:e=>v(`nama`,e.target.value),placeholder:`Masukkan nama admin`,className:`
            w-full
            rounded-2xl
            border border-slate-200
            bg-white
            py-3 pl-12 pr-4
            text-slate-900
            outline-none
            transition-all
            placeholder:text-slate-400
            focus:border-blue-500
            focus:ring-4
            focus:ring-blue-100
          `})]})]}),(0,g.jsxs)(`div`,{children:[(0,g.jsx)(`label`,{className:`mb-2 block text-sm font-medium text-slate-700`,children:`Email`}),(0,g.jsxs)(`div`,{className:`relative`,children:[(0,g.jsx)(a,{size:18,className:`absolute left-4 top-1/2 -translate-y-1/2 text-slate-400`}),(0,g.jsx)(`input`,{type:`email`,value:p.email,onChange:e=>v(`email`,e.target.value),placeholder:`admin@email.com`,className:`
            w-full
            rounded-2xl
            border border-slate-200
            bg-white
            py-3 pl-12 pr-4
            outline-none
            transition-all
            placeholder:text-slate-400
            focus:border-blue-500
            focus:ring-4
            focus:ring-blue-100
          `})]})]}),(0,g.jsxs)(`div`,{className:`md:col-span-2`,children:[(0,g.jsx)(`label`,{className:`mb-2 block text-sm font-medium text-slate-700`,children:`Festival`}),(0,g.jsxs)(`select`,{value:p.festival_id,onChange:e=>v(`festival_id`,e.target.value),required:!0,className:`
          w-full
          rounded-2xl
          border border-slate-200
          bg-white
          px-4 py-3
          outline-none
          transition-all
          focus:border-blue-500
          focus:ring-4
          focus:ring-blue-100
        `,children:[(0,g.jsx)(`option`,{value:``,children:`Pilih Festival`}),l.map(e=>(0,g.jsx)(`option`,{value:String(e.id),children:e.nama},e.id))]})]}),(0,g.jsxs)(`div`,{children:[(0,g.jsx)(`label`,{className:`mb-2 block text-sm font-medium text-slate-700`,children:`Password`}),(0,g.jsxs)(`div`,{className:`relative`,children:[(0,g.jsx)(i,{size:18,className:`absolute left-4 top-1/2 -translate-y-1/2 text-slate-400`}),(0,g.jsx)(`input`,{type:`password`,value:p.password,onChange:e=>v(`password`,e.target.value),placeholder:`••••••••`,className:`
            w-full
            rounded-2xl
            border border-slate-200
            bg-white
            py-3 pl-12 pr-4
            outline-none
            transition-all
            placeholder:text-slate-400
            focus:border-blue-500
            focus:ring-4
            focus:ring-blue-100
          `})]})]}),(0,g.jsxs)(`div`,{children:[(0,g.jsx)(`label`,{className:`mb-2 block text-sm font-medium text-slate-700`,children:`Konfirmasi Password`}),(0,g.jsxs)(`div`,{className:`relative`,children:[(0,g.jsx)(i,{size:18,className:`absolute left-4 top-1/2 -translate-y-1/2 text-slate-400`}),(0,g.jsx)(`input`,{type:`password`,value:p.password_confirmation,onChange:e=>v(`password_confirmation`,e.target.value),placeholder:`••••••••`,className:`
            w-full
            rounded-2xl
            border border-slate-200
            bg-white
            py-3 pl-12 pr-4
            outline-none
            transition-all
            placeholder:text-slate-400
            focus:border-blue-500
            focus:ring-4
            focus:ring-blue-100
          `})]})]})]}),(0,g.jsxs)(`div`,{className:`mt-8 flex items-center justify-between border-t border-slate-100 pt-6`,children:[(0,g.jsxs)(`button`,{type:`button`,onClick:()=>e(`/super-admin/admin-events`),className:`
        flex items-center gap-2
        rounded-2xl border border-slate-200
        px-5 py-3
        text-slate-700
        transition
        hover:bg-slate-50
      `,children:[(0,g.jsx)(r,{size:16}),`Kembali`]}),(0,g.jsx)(`button`,{type:`submit`,disabled:t.isPending,className:`
        rounded-2xl
        bg-gradient-to-r
        from-[#2a7d4b]
        to-[#2a7d4bcc]
        px-8 py-3
        font-semibold
        text-white
        shadow-lg
        transition-all
        hover:shadow-xl
        disabled:opacity-60
      `,children:t.isPending?`Menyimpan...`:`Simpan`})]})]})]})}export{_ as default};