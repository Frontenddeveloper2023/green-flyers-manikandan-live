import{a as j,j as s}from"./vendor-charts-B3TNPC0i.js";import{F as Y}from"./vendor-icons-core-CRzt5AMj.js";import{o as J}from"./vendor-icons-solid-6LxNptEP.js";import{b as K,e as Q}from"./adminService-C77Ez2bG.js";import{s as E}from"./toast-B8BzJNaR.js";import{S as $}from"./index-CCzmfyy6.js";import{g as B}from"./vendor-aos-BhS_OpJv.js";import{r as X}from"./vendor-editor-NsIR_Xdy.js";import{L as Z}from"./vendor-react-D3kBuWf_.js";import"./index-D76JBEQu.js";import"./iconBase-B0o_771v.js";import"./vendor-state-CW6TeDbv.js";/* empty css                         */var ee=X();const S=B(ee);var te=["sitekey","onChange","theme","type","tabindex","onExpired","onErrored","size","stoken","grecaptcha","badge","hl","isolated"];function D(){return D=Object.assign?Object.assign.bind():function(r){for(var a=1;a<arguments.length;a++){var i=arguments[a];for(var t in i)Object.prototype.hasOwnProperty.call(i,t)&&(r[t]=i[t])}return r},D.apply(this,arguments)}function re(r,a){if(r==null)return{};var i={},t=Object.keys(r),n,p;for(p=0;p<t.length;p++)n=t[p],!(a.indexOf(n)>=0)&&(i[n]=r[n]);return i}function P(r){if(r===void 0)throw new ReferenceError("this hasn't been initialised - super() hasn't been called");return r}function ne(r,a){r.prototype=Object.create(a.prototype),r.prototype.constructor=r,M(r,a)}function M(r,a){return M=Object.setPrototypeOf?Object.setPrototypeOf.bind():function(t,n){return t.__proto__=n,t},M(r,a)}var A=(function(r){ne(a,r);function a(){var t;return t=r.call(this)||this,t.handleExpired=t.handleExpired.bind(P(t)),t.handleErrored=t.handleErrored.bind(P(t)),t.handleChange=t.handleChange.bind(P(t)),t.handleRecaptchaRef=t.handleRecaptchaRef.bind(P(t)),t}var i=a.prototype;return i.getCaptchaFunction=function(n){return this.props.grecaptcha?this.props.grecaptcha.enterprise?this.props.grecaptcha.enterprise[n]:this.props.grecaptcha[n]:null},i.getValue=function(){var n=this.getCaptchaFunction("getResponse");return n&&this._widgetId!==void 0?n(this._widgetId):null},i.getWidgetId=function(){return this.props.grecaptcha&&this._widgetId!==void 0?this._widgetId:null},i.execute=function(){var n=this.getCaptchaFunction("execute");if(n&&this._widgetId!==void 0)return n(this._widgetId);this._executeRequested=!0},i.executeAsync=function(){var n=this;return new Promise(function(p,v){n.executionResolve=p,n.executionReject=v,n.execute()})},i.reset=function(){var n=this.getCaptchaFunction("reset");n&&this._widgetId!==void 0&&n(this._widgetId)},i.forceReset=function(){var n=this.getCaptchaFunction("reset");n&&n()},i.handleExpired=function(){this.props.onExpired?this.props.onExpired():this.handleChange(null)},i.handleErrored=function(){this.props.onErrored&&this.props.onErrored(),this.executionReject&&(this.executionReject(),delete this.executionResolve,delete this.executionReject)},i.handleChange=function(n){this.props.onChange&&this.props.onChange(n),this.executionResolve&&(this.executionResolve(n),delete this.executionReject,delete this.executionResolve)},i.explicitRender=function(){var n=this.getCaptchaFunction("render");if(n&&this._widgetId===void 0){var p=document.createElement("div");this._widgetId=n(p,{sitekey:this.props.sitekey,callback:this.handleChange,theme:this.props.theme,type:this.props.type,tabindex:this.props.tabindex,"expired-callback":this.handleExpired,"error-callback":this.handleErrored,size:this.props.size,stoken:this.props.stoken,hl:this.props.hl,badge:this.props.badge,isolated:this.props.isolated}),this.captcha.appendChild(p)}this._executeRequested&&this.props.grecaptcha&&this._widgetId!==void 0&&(this._executeRequested=!1,this.execute())},i.componentDidMount=function(){this.explicitRender()},i.componentDidUpdate=function(){this.explicitRender()},i.handleRecaptchaRef=function(n){this.captcha=n},i.render=function(){var n=this.props;n.sitekey,n.onChange,n.theme,n.type,n.tabindex,n.onExpired,n.onErrored,n.size,n.stoken,n.grecaptcha,n.badge,n.hl,n.isolated;var p=re(n,te);return j.createElement("div",D({},p,{ref:this.handleRecaptchaRef}))},a})(j.Component);A.displayName="ReCAPTCHA";A.propTypes={sitekey:S.string.isRequired,onChange:S.func,grecaptcha:S.object,theme:S.oneOf(["dark","light"]),type:S.oneOf(["image","audio"]),tabindex:S.number,onExpired:S.func,onErrored:S.func,size:S.oneOf(["compact","normal","invisible"]),stoken:S.string,hl:S.string,badge:S.oneOf(["bottomright","bottomleft","inline"]),isolated:S.bool};A.defaultProps={onChange:function(){},theme:"light",type:"image",tabindex:0,size:"normal",badge:"bottomright"};var I={exports:{}},l={};/** @license React v16.13.1
 * react-is.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var H;function ae(){if(H)return l;H=1;var r=typeof Symbol=="function"&&Symbol.for,a=r?Symbol.for("react.element"):60103,i=r?Symbol.for("react.portal"):60106,t=r?Symbol.for("react.fragment"):60107,n=r?Symbol.for("react.strict_mode"):60108,p=r?Symbol.for("react.profiler"):60114,v=r?Symbol.for("react.provider"):60109,x=r?Symbol.for("react.context"):60110,N=r?Symbol.for("react.async_mode"):60111,m=r?Symbol.for("react.concurrent_mode"):60111,y=r?Symbol.for("react.forward_ref"):60112,c=r?Symbol.for("react.suspense"):60113,o=r?Symbol.for("react.suspense_list"):60120,f=r?Symbol.for("react.memo"):60115,d=r?Symbol.for("react.lazy"):60116,g=r?Symbol.for("react.block"):60121,R=r?Symbol.for("react.fundamental"):60117,L=r?Symbol.for("react.responder"):60118,_=r?Symbol.for("react.scope"):60119;function h(e){if(typeof e=="object"&&e!==null){var b=e.$$typeof;switch(b){case a:switch(e=e.type,e){case N:case m:case t:case p:case n:case c:return e;default:switch(e=e&&e.$$typeof,e){case x:case y:case d:case f:case v:return e;default:return b}}case i:return b}}}function u(e){return h(e)===m}return l.AsyncMode=N,l.ConcurrentMode=m,l.ContextConsumer=x,l.ContextProvider=v,l.Element=a,l.ForwardRef=y,l.Fragment=t,l.Lazy=d,l.Memo=f,l.Portal=i,l.Profiler=p,l.StrictMode=n,l.Suspense=c,l.isAsyncMode=function(e){return u(e)||h(e)===N},l.isConcurrentMode=u,l.isContextConsumer=function(e){return h(e)===x},l.isContextProvider=function(e){return h(e)===v},l.isElement=function(e){return typeof e=="object"&&e!==null&&e.$$typeof===a},l.isForwardRef=function(e){return h(e)===y},l.isFragment=function(e){return h(e)===t},l.isLazy=function(e){return h(e)===d},l.isMemo=function(e){return h(e)===f},l.isPortal=function(e){return h(e)===i},l.isProfiler=function(e){return h(e)===p},l.isStrictMode=function(e){return h(e)===n},l.isSuspense=function(e){return h(e)===c},l.isValidElementType=function(e){return typeof e=="string"||typeof e=="function"||e===t||e===m||e===p||e===n||e===c||e===o||typeof e=="object"&&e!==null&&(e.$$typeof===d||e.$$typeof===f||e.$$typeof===v||e.$$typeof===x||e.$$typeof===y||e.$$typeof===R||e.$$typeof===L||e.$$typeof===_||e.$$typeof===g)},l.typeOf=h,l}var G;function oe(){return G||(G=1,I.exports=ae()),I.exports}var F,W;function ie(){if(W)return F;W=1;var r=oe(),a={childContextTypes:!0,contextType:!0,contextTypes:!0,defaultProps:!0,displayName:!0,getDefaultProps:!0,getDerivedStateFromError:!0,getDerivedStateFromProps:!0,mixins:!0,propTypes:!0,type:!0},i={name:!0,length:!0,prototype:!0,caller:!0,callee:!0,arguments:!0,arity:!0},t={$$typeof:!0,render:!0,defaultProps:!0,displayName:!0,propTypes:!0},n={$$typeof:!0,compare:!0,defaultProps:!0,displayName:!0,propTypes:!0,type:!0},p={};p[r.ForwardRef]=t,p[r.Memo]=n;function v(d){return r.isMemo(d)?n:p[d.$$typeof]||a}var x=Object.defineProperty,N=Object.getOwnPropertyNames,m=Object.getOwnPropertySymbols,y=Object.getOwnPropertyDescriptor,c=Object.getPrototypeOf,o=Object.prototype;function f(d,g,R){if(typeof g!="string"){if(o){var L=c(g);L&&L!==o&&f(d,L,R)}var _=N(g);m&&(_=_.concat(m(g)));for(var h=v(d),u=v(g),e=0;e<_.length;++e){var b=_[e];if(!i[b]&&!(R&&R[b])&&!(u&&u[b])&&!(h&&h[b])){var w=y(g,b);try{x(d,b,w)}catch{}}}}return d}return F=f,F}var se=ie();const ce=B(se);function k(){return k=Object.assign||function(r){for(var a=1;a<arguments.length;a++){var i=arguments[a];for(var t in i)Object.prototype.hasOwnProperty.call(i,t)&&(r[t]=i[t])}return r},k.apply(this,arguments)}function de(r,a){if(r==null)return{};var i={},t=Object.keys(r),n,p;for(p=0;p<t.length;p++)n=t[p],!(a.indexOf(n)>=0)&&(i[n]=r[n]);return i}function le(r,a){r.prototype=Object.create(a.prototype),r.prototype.constructor=r,r.__proto__=a}var O={},pe=0;function ue(r,a){return a=a||{},function(t){var n=t.displayName||t.name||"Component",p=(function(x){le(N,x);function N(y,c){var o;return o=x.call(this,y,c)||this,o.state={},o.__scriptURL="",o}var m=N.prototype;return m.asyncScriptLoaderGetScriptLoaderID=function(){return this.__scriptLoaderID||(this.__scriptLoaderID="async-script-loader-"+pe++),this.__scriptLoaderID},m.setupScriptURL=function(){return this.__scriptURL=typeof r=="function"?r():r,this.__scriptURL},m.asyncScriptLoaderHandleLoad=function(c){var o=this;this.setState(c,function(){return o.props.asyncScriptOnLoad&&o.props.asyncScriptOnLoad(o.state)})},m.asyncScriptLoaderTriggerOnScriptLoaded=function(){var c=O[this.__scriptURL];if(!c||!c.loaded)throw new Error("Script is not loaded.");for(var o in c.observers)c.observers[o](c);delete window[a.callbackName]},m.componentDidMount=function(){var c=this,o=this.setupScriptURL(),f=this.asyncScriptLoaderGetScriptLoaderID(),d=a,g=d.globalName,R=d.callbackName,L=d.scriptId;if(g&&typeof window[g]<"u"&&(O[o]={loaded:!0,observers:{}}),O[o]){var _=O[o];if(_&&(_.loaded||_.errored)){this.asyncScriptLoaderHandleLoad(_);return}_.observers[f]=function(w){return c.asyncScriptLoaderHandleLoad(w)};return}var h={};h[f]=function(w){return c.asyncScriptLoaderHandleLoad(w)},O[o]={loaded:!1,observers:h};var u=document.createElement("script");u.src=o,u.async=!0;for(var e in a.attributes)u.setAttribute(e,a.attributes[e]);L&&(u.id=L);var b=function(C){if(O[o]){var V=O[o],T=V.observers;for(var z in T)C(T[z])&&delete T[z]}};R&&typeof window<"u"&&(window[R]=function(){return c.asyncScriptLoaderTriggerOnScriptLoaded()}),u.onload=function(){var w=O[o];w&&(w.loaded=!0,b(function(C){return R?!1:(C(w),!0)}))},u.onerror=function(){var w=O[o];w&&(w.errored=!0,b(function(C){return C(w),!0}))},document.body.appendChild(u)},m.componentWillUnmount=function(){var c=this.__scriptURL;if(a.removeOnUnmount===!0)for(var o=document.getElementsByTagName("script"),f=0;f<o.length;f+=1)o[f].src.indexOf(c)>-1&&o[f].parentNode&&o[f].parentNode.removeChild(o[f]);var d=O[c];d&&(delete d.observers[this.asyncScriptLoaderGetScriptLoaderID()],a.removeOnUnmount===!0&&delete O[c])},m.render=function(){var c=a.globalName,o=this.props;o.asyncScriptOnLoad;var f=o.forwardedRef,d=de(o,["asyncScriptOnLoad","forwardedRef"]);return c&&typeof window<"u"&&(d[c]=typeof window[c]<"u"?window[c]:void 0),d.ref=f,j.createElement(t,d)},N})(j.Component),v=j.forwardRef(function(x,N){return j.createElement(p,k({},x,{forwardedRef:N}))});return v.displayName="AsyncScriptLoader("+n+")",v.propTypes={asyncScriptOnLoad:S.func},ce(v,t)}}var q="onloadcallback",fe="grecaptcha";function U(){return typeof window<"u"&&window.recaptchaOptions||{}}function he(){var r=U(),a=r.useRecaptchaNet?"recaptcha.net":"www.google.com";return r.enterprise?"https://"+a+"/recaptcha/enterprise.js?onload="+q+"&render=explicit":"https://"+a+"/recaptcha/api.js?onload="+q+"&render=explicit"}const me=ue(he,{callbackName:q,globalName:fe,attributes:U().nonce?{nonce:U().nonce}:{}})(A),Ee=({cta:r,formContent:a,loading:i})=>{const[t,n]=j.useState({firstName:"",lastName:"",email:"",phone:"",message:""}),[p,v]=j.useState(!1),x=j.useRef(null);j.useEffect(()=>{const d=new IntersectionObserver(g=>{g[0].isIntersecting&&(v(!0),d.disconnect())},{rootMargin:"200px"});return x.current&&d.observe(x.current),()=>d.disconnect()},[]);const[N,m]=j.useState(!1),[y,c]=j.useState(null),o=d=>{n({...t,[d.target.id]:d.target.value})},f=async d=>{d.preventDefault();const g=(t.firstName||"").trim(),R=(t.lastName||"").trim(),L=/^[A-Za-z\s]+$/;if(!g){E.error("First Name is required");return}if(g.length<3){E.error("First Name must be at least 3 characters");return}if(g.length>15){E.error("First Name must not exceed 15 characters");return}if(!L.test(g)){E.error("First Name should only contain letters");return}if(!R){E.error("Last Name is required");return}if(R.length>15){E.error("Last Name must not exceed 15 characters");return}if(!L.test(R)){E.error("Last Name should only contain letters");return}if(!y){E.error("Please verify you are not a robot!",{autoClose:3e3});return}m(!0);const h=(({form:u})=>`
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>New Contact Request</title>
</head>

<body style="margin:0;padding:0;background-color:#f4f6f8;font-family:Arial,Helvetica,sans-serif;">

<table width="100%" cellpadding="0" cellspacing="0">
  <tr>
    <td align="center" style="padding:40px 0;">
      
      <table width="600" cellpadding="0" cellspacing="0"
        style="background:#ffffff;border-radius:8px;box-shadow:0 2px 8px rgba(0,0,0,0.05);">

        <!-- Header -->
        <tr>
          <td style="padding:16px 32px;border-bottom:1px solid #eaeaea;">
            <h2 style="margin:0;color:#2e7d32;">Green Flyers Club</h2>
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="padding:8px 32px 32px;">

            <h3 style="color:#2e7d32;margin-top:0;">
              New Contact Request
            </h3>

            <p style="font-size:15px;color:#333;margin-top:0;">
              You have received a new contact request from <strong>${String(u.firstName).trim()} ${String(u.lastName).trim()}</strong>:
            </p>

            <!-- Contact Details Box -->
            <table width="100%" cellpadding="10" cellspacing="0"
              style="margin-top:20px;border-collapse:collapse;border:1px solid #eaeaea;">
              
              <tr style="background:#f9f9f9;">
                <td style="width:140px;"><strong>Name</strong></td>
                <td>${u.firstName} ${u.lastName}</td>
              </tr>

              <tr>
                <td><strong>Email</strong></td>
                <td>${u.email}</td>
              </tr>

              <tr style="background:#f9f9f9;">
                <td><strong>Phone</strong></td>
                <td>${u.phone||"N/A"}</td>
              </tr>

              <tr>
                <td valign="top"><strong>Message</strong></td>
                <td>${u.message}</td>
              </tr>
            </table>

            <p style="font-size:14px;color:#555;margin-top:24px;">
              Please respond to this request at your earliest convenience.
            </p>

            <p style="font-size:14px;color:#333;margin-top:30px;">
              Regards,<br/>
              <strong>Green Flyers Club</strong>
            </p>

          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="
            padding:16px 32px;
            background:#fafafa;
            border-top:1px solid #eaeaea;
            font-size:12px;
            color:#777;
            text-align:center;
          ">
            © ${new Date().getFullYear()} Green Flyers Club. All rights reserved.
          </td>
        </tr>

      </table>

    </td>
  </tr>
</table>

</body>
</html>
`)({form:t});try{let u="greenflyersclub.India@gmail.com";try{const e=await K(),b=e?.data?.data||e?.data;b&&b.mail_from_address&&(u=b.mail_from_address)}catch{console.warn("Could not fetch SMTP settings, using default email.")}await Q({emailId:u,subject:"New Contact Form Submission",message:h}),E.success("Email sent successfully!",{autoClose:1500}),n({firstName:"",lastName:"",email:"",phone:"",message:""}),c(null),v(!1)}catch(u){console.error("Email send failed",u),E.error("Failed to send email",{autoClose:1500})}finally{m(!1)}};return s.jsx("section",{className:"contact-section py-5",children:s.jsx("div",{className:"container position-relative",children:s.jsxs("div",{className:"row align-items-center position-relative",children:[i?s.jsxs("div",{className:"col-lg-6 mb-4 mb-lg-0",children:[s.jsx($,{height:40,width:300,style:{marginBottom:15}}),s.jsx($,{count:3}),s.jsx($,{width:150,height:40,style:{marginTop:20}})]}):r&&s.jsxs("div",{className:"col-lg-6 mb-4 mb-lg-0",children:[s.jsx("h2",{className:"section-title mb-3",children:r.title}),s.jsx("p",{className:"contact-description mb-4 whitespace-pre-line",children:r.description}),s.jsx("div",{className:"d-flex flex-wrap gap-3",children:s.jsxs(Z,{to:"/login",className:"btn btn-outline-primary",children:[s.jsx(Y,{icon:J})," Get Started Today"]})})]}),s.jsx("div",{className:"col-lg-6",children:s.jsxs("div",{className:"contact-form-card shadow-sm border-0 p-5 position-relative",children:[s.jsx("h4",{className:"mb-3",children:Array.isArray(a)?a[0]?.title:a?.title||"Get Started Today"}),s.jsx("p",{className:"text-muted mb-4",children:Array.isArray(a)?a[0]?.description:a?.description||"We'll help you make a real impact"}),s.jsxs("form",{onSubmit:f,children:[s.jsxs("div",{className:"row",children:[s.jsxs("div",{className:"col-md-6 mb-3",children:[s.jsx("label",{className:"form-label",children:"First Name *"}),s.jsx("input",{type:"text",id:"firstName",className:"form-control",value:t.firstName,onChange:o,required:!0,placeholder:"Enter your first name",minLength:"3",maxLength:"15"})]}),s.jsxs("div",{className:"col-md-6 mb-3",children:[s.jsx("label",{className:"form-label",children:"Last Name *"}),s.jsx("input",{type:"text",id:"lastName",className:"form-control",value:t.lastName,onChange:o,required:!0,placeholder:"Enter your last name",minLength:"1",maxLength:"15"})]})]}),s.jsx("div",{className:"row",children:s.jsxs("div",{className:"col-md-12 mb-3",children:[s.jsx("label",{className:"form-label",children:"Email Address *"}),s.jsx("input",{type:"email",id:"email",className:"form-control",value:t.email,onChange:o,required:!0,placeholder:"Enter your email"})]})}),s.jsxs("div",{className:"mb-3",children:[s.jsx("label",{className:"form-label",children:"Phone Number"}),s.jsx("input",{type:"tel",id:"phone",className:"form-control",value:t.phone,onChange:o,placeholder:"Enter your phone number"})]}),s.jsxs("div",{className:"mb-3",children:[s.jsx("label",{className:"form-label",children:"Your Message *"}),s.jsx("textarea",{id:"message",rows:"4",className:"form-control",value:t.message,onChange:o,required:!0,placeholder:"Add details of your Organisation and Website URL"})]}),s.jsx("div",{ref:x,className:"mb-3",style:{minHeight:"80px"},children:p&&s.jsx(me,{sitekey:"6LfQyKosAAAAAJyHsl5XwibPgl17Ruz058d_5J3J",onChange:c})}),s.jsx("button",{type:"submit",className:"btn btn-success w-100",disabled:N,children:N?"Sending...":"Contact Us"})]})]})})]})})})};export{Ee as default};
