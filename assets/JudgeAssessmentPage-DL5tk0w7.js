import{a as e,n as t,t as n}from"./jsx-runtime-DUXOgzKQ.js";import{t as r}from"./arrow-left-BHMccmog.js";import{t as i}from"./save-DW97ioP1.js";import{t as a}from"./sparkles-C0nWOZSn.js";import{C as o,S as s,_ as c,n as l}from"./index-DE5CNu8F.js";import{t as u}from"./useJudgeSubmissions-DTQAj4Ng.js";var d=e(t(),1),f=n();function p(){let{submissionId:e}=o(),t=s(),{data:n,isLoading:p,refetch:m}=u(e),h=n?.data,[g,_]=(0,d.useState)(h?.catatan||``),[v,y]=(0,d.useState)(h?.criteria||[]),b=(0,d.useMemo)(()=>v.reduce((e,t)=>e+(Number(t.nilai)||0)*t.bobot/100,0).toFixed(2),[v]);return p||!h?null:(0,f.jsxs)(`div`,{className:`space-y-8`,children:[(0,f.jsxs)(`button`,{onClick:()=>t(-1),className:`
          inline-flex
          items-center
          gap-2
          text-slate-600
        `,children:[(0,f.jsx)(r,{size:18}),`Kembali`]}),(0,f.jsxs)(`div`,{className:`relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8`,children:[(0,f.jsx)(`div`,{className:`absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white`}),(0,f.jsxs)(`div`,{className:`relative`,children:[(0,f.jsxs)(`span`,{className:`
              inline-flex
              items-center
              gap-2
              rounded-full
              bg-emerald-50
              px-3 py-1
              text-xs
              font-semibold
              text-emerald-700
              ring-1
              ring-emerald-200
            `,children:[(0,f.jsx)(a,{size:12}),`Assessment Form`]}),(0,f.jsx)(`h1`,{className:`mt-4 text-3xl font-bold tracking-tight text-slate-900`,children:h.judul_karya}),(0,f.jsx)(`p`,{className:`mt-2 text-slate-500`,children:h.participant})]})]}),(0,f.jsxs)(`div`,{className:`rounded-3xl border border-slate-200 bg-white p-6`,children:[(0,f.jsx)(`div`,{className:`space-y-5`,children:v.map(e=>(0,f.jsxs)(`div`,{children:[(0,f.jsxs)(`label`,{className:`mb-2 block text-sm font-medium`,children:[e.nama,(0,f.jsxs)(`span`,{className:`ml-2 text-slate-400`,children:[`(`,e.bobot,`%)`]})]}),(0,f.jsx)(`input`,{type:`number`,value:e.nilai??``,onChange:t=>y(n=>n.map(n=>n.id===e.id?{...n,nilai:t.target.value}:n)),className:`
                    w-full
                    rounded-xl
                    border
                    border-slate-200
                    px-4
                    py-3
                  `})]},e.id))}),(0,f.jsxs)(`div`,{className:`mt-6 rounded-2xl bg-slate-50 p-4`,children:[(0,f.jsx)(`div`,{className:`text-sm text-slate-500`,children:`Total Nilai`}),(0,f.jsx)(`div`,{className:`text-3xl font-bold text-emerald-600`,children:b})]}),(0,f.jsx)(`textarea`,{rows:4,value:g,onChange:e=>_(e.target.value),placeholder:`Catatan`,className:`
            mt-6
            w-full
            rounded-xl
            border
            border-slate-200
            px-4
            py-3
          `}),(0,f.jsx)(`div`,{className:`mt-6 flex justify-end`,children:(0,f.jsxs)(`button`,{onClick:async()=>{try{await l.post(`/judge/assessment`,{submission_id:h.id,catatan:g,criteria:v.map(e=>({criterion_id:e.id,nilai:Number(e.nilai)}))}),c.success(`Penilaian berhasil disimpan`),m()}catch{c.error(`Gagal menyimpan`)}},className:`
              inline-flex
              items-center
              gap-2
              rounded-xl
              bg-gradient-to-r
              from-emerald-500
              to-emerald-600
              px-5
              py-3
              text-white
              font-semibold
            `,children:[(0,f.jsx)(i,{size:18}),`Simpan Penilaian`]})})]})]})}export{p as default};