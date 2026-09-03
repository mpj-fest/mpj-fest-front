import{t as e}from"./jsx-runtime-DUXOgzKQ.js";import{C as t}from"./index-DE5CNu8F.js";import{t as n}from"./useAdminCertificates-DD4Sn2PY.js";var r=e();function i(){let{eventId:e}=t(),{data:i,isLoading:a,error:o}=n(e),s=`https://api-mpj-fest.ingintau.my.id/api/`.replace(/\/api\/?$/,``);if(a)return(0,r.jsx)(`div`,{children:`Loading...`});if(o)return(0,r.jsx)(`div`,{className:`p-6 bg-red-50 border border-red-200 rounded-2xl`,children:o.response?.data?.message});let c=i??{},l=c?.sertifikat_config??{},u=l.logo_urls??[],d=l.primary_color||`#B8860B`,f=l.secondary_color||`#FFFFFF`,p=l.text_color||`#111827`,m=c.recipient_name||`-`;return(0,r.jsx)(`div`,{className:`py-10 px-4 bg-slate-100 min-h-screen`,children:(0,r.jsx)(`div`,{className:`max-w-7xl mx-auto`,children:(0,r.jsxs)(`div`,{className:`
            relative
            w-full
            aspect-[297/210]
            overflow-hidden
            rounded-[32px]
            shadow-[0_30px_80px_rgba(0,0,0,0.15)]
          `,style:{background:`
              radial-gradient(circle at top left,
              rgba(212,175,55,.08),
              transparent 35%),
              radial-gradient(circle at bottom right,
              rgba(212,175,55,.08),
              transparent 35%),
              ${f}
            `},children:[(0,r.jsx)(`div`,{className:`absolute inset-0 pointer-events-none opacity-[0.02]`,children:(0,r.jsxs)(`svg`,{xmlns:`http://www.w3.org/2000/svg`,width:`100%`,height:`100%`,preserveAspectRatio:`none`,children:[(0,r.jsx)(`defs`,{children:(0,r.jsxs)(`pattern`,{id:`certificatePattern`,width:`100`,height:`100`,patternUnits:`userSpaceOnUse`,children:[(0,r.jsx)(`path`,{fill:d,d:`
            M50 50H0V0h50v50z
            M35 35V15H15v20h20z
            M100 100H50V50h50v50z
            M85 85V65H65v20h20z
            M35 64.9571v20H15v-20z
            M85 14.9571v20H65v-20z
          `}),(0,r.jsx)(`use`,{href:`#patternShape`,x:`-100`}),(0,r.jsx)(`use`,{href:`#patternShape`,x:`100`}),(0,r.jsx)(`use`,{href:`#patternShape`,y:`-100`}),(0,r.jsx)(`use`,{href:`#patternShape`,y:`100`}),(0,r.jsx)(`path`,{id:`patternShape`,fill:d,d:`
            M50 50H0V0h50v50z
            M35 35V15H15v20h20z
            M100 100H50V50h50v50z
            M85 85V65H65v20h20z
            M35 64.9571v20H15v-20z
            M85 14.9571v20H65v-20z
          `})]})}),(0,r.jsx)(`rect`,{width:`100%`,height:`100%`,fill:`url(#certificatePattern)`})]})}),(0,r.jsx)(`div`,{className:`
              absolute
              -top-32
              -left-32
              w-[500px]
              h-[500px]
              rounded-full
              blur-3xl
              opacity-[0.05]
            `,style:{background:d}}),(0,r.jsx)(`div`,{className:`
              absolute
              -bottom-32
              -right-32
              w-[500px]
              h-[500px]
              rounded-full
              blur-3xl
              opacity-[0.05]
            `,style:{background:d}}),(0,r.jsx)(`div`,{className:`
              absolute
              inset-5
              rounded-[28px]
              border-[3px]
            `,style:{borderColor:d}}),(0,r.jsx)(`div`,{className:`
              absolute
              inset-9
              rounded-[24px]
              border
            `,style:{borderColor:`${d}55`}}),[`top-8 left-8 border-t-4 border-l-4 rounded-tl-3xl`,`top-8 right-8 border-t-4 border-r-4 rounded-tr-3xl`,`bottom-8 left-8 border-b-4 border-l-4 rounded-bl-3xl`,`bottom-8 right-8 border-b-4 border-r-4 rounded-br-3xl`].map((e,t)=>(0,r.jsx)(`div`,{className:`
                absolute
                w-24
                h-24
                ${e}
              `,style:{borderColor:d}},t)),(0,r.jsxs)(`div`,{className:`
              relative
              z-10
              h-full
              flex
              flex-col
              px-20
              py-12
            `,children:[(0,r.jsxs)(`div`,{children:[u.length>0&&(0,r.jsx)(`div`,{className:`
                    flex
                    justify-center
                    gap-8
                    mt-18
                    mb-12
                  `,children:u.map((e,t)=>(0,r.jsx)(`img`,{src:`${s}${e}`,className:`
                        h-14
                        object-contain
                      `},t))}),(0,r.jsxs)(`div`,{className:`text-center mt-4`,children:[(0,r.jsx)(`h1`,{className:`
                    text-6xl
                    font-black
                    tracking-[0.25em]
                  `,style:{color:d},children:`CERTIFICATE`}),(0,r.jsx)(`p`,{className:`
                    mt-2
                    uppercase
                    tracking-[0.35em]
                    text-xs
                    text-slate-500
                  `,children:`Certificate of Appreciation`})]})]}),(0,r.jsxs)(`div`,{className:`
                flex-1
                flex
                flex-col
                justify-center
                text-center
              `,children:[(0,r.jsx)(`p`,{className:`text-slate-500 text-lg`,children:`Diberikan Kepada`}),(0,r.jsx)(`h2`,{className:`
                  mt-5
                  text-6xl
                  font-serif
                  font-bold
                `,style:{color:p,textShadow:`0 4px 10px rgba(0,0,0,0.08)`},children:m}),(0,r.jsxs)(`div`,{className:`
                  flex
                  items-center
                  justify-center
                  gap-4
                  mt-8
                `,children:[(0,r.jsx)(`div`,{className:`w-32 h-px`,style:{background:d}}),(0,r.jsx)(`div`,{className:`
                    w-3
                    h-3
                    rotate-45
                  `,style:{background:d}}),(0,r.jsx)(`div`,{className:`w-32 h-px`,style:{background:d}})]}),(0,r.jsx)(`p`,{className:`mt-10 text-slate-600`,children:`Atas partisipasinya pada`}),(0,r.jsx)(`h3`,{className:`
                  text-3xl
                  font-bold
                  mt-4
                  text-slate-800
                `,children:c.event_name}),l.custom_text&&(0,r.jsx)(`p`,{className:`
                    mt-8
                    text-slate-600
                    leading-relaxed
                  `,children:l.custom_text})]}),(0,r.jsxs)(`div`,{className:`
                flex
                justify-between
                items-end
              `,children:[(0,r.jsxs)(`div`,{children:[(0,r.jsx)(`p`,{className:`text-sm text-slate-500`,children:`Nomor Sertifikat`}),(0,r.jsx)(`p`,{className:`
                    mt-2
                    font-semibold
                    tracking-wider
                  `,style:{color:d},children:c.nomor_sertifikat})]}),(0,r.jsx)(`div`,{className:`
                  relative
                  w-72
                  h-44
                `,children:(0,r.jsx)(`div`,{className:`
                    absolute
                    bottom-0
                    left-0
                    right-0
                    text-center
                  `,children:(0,r.jsxs)(`div`,{className:`
                      border-t
                      border-slate-400
                      pt-3
                    `,children:[l.signature_url&&(0,r.jsx)(`img`,{src:`${s}${l.signature_url}`,className:`
                          absolute
                          left-1/2
                          bottom-4
                          -translate-x-1/2
                          h-40
                          object-contain
                          z-20
                          opacity-95
                        `}),(0,r.jsx)(`p`,{className:`font-semibold text-lg`,children:l.signer_name}),(0,r.jsx)(`p`,{className:`text-sm text-slate-500`,children:l.signer_position})]})})})]})]})]})})})}export{i as default};