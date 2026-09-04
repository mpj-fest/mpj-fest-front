import{a as e,n as t,t as n}from"./jsx-runtime-DUXOgzKQ.js";import{t as r}from"./arrow-left-BSfNrwZK.js";import{t as i}from"./lock-BiV4ntj3.js";import{t as a}from"./mail-hlGUwAgM.js";import{t as o}from"./shield-check-CG4n9LuC.js";import{t as s}from"./sparkles-g8XH2j78.js";import{t as c}from"./user-BGjbiWbI.js";import{_ as l,x as u}from"./index-Cj4ZhOXD.js";import{t as d}from"./useFestivals-DS07KbU2.js";import{n as f}from"./adminEventsApi-BY_ubDrG.js";var p=e(t(),1);function m(){return l({mutationFn:f})}var h=n();function g(){let e=u(),t=m(),{data:n}=d(),l=n?.data||[],[f,g]=(0,p.useState)({nama:``,email:``,password:``,password_confirmation:``,festival_id:``}),_=(e,t)=>{g(n=>({...n,[e]:t}))};return(0,h.jsxs)(`div`,{className:`mx-auto max-w-3xl space-y-8`,children:[(0,h.jsx)(`div`,{className:`rounded-3xl border border-slate-200 bg-white p-8 shadow-sm`,children:(0,h.jsxs)(`div`,{className:`flex items-start justify-between`,children:[(0,h.jsxs)(`div`,{children:[(0,h.jsxs)(`span`,{className:`inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-200`,children:[(0,h.jsx)(s,{size:12}),`Admin Event`]}),(0,h.jsx)(`h1`,{className:`mt-4 text-3xl font-bold text-slate-900`,children:`Tambah Admin Event`}),(0,h.jsx)(`p`,{className:`mt-2 text-slate-500`,children:`Buat akun admin untuk mengelola event festival`})]}),(0,h.jsx)(`div`,{className:`flex h-14 w-14 items-center justify-center rounded-3xl bg-blue-50`,children:(0,h.jsx)(o,{size:24,className:`text-blue-600`})})]})}),(0,h.jsxs)(`form`,{onSubmit:async n=>{n.preventDefault();try{await t.mutateAsync(f),e(`/super-admin/admin-events`)}catch(e){console.log(e.response?.data)}},className:`rounded-3xl border border-slate-200 bg-white p-8 shadow-sm`,children:[(0,h.jsxs)(`div`,{className:`grid gap-6 md:grid-cols-2`,children:[(0,h.jsxs)(`div`,{children:[(0,h.jsx)(`label`,{className:`mb-2 block text-sm font-medium text-slate-700`,children:`Nama Lengkap`}),(0,h.jsxs)(`div`,{className:`relative`,children:[(0,h.jsx)(c,{size:18,className:`absolute left-4 top-1/2 -translate-y-1/2 text-slate-400`}),(0,h.jsx)(`input`,{value:f.nama,onChange:e=>_(`nama`,e.target.value),placeholder:`Masukkan nama admin`,className:`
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
          `})]})]}),(0,h.jsxs)(`div`,{children:[(0,h.jsx)(`label`,{className:`mb-2 block text-sm font-medium text-slate-700`,children:`Email`}),(0,h.jsxs)(`div`,{className:`relative`,children:[(0,h.jsx)(a,{size:18,className:`absolute left-4 top-1/2 -translate-y-1/2 text-slate-400`}),(0,h.jsx)(`input`,{type:`email`,value:f.email,onChange:e=>_(`email`,e.target.value),placeholder:`admin@email.com`,className:`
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
          `})]})]}),(0,h.jsxs)(`div`,{className:`md:col-span-2`,children:[(0,h.jsx)(`label`,{className:`mb-2 block text-sm font-medium text-slate-700`,children:`Festival`}),(0,h.jsxs)(`select`,{value:f.festival_id,onChange:e=>_(`festival_id`,e.target.value),required:!0,className:`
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
        `,children:[(0,h.jsx)(`option`,{value:``,children:`Pilih Festival`}),l.map(e=>(0,h.jsx)(`option`,{value:String(e.id),children:e.nama},e.id))]})]}),(0,h.jsxs)(`div`,{children:[(0,h.jsx)(`label`,{className:`mb-2 block text-sm font-medium text-slate-700`,children:`Password`}),(0,h.jsxs)(`div`,{className:`relative`,children:[(0,h.jsx)(i,{size:18,className:`absolute left-4 top-1/2 -translate-y-1/2 text-slate-400`}),(0,h.jsx)(`input`,{type:`password`,value:f.password,onChange:e=>_(`password`,e.target.value),placeholder:`••••••••`,className:`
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
          `})]})]}),(0,h.jsxs)(`div`,{children:[(0,h.jsx)(`label`,{className:`mb-2 block text-sm font-medium text-slate-700`,children:`Konfirmasi Password`}),(0,h.jsxs)(`div`,{className:`relative`,children:[(0,h.jsx)(i,{size:18,className:`absolute left-4 top-1/2 -translate-y-1/2 text-slate-400`}),(0,h.jsx)(`input`,{type:`password`,value:f.password_confirmation,onChange:e=>_(`password_confirmation`,e.target.value),placeholder:`••••••••`,className:`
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
          `})]})]})]}),(0,h.jsxs)(`div`,{className:`mt-8 flex items-center justify-between border-t border-slate-100 pt-6`,children:[(0,h.jsxs)(`button`,{type:`button`,onClick:()=>e(`/super-admin/admin-events`),className:`
        flex items-center gap-2
        rounded-2xl border border-slate-200
        px-5 py-3
        text-slate-700
        transition
        hover:bg-slate-50
      `,children:[(0,h.jsx)(r,{size:16}),`Kembali`]}),(0,h.jsx)(`button`,{type:`submit`,disabled:t.isPending,className:`
        rounded-2xl
        bg-gradient-to-r
        from-emerald-500
        to-green-600
        px-8 py-3
        font-semibold
        text-white
        shadow-lg
        transition-all
        hover:shadow-xl
        disabled:opacity-60
      `,children:t.isPending?`Menyimpan...`:`Simpan`})]})]})]})}export{g as default};