import{a as e,n as t,t as n}from"./jsx-runtime-DUXOgzKQ.js";import{t as r}from"./lock-BTQGhMPz.js";import{t as i}from"./mail-BWc2NZ2F.js";import{t as a}from"./user-B14SQHG0.js";import{t as o}from"./useFestivals-BcqnG9mn.js";var s=e(t(),1),c=n();function l({defaultValues:e={},onSubmit:t,loading:n}){let{data:l}=o(),u=l?.data||[],[d,f]=(0,s.useState)({nama:e.nama||``,email:e.email||``,password:``,festival_id:e.festival_id?String(e.festival_id):``}),p=e=>{f(t=>({...t,[e.target.name]:e.target.value}))};return(0,c.jsxs)(`form`,{onSubmit:e=>{e.preventDefault(),t(d)},className:`
    rounded-3xl
    border border-slate-200
    bg-white
    p-8
    shadow-sm
  `,children:[(0,c.jsxs)(`div`,{className:`grid gap-6 md:grid-cols-2`,children:[(0,c.jsxs)(`div`,{children:[(0,c.jsx)(`label`,{className:`mb-2 block text-sm font-medium text-slate-700`,children:`Nama Juri`}),(0,c.jsxs)(`div`,{className:`relative`,children:[(0,c.jsx)(a,{size:18,className:`
            absolute
            left-4
            top-1/2
            -translate-y-1/2
            text-slate-400
          `}),(0,c.jsx)(`input`,{type:`text`,name:`nama`,value:d.nama,onChange:p,placeholder:`Masukkan nama juri`,required:!0,className:`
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
          `})]})]}),(0,c.jsxs)(`div`,{children:[(0,c.jsx)(`label`,{className:`mb-2 block text-sm font-medium text-slate-700`,children:`Email`}),(0,c.jsxs)(`div`,{className:`relative`,children:[(0,c.jsx)(i,{size:18,className:`
            absolute
            left-4
            top-1/2
            -translate-y-1/2
            text-slate-400
          `}),(0,c.jsx)(`input`,{type:`email`,name:`email`,value:d.email,onChange:p,placeholder:`juri@email.com`,required:!0,className:`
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
          `})]})]}),(0,c.jsxs)(`div`,{className:`md:col-span-2`,children:[(0,c.jsx)(`label`,{className:`mb-2 block text-sm font-medium text-slate-700`,children:`Festival`}),(0,c.jsxs)(`select`,{name:`festival_id`,value:d.festival_id,onChange:p,required:!0,className:`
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
        `,children:[(0,c.jsx)(`option`,{value:``,children:`Pilih Festival`}),u.map(e=>(0,c.jsx)(`option`,{value:String(e.id),children:e.nama},e.id))]})]}),(0,c.jsxs)(`div`,{className:`md:col-span-2`,children:[(0,c.jsx)(`label`,{className:`mb-2 block text-sm font-medium text-slate-700`,children:`Password`}),(0,c.jsxs)(`div`,{className:`relative`,children:[(0,c.jsx)(r,{size:18,className:`
            absolute
            left-4
            top-1/2
            -translate-y-1/2
            text-slate-400
          `}),(0,c.jsx)(`input`,{type:`password`,name:`password`,value:d.password,onChange:p,placeholder:`••••••••`,required:!0,className:`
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
          `})]})]})]}),(0,c.jsx)(`div`,{className:`mt-8 flex justify-end border-t border-slate-100 pt-6`,children:(0,c.jsx)(`button`,{type:`submit`,disabled:n,className:`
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
      `,children:n?`Menyimpan...`:`Simpan`})})]})}export{l as t};