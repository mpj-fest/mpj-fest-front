import{a as e,n as t,t as n}from"./jsx-runtime-DUXOgzKQ.js";import{a as r,b as i,c as a,et as o,f as s,it as c,j as l,o as u,p as d}from"./index-BAf3QB88.js";import{i as f,n as p,r as m,t as h}from"./schemas-Dhzj8Dop.js";var g=h({email:p().min(3,`Email atau NIP wajib diisi`),password:p().min(8,`Minimal 8 karakter`)}),_=()=>o({mutationFn:r.login}),v=e(t(),1),y=n();function b({className:e,size:t=`default`,...n}){return(0,y.jsx)(`div`,{"data-slot":`card`,"data-size":t,className:u(`group/card flex flex-col gap-4 overflow-hidden rounded-xl bg-card py-4 text-sm text-card-foreground ring-1 ring-foreground/10 has-data-[slot=card-footer]:pb-0 has-[>img:first-child]:pt-0 data-[size=sm]:gap-3 data-[size=sm]:py-3 data-[size=sm]:has-data-[slot=card-footer]:pb-0 *:[img:first-child]:rounded-t-xl *:[img:last-child]:rounded-b-xl`,e),...n})}function x({className:e,...t}){return(0,y.jsx)(`div`,{"data-slot":`card-header`,className:u(`group/card-header @container/card-header grid auto-rows-min items-start gap-1 rounded-t-xl px-4 group-data-[size=sm]/card:px-3 has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto] [.border-b]:pb-4 group-data-[size=sm]/card:[.border-b]:pb-3`,e),...t})}function S({className:e,...t}){return(0,y.jsx)(`div`,{"data-slot":`card-content`,className:u(`px-4 group-data-[size=sm]/card:px-3`,e),...t})}var C=e=>typeof e==`boolean`?`${e}`:e===0?`0`:e,w=a,T=(e,t)=>n=>{if(t?.variants==null)return w(e,n?.class,n?.className);let{variants:r,defaultVariants:i}=t,a=Object.keys(r).map(e=>{let t=n?.[e],a=i?.[e];if(t===null)return null;let o=C(t)||C(a);return r[e][o]}),o=n&&Object.entries(n).reduce((e,t)=>{let[n,r]=t;return r===void 0||(e[n]=r),e},{});return w(e,a,t?.compoundVariants?.reduce((e,t)=>{let{class:n,className:r,...a}=t;return Object.entries(a).every(e=>{let[t,n]=e;return Array.isArray(n)?n.includes({...i,...o}[t]):{...i,...o}[t]===n})?[...e,n,r]:e},[]),n?.class,n?.className)};function E(e,t){if(typeof e==`function`)return e(t);e!=null&&(e.current=t)}function D(...e){return t=>{let n=!1,r=e.map(e=>{let r=E(e,t);return!n&&typeof r==`function`&&(n=!0),r});if(n)return()=>{for(let t=0;t<r.length;t++){let n=r[t];typeof n==`function`?n():E(e[t],null)}}}}function O(e){let t=A(e),n=v.forwardRef((e,n)=>{let{children:r,...i}=e,a=v.Children.toArray(r),o=a.find(M);if(o){let e=o.props.children,r=a.map(t=>t===o?v.Children.count(e)>1?v.Children.only(null):v.isValidElement(e)?e.props.children:null:t);return(0,y.jsx)(t,{...i,ref:n,children:v.isValidElement(e)?v.cloneElement(e,void 0,r):null})}return(0,y.jsx)(t,{...i,ref:n,children:r})});return n.displayName=`${e}.Slot`,n}var k=O(`Slot`);function A(e){let t=v.forwardRef((e,t)=>{let{children:n,...r}=e;if(v.isValidElement(n)){let e=P(n),i=N(r,n.props);return n.type!==v.Fragment&&(i.ref=t?D(t,e):e),v.cloneElement(n,i)}return v.Children.count(n)>1?v.Children.only(null):null});return t.displayName=`${e}.SlotClone`,t}var j=Symbol(`radix.slottable`);function M(e){return v.isValidElement(e)&&typeof e.type==`function`&&`__radixId`in e.type&&e.type.__radixId===j}function N(e,t){let n={...t};for(let r in t){let i=e[r],a=t[r];/^on[A-Z]/.test(r)?i&&a?n[r]=(...e)=>{let t=a(...e);return i(...e),t}:i&&(n[r]=i):r===`style`?n[r]={...i,...a}:r===`className`&&(n[r]=[i,a].filter(Boolean).join(` `))}return{...e,...n}}function P(e){let t=Object.getOwnPropertyDescriptor(e.props,`ref`)?.get,n=t&&`isReactWarning`in t&&t.isReactWarning;return n?e.ref:(t=Object.getOwnPropertyDescriptor(e,`ref`)?.get,n=t&&`isReactWarning`in t&&t.isReactWarning,n?e.props.ref:e.props.ref||e.ref)}var F=T(`group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4`,{variants:{variant:{default:`bg-primary text-primary-foreground hover:bg-primary/80`,outline:`border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50`,secondary:`bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground`,ghost:`hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50`,destructive:`bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40`,link:`text-primary underline-offset-4 hover:underline`},size:{default:`h-8 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2`,xs:`h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3`,sm:`h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5`,lg:`h-9 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2`,icon:`size-8`,"icon-xs":`size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3`,"icon-sm":`size-7 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-lg`,"icon-lg":`size-9`}},defaultVariants:{variant:`default`,size:`default`}});function I({className:e,variant:t=`default`,size:n=`default`,asChild:r=!1,...i}){return(0,y.jsx)(r?k:`button`,{"data-slot":`button`,"data-variant":t,"data-size":n,className:u(F({variant:t,size:n,className:e})),...i})}function L({className:e,type:t,...n}){return(0,y.jsx)(`input`,{type:t,"data-slot":`input`,className:u(`h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40`,e),...n})}function R(){let e=c(),t=s(),n=_(),r=n.error?.response?.data?.message,{register:i,handleSubmit:a,formState:{errors:o}}=f({resolver:m(g)}),l=t=>{switch(t){case`peserta`:e(`/participant`);break;case`juri`:e(`/judge`);break;case`admin_event`:e(`/admin-event`);break;case`super_admin`:e(`/super-admin`);break;default:e(`/`)}};return(0,y.jsxs)(b,{className:`
w-full
max-w-md
rounded-[32px]
border
border-slate-200/70
bg-white/85
backdrop-blur-xl
shadow-xl
`,children:[(0,y.jsx)(x,{className:`space-y-5 pb-2 text-center`,children:(0,y.jsx)(`img`,{src:`/mpj-vertical-color.png`,alt:`MPJ FEST`,className:`
    mx-auto
    h-28
    w-auto
    object-contain
  `})}),(0,y.jsx)(S,{className:`pt-6`,children:(0,y.jsxs)(`form`,{onSubmit:a(async e=>{try{let r=await n.mutateAsync(e),i=r?.data;if(!i)throw Error(`Respons login tidak valid.`);t.login(i,r.token),l(i.role)}catch(e){console.error(`Login error:`,e)}}),className:`space-y-5`,children:[r&&(0,y.jsx)(`div`,{className:`
        rounded-2xl
        border
        border-red-200
        bg-red-50
        px-4
        py-3
        text-sm
        text-red-600
        `,children:r}),(0,y.jsxs)(`div`,{className:`space-y-2`,children:[(0,y.jsx)(`label`,{className:`
        text-sm
        font-medium
        text-slate-700
        `,children:`Email atau NIP`}),(0,y.jsx)(L,{placeholder:`nama@email.com / 2601008`,className:`
        h-12
        rounded-2xl
        
        bg-white
        `,...i(`email`)}),o.email&&(0,y.jsx)(`p`,{className:`text-sm text-red-500`,children:o.email.message})]}),(0,y.jsxs)(`div`,{className:`space-y-2`,children:[(0,y.jsx)(`label`,{className:`
        text-sm
        font-medium
        text-slate-700
        `,children:`Password`}),(0,y.jsx)(L,{type:`password`,placeholder:`••••••••`,className:`
        h-12
        rounded-2xl
        
        bg-white
        `,...i(`password`)}),o.password&&(0,y.jsx)(`p`,{className:`text-sm text-red-500`,children:o.password.message})]}),(0,y.jsx)(I,{type:`submit`,disabled:n.isPending,className:`
      h-12
      w-full
      rounded-2xl
      bg-gradient-to-r
      from-[#2a7d4b]
      to-[#2a7d4bcc]
      font-semibold
      text-white
      shadow-lg
      transition-all
      hover:opacity-95
      `,children:n.isPending?`Memproses...`:`Masuk`}),(0,y.jsx)(`div`,{className:`pt-2`,children:(0,y.jsx)(`div`,{className:`h-px bg-slate-100`})}),(0,y.jsxs)(`p`,{className:`
      text-center
      text-xs
      text-slate-400
      `,children:[`© `,new Date().getFullYear(),` MPJ FEST`]})]})})]})}function z(){let{data:e}=i(),t=e?.data;return(0,y.jsxs)(y.Fragment,{children:[(0,y.jsx)(d,{children:(0,y.jsx)(`title`,{children:`Login | MPJ Fest`})}),(0,y.jsxs)(`section`,{className:`
    relative
    pt-10
    pb-12
    lg:min-h-[calc(100svh-88px)]
    lg:flex
    lg:items-center
    overflow-hidden
  `,children:[(0,y.jsxs)(`div`,{className:`absolute inset-0`,children:[(0,y.jsx)(`div`,{className:`absolute left-0 top-0 h-96 w-96 rounded-full bg-green-200/40 blur-3xl`}),(0,y.jsx)(`div`,{className:`absolute right-0 bottom-0 h-96 w-96 rounded-full bg-yellow-200/40 blur-3xl`})]}),(0,y.jsx)(`div`,{className:`container relative mx-auto px-6`,children:(0,y.jsxs)(`div`,{className:`grid items-center gap-16 lg:grid-cols-2`,children:[(0,y.jsxs)(`div`,{children:[(0,y.jsxs)(`span`,{className:`inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-700 ring-1 ring-emerald-200`,children:[(0,y.jsx)(l,{size:15}),t?.nama]}),(0,y.jsxs)(`h1`,{className:`
                mt-6
                text-6xl
                font-black
                leading-tight
                tracking-tight
                lg:text-7xl
              `,children:[`Portal Peserta`,(0,y.jsx)(`span`,{className:`block text-green-600`,children:`& Manajemen Festival`})]}),(0,y.jsx)(`p`,{className:`
                mt-8
                max-w-xl
                text-lg
                text-slate-600
              `,children:`Akses sistem pendaftaran peserta, penilaian lomba, administrasi event, dan monitoring festival secara real-time.`}),(0,y.jsxs)(`div`,{className:`mt-8 max-w-xl space-y-3 rounded-3xl border border-slate-200 bg-white/80 p-5 text-sm text-slate-600`,children:[(0,y.jsx)(`p`,{className:`font-semibold text-slate-800`,children:`Cara masuk`}),(0,y.jsxs)(`p`,{className:`flex gap-2`,children:[(0,y.jsx)(`span`,{className:`font-semibold text-[#2a7d4b]`,children:`1.`}),(0,y.jsxs)(`span`,{children:[(0,y.jsx)(`strong`,{children:`Admin Pesantren`}),` (pengurus pesantren): login memakai `,(0,y.jsx)(`strong`,{children:`NIP`}),` (Nomor Induk Pesantren) atau email, sandi yang Anda buat saat klaim akun.`]})]}),(0,y.jsxs)(`p`,{className:`flex gap-2`,children:[(0,y.jsx)(`span`,{className:`font-semibold text-[#2a7d4b]`,children:`2.`}),(0,y.jsxs)(`span`,{children:[(0,y.jsx)(`strong`,{children:`Anggota`}),`: login memakai `,(0,y.jsx)(`strong`,{children:`NIAM`}),` `,`(Nomor Induk Anggota Media) dengan sandi awal dari Admin Pesantren (bisa minta setel ulang kapan saja).`]})]}),(0,y.jsxs)(`p`,{className:`flex gap-2`,children:[(0,y.jsx)(`span`,{className:`font-semibold text-[#2a7d4b]`,children:`3.`}),(0,y.jsxs)(`span`,{children:[`Belum punya akun? Anggota tidak mendaftar sendiri — hubungi Admin Pesantren. Belum punya NIP?`,` `,(0,y.jsx)(`a`,{href:`https://apps.mediapondokjatim.id`,target:`_blank`,rel:`noreferrer`,className:`font-semibold text-[#2a7d4b] underline`,children:`urus di MPJApps`}),`.`]})]})]})]}),(0,y.jsx)(`div`,{className:`flex justify-center lg:justify-center`,children:(0,y.jsx)(R,{})})]})})]})]})}export{z as default};