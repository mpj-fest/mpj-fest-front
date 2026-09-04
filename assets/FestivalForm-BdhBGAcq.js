import{a as e,n as t,t as n}from"./jsx-runtime-DUXOgzKQ.js";import{t as r}from"./file-text-iz39zENP.js";import{t as i}from"./map-pin-DZtg_KMJ.js";import{t as a}from"./sparkles-Djsm16AT.js";import{m as o}from"./index-L8t9ouql.js";var s=e(t(),1),c=n();function l({mode:e=`create`,defaultValues:t={},onSubmit:n,loading:l}){let[u,d]=(0,s.useState)({nama:t.nama||``,lokasi:t.lokasi||``,tanggal_mulai:t.tanggal_mulai||``,tanggal_selesai:t.tanggal_selesai||``,deskripsi:t.deskripsi||``,status:t.status||`draft`}),f=e=>{d(t=>({...t,[e.target.name]:e.target.value}))},p=e=>{e.preventDefault(),n(u)},m=e===`edit`;return(0,c.jsxs)(`form`,{onSubmit:p,className:`space-y-8`,children:[` `,(0,c.jsxs)(`div`,{className:`space-y-3`,children:[` `,(0,c.jsxs)(`div`,{className:`inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700`,children:[` `,(0,c.jsx)(a,{size:16}),m?`Edit Festival`:`Festival Baru`]}),(0,c.jsx)(`h2`,{className:`text-2xl font-bold text-slate-900`,children:m?`Perbarui Informasi Festival`:`Informasi Festival`}),(0,c.jsx)(`p`,{className:`max-w-2xl text-sm leading-relaxed text-slate-500`,children:m?`Perubahan yang disimpan akan langsung memperbarui data festival yang sudah ada.`:`Lengkapi seluruh informasi festival dengan jelas agar mudah dipahami peserta dan panitia.`})]}),(0,c.jsxs)(`div`,{children:[(0,c.jsx)(`label`,{className:`text-sm font-semibold text-slate-700`,children:`Nama Festival`}),(0,c.jsx)(`input`,{type:`text`,name:`nama`,value:u.nama,onChange:f,placeholder:`Contoh: MPJ Fest 2027`,className:`
        mt-2
        h-12
        w-full
        rounded-xl
        border
        border-slate-200
        px-4
        transition
        focus:border-emerald-500
        focus:ring-4
        focus:ring-emerald-100
      `})]}),(0,c.jsxs)(`div`,{children:[(0,c.jsxs)(`label`,{className:`flex items-center gap-2 text-sm font-semibold text-slate-700`,children:[(0,c.jsx)(i,{size:16}),`Lokasi Festival`]}),(0,c.jsx)(`input`,{type:`text`,name:`lokasi`,value:u.lokasi,onChange:f,placeholder:`PP Bustanul Muta'alimin Kota Blitar`,className:`
        mt-2
        h-12
        w-full
        rounded-xl
        border
        border-slate-200
        px-4
        transition
        focus:border-emerald-500
        focus:ring-4
        focus:ring-emerald-100
      `})]}),(0,c.jsxs)(`div`,{className:`grid gap-5 md:grid-cols-2`,children:[(0,c.jsxs)(`div`,{children:[(0,c.jsxs)(`label`,{className:`flex items-center gap-2 text-sm font-semibold text-slate-700`,children:[(0,c.jsx)(o,{size:16}),`Tanggal Mulai`]}),(0,c.jsx)(`input`,{type:`date`,name:`tanggal_mulai`,value:u.tanggal_mulai,onChange:f,className:`
          mt-2
          h-12
          w-full
          rounded-xl
          border
          border-slate-200
          px-4
          transition
          focus:border-emerald-500
          focus:ring-4
          focus:ring-emerald-100
        `})]}),(0,c.jsxs)(`div`,{children:[(0,c.jsxs)(`label`,{className:`flex items-center gap-2 text-sm font-semibold text-slate-700`,children:[(0,c.jsx)(o,{size:16}),`Tanggal Selesai`]}),(0,c.jsx)(`input`,{type:`date`,name:`tanggal_selesai`,value:u.tanggal_selesai,onChange:f,className:`
          mt-2
          h-12
          w-full
          rounded-xl
          border
          border-slate-200
          px-4
          transition
          focus:border-emerald-500
          focus:ring-4
          focus:ring-emerald-100
        `})]})]}),(0,c.jsxs)(`div`,{children:[(0,c.jsxs)(`label`,{className:`flex items-center gap-2 text-sm font-semibold text-slate-700`,children:[(0,c.jsx)(r,{size:16}),`Deskripsi Festival`]}),(0,c.jsx)(`textarea`,{rows:6,name:`deskripsi`,value:u.deskripsi,onChange:f,placeholder:`Jelaskan konsep, tujuan, tema, dan gambaran festival...`,className:`
        mt-2
        w-full
        resize-none
        rounded-xl
        border
        border-slate-200
        p-4
        transition
        focus:border-emerald-500
        focus:ring-4
        focus:ring-emerald-100
      `})]}),(0,c.jsxs)(`div`,{className:`border-t border-slate-100 pt-6`,children:[(0,c.jsx)(`button`,{type:`submit`,disabled:l,className:`
        h-12
        w-full
        rounded-xl
        bg-gradient-to-r
        from-emerald-600
        to-green-600
        font-semibold
        text-white
        shadow-md
        transition
        hover:scale-[1.01]
        hover:shadow-lg
        active:scale-[0.99]
        disabled:cursor-not-allowed
        disabled:opacity-60
      `,children:l?`Menyimpan...`:m?`Simpan Perubahan`:`Simpan Festival`}),(0,c.jsx)(`p`,{className:`mt-3 text-center text-xs text-slate-400`,children:m?`Pastikan seluruh perubahan sudah sesuai sebelum disimpan.`:`Festival yang dibuat masih dapat diperbarui sebelum dipublikasikan.`})]})]})}export{l as t};