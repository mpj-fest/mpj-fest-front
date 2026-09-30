import{a as e,n as t,t as n}from"./jsx-runtime-DUXOgzKQ.js";import{t as r}from"./arrow-left-BaetBI3u.js";import{t as i}from"./lock-open-SFqA054B.js";import{t as a}from"./lock-BTQGhMPz.js";import{t as o}from"./save-BzFQio2g.js";import{t as s}from"./axios-DISIYBmR.js";import{A as c,Q as l,it as u,rt as d}from"./index-Ckoisb9D.js";import{t as f}from"./useJudgeSubmissions-DWJfQdoY.js";var p=e(t(),1),m=n();function h(){let{submissionId:e}=u(),t=d(),{data:n,isLoading:h,refetch:g}=f(e),_=n?.data,v=_?.terkunci,[y,b]=(0,p.useState)(!1),[x,S]=(0,p.useState)(_?.catatan||``),[C,w]=(0,p.useState)(_?.criteria||[]);(0,p.useEffect)(()=>{_?.id&&(w(_.criteria||[]),S(_.catatan||``))},[_?.id]);let T=(0,p.useMemo)(()=>C.reduce((e,t)=>e+(Number(t.nilai)||0)*t.bobot/100,0).toFixed(2),[C]);return h||!_?null:(0,m.jsxs)(`div`,{className:`space-y-8`,children:[(0,m.jsxs)(`button`,{onClick:()=>t(-1),className:`
          inline-flex
          items-center
          gap-2
          text-slate-600
        `,children:[(0,m.jsx)(r,{size:18}),`Kembali`]}),(0,m.jsxs)(`div`,{className:`relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8`,children:[(0,m.jsx)(`div`,{className:`absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-white`}),(0,m.jsxs)(`div`,{className:`relative`,children:[(0,m.jsxs)(`span`,{className:`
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
            `,children:[(0,m.jsx)(c,{size:12}),`Assessment Form`]}),(0,m.jsx)(`h1`,{className:`mt-4 text-3xl font-bold tracking-tight text-slate-900`,children:_.judul_karya}),(0,m.jsx)(`p`,{className:`mt-2 text-slate-500`,children:_.participant})]})]}),v&&(0,m.jsxs)(`div`,{className:`
            flex
            items-start
            gap-3
            rounded-2xl
            border
            border-amber-200
            bg-amber-50
            p-4
            text-sm
            text-amber-800
          `,children:[(0,m.jsx)(a,{size:18,className:`mt-0.5 shrink-0`}),(0,m.jsxs)(`div`,{children:[(0,m.jsx)(`p`,{className:`font-semibold`,children:`Nilai terkunci`}),(0,m.jsx)(`p`,{className:`mt-0.5 text-amber-700`,children:`Penilaian sudah di-submit final dan tidak dapat diubah. Jika perlu revisi, hubungi Admin Pusat untuk membuka kunci.`})]})]}),(0,m.jsxs)(`div`,{className:`rounded-3xl border border-slate-200 bg-white p-6`,children:[C.length===0&&(0,m.jsxs)(`div`,{className:`mb-2 rounded-2xl border border-dashed border-slate-300 p-5 text-sm text-slate-500`,children:[(0,m.jsx)(`p`,{className:`font-semibold text-slate-700`,children:`Kriteria penilaian belum tersedia`}),(0,m.jsxs)(`p`,{className:`mt-1 leading-relaxed`,children:[`Panitia/Admin Event belum menetapkan kriteria untuk event ini. Kriteria disusun di menu `,(0,m.jsx)(`strong`,{children:`Pengaturan Lomba → Kriteria Penilaian`}),`. Muat ulang halaman ini setelah kriteria dibuat.`]})]}),(0,m.jsx)(`div`,{className:`space-y-5`,children:C.map(e=>(0,m.jsxs)(`div`,{children:[(0,m.jsxs)(`label`,{className:`mb-2 block text-sm font-medium`,children:[e.nama,(0,m.jsxs)(`span`,{className:`ml-2 text-slate-400`,children:[`(`,e.bobot,`%)`]})]}),(0,m.jsx)(`input`,{type:`number`,min:`0`,max:`100`,disabled:v,value:e.nilai??``,onChange:t=>w(n=>n.map(n=>n.id===e.id?{...n,nilai:t.target.value}:n)),className:`
                    w-full
                    rounded-xl
                    border
                    border-slate-200
                    px-4
                    py-3
                  `})]},e.id))}),(0,m.jsxs)(`div`,{className:`mt-6 rounded-2xl bg-slate-50 p-4`,children:[(0,m.jsx)(`div`,{className:`text-sm text-slate-500`,children:`Total Nilai`}),(0,m.jsx)(`div`,{className:`text-3xl font-bold text-emerald-600`,children:T})]}),(0,m.jsx)(`textarea`,{rows:4,disabled:v,value:x,onChange:e=>S(e.target.value),placeholder:`Catatan`,className:`
            mt-6
            w-full
            rounded-xl
            border
            border-slate-200
            px-4
            py-3
          `}),(0,m.jsx)(`div`,{className:`mt-6 flex flex-wrap justify-end gap-3`,children:v?(0,m.jsxs)(`button`,{disabled:!0,className:`
                inline-flex
                items-center
                gap-2
                rounded-xl
                bg-slate-100
                px-5
                py-3
                font-semibold
                text-slate-500
              `,children:[(0,m.jsx)(a,{size:18}),`Nilai Terkunci`]}):(0,m.jsxs)(m.Fragment,{children:[_.sudah_dinilai&&(0,m.jsxs)(`button`,{onClick:async()=>{try{b(!0);let e=await s.post(`/judge/assessment/${_.id}/lock`);l.success(e?.data?.message||`Penilaian terkunci`),g()}catch(e){l.error(e.response?.data?.message||`Gagal mengunci nilai`)}finally{b(!1)}},disabled:y,className:`
                    inline-flex
                    items-center
                    gap-2
                    rounded-xl
                    border
                    border-amber-300
                    bg-white
                    px-5
                    py-3
                    font-semibold
                    text-amber-700
                    transition
                    hover:bg-amber-50
                    disabled:opacity-60
                  `,children:[(0,m.jsx)(i,{size:18}),y?`Mengunci...`:`Kunci Nilai`]}),(0,m.jsxs)(`button`,{onClick:async()=>{if(_?.id){if(C.length===0){l.error(`Kriteria penilaian belum tersedia untuk event ini`);return}if(C.some(e=>e.nilai===``||e.nilai===null||e.nilai===void 0||Number.isNaN(Number(e.nilai)))){l.error(`Lengkapi semua nilai kriteria (0–100) sebelum menyimpan`);return}try{await s.post(`/judge/assessment`,{submission_id:_.id,catatan:x,criteria:C.map(e=>({criterion_id:e.id,nilai:Number(e.nilai)}))}),l.success(`Penilaian berhasil disimpan`),g()}catch(e){l.error(e.response?.data?.message||`Gagal menyimpan`)}}},className:`
                  inline-flex
                  items-center
                  gap-2
                  rounded-xl
                  bg-gradient-to-r
                  from-[#2a7d4b]
                  to-[#2a7d4bcc]
                  px-5
                  py-3
                  text-white
                  font-semibold
                `,children:[(0,m.jsx)(o,{size:18}),`Simpan Penilaian`]})]})})]})]})}export{h as default};