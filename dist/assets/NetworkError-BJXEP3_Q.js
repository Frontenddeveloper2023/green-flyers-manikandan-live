import{a as t,j as e}from"./vendor-charts-B3TNPC0i.js";import{m as f}from"./vendor-framer-B4vP2gRx.js";import{c as m}from"./createLucideIcon-yp-ogYfN.js";import"./vendor-aos-BhS_OpJv.js";/**
 * @license lucide-react v0.545.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const x=[["path",{d:"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8",key:"v9h5vc"}],["path",{d:"M21 3v5h-5",key:"1q7to0"}],["path",{d:"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16",key:"3uifl3"}],["path",{d:"M8 16H3v5",key:"1cv678"}]],w=m("refresh-cw",x),v=()=>{const l="/green-flyers16404-error.gif",[c,n]=t.useState(!navigator.onLine),[r,i]=t.useState(!1);t.useEffect(()=>{const s=()=>{n(!1),window.location.reload()},o=()=>n(!0),a=()=>n(!0);return window.addEventListener("online",s),window.addEventListener("offline",o),window.addEventListener("network-error",a),()=>{window.removeEventListener("online",s),window.removeEventListener("offline",o),window.removeEventListener("network-error",a)}},[]);const d=()=>{i(!0),setTimeout(()=>{navigator.onLine&&(n(!1),window.location.reload()),i(!1)},1500)};return c?e.jsx("div",{className:"fixed inset-0 z-999999 flex items-center justify-center bg-black/50 backdrop-blur-sm",children:e.jsxs(f.div,{initial:{scale:.9,opacity:0},animate:{scale:1,opacity:1},exit:{scale:.9,opacity:0},className:"bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-2xl max-w-sm w-full text-center border border-gray-200",children:[e.jsx("div",{className:"flex justify-center mb-6",children:e.jsx("div",{className:"w-40",children:e.jsx("img",{src:l,alt:""})})}),e.jsx("h2",{className:"text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2",children:"Connection Lost"}),e.jsx("p",{className:"text-gray-500 dark:text-gray-400 mb-8",children:"Oops! It seems you're offline. Please check your internet connection and try again."}),e.jsx("div",{class:"p-10",children:e.jsx("button",{class:`relative inline-flex items-center justify-between\r
           bg-[#40B3A2] min-w-[10px]\r
           px-3 py-2\r
           text-white text-xs font-semibold\r
           tracking-[1.2px] uppercase\r
           rounded shadow-lg\r
           overflow-hidden\r
           hover:opacity-95 transition`,onClick:d,disabled:r,children:r?e.jsxs(e.Fragment,{children:[e.jsx(w,{className:"animate-spin mx-1",size:20}),"Retrying..."]}):"Retry Connection"})})]})}):null};export{v as default};
