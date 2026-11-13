import{a as j,j as s}from"./vendor-charts-B3TNPC0i.js";import{F as Y}from"./vendor-icons-core-CRzt5AMj.js";import{t as J}from"./vendor-icons-solid-DJ6RwC5o.js";import{b as K,e as Q}from"./adminService-Q3SHzHr7.js";import{s as E}from"./toast-DjsrJoA5.js";import{S as A}from"./index-CGVL3T2K.js";import{g as B}from"./vendor-aos-BhS_OpJv.js";import{r as X}from"./vendor-editor-NsIR_Xdy.js";import{L as Z}from"./vendor-react-D3kBuWf_.js";import"./index-D76JBEQu.js";import"./iconBase-B0o_771v.js";import"./vendor-state-CW6TeDbv.js";/* empty css                         */var ee=X();const N=B(ee);var te=["sitekey","onChange","theme","type","tabindex","onExpired","onErrored","size","stoken","grecaptcha","badge","hl","isolated"];function D(){return D=Object.assign?Object.assign.bind():function(t){for(var o=1;o<arguments.length;o++){var i=arguments[o];for(var r in i)Object.prototype.hasOwnProperty.call(i,r)&&(t[r]=i[r])}return t},D.apply(this,arguments)}function re(t,o){if(t==null)return{};var i={},r=Object.keys(t),n,p;for(p=0;p<r.length;p++)n=r[p],!(o.indexOf(n)>=0)&&(i[n]=t[n]);return i}function C(t){if(t===void 0)throw new ReferenceError("this hasn't been initialised - super() hasn't been called");return t}function ne(t,o){t.prototype=Object.create(o.prototype),t.prototype.constructor=t,M(t,o)}function M(t,o){return M=Object.setPrototypeOf?Object.setPrototypeOf.bind():function(r,n){return r.__proto__=n,r},M(t,o)}var T=(function(t){ne(o,t);function o(){var r;return r=t.call(this)||this,r.handleExpired=r.handleExpired.bind(C(r)),r.handleErrored=r.handleErrored.bind(C(r)),r.handleChange=r.handleChange.bind(C(r)),r.handleRecaptchaRef=r.handleRecaptchaRef.bind(C(r)),r}var i=o.prototype;return i.getCaptchaFunction=function(n){return this.props.grecaptcha?this.props.grecaptcha.enterprise?this.props.grecaptcha.enterprise[n]:this.props.grecaptcha[n]:null},i.getValue=function(){var n=this.getCaptchaFunction("getResponse");return n&&this._widgetId!==void 0?n(this._widgetId):null},i.getWidgetId=function(){return this.props.grecaptcha&&this._widgetId!==void 0?this._widgetId:null},i.execute=function(){var n=this.getCaptchaFunction("execute");if(n&&this._widgetId!==void 0)return n(this._widgetId);this._executeRequested=!0},i.executeAsync=function(){var n=this;return new Promise(function(p,v){n.executionResolve=p,n.executionReject=v,n.execute()})},i.reset=function(){var n=this.getCaptchaFunction("reset");n&&this._widgetId!==void 0&&n(this._widgetId)},i.forceReset=function(){var n=this.getCaptchaFunction("reset");n&&n()},i.handleExpired=function(){this.props.onExpired?this.props.onExpired():this.handleChange(null)},i.handleErrored=function(){this.props.onErrored&&this.props.onErrored(),this.executionReject&&(this.executionReject(),delete this.executionResolve,delete this.executionReject)},i.handleChange=function(n){this.props.onChange&&this.props.onChange(n),this.executionResolve&&(this.executionResolve(n),delete this.executionReject,delete this.executionResolve)},i.explicitRender=function(){var n=this.getCaptchaFunction("render");if(n&&this._widgetId===void 0){var p=document.createElement("div");this._widgetId=n(p,{sitekey:this.props.sitekey,callback:this.handleChange,theme:this.props.theme,type:this.props.type,tabindex:this.props.tabindex,"expired-callback":this.handleExpired,"error-callback":this.handleErrored,size:this.props.size,stoken:this.props.stoken,hl:this.props.hl,badge:this.props.badge,isolated:this.props.isolated}),this.captcha.appendChild(p)}this._executeRequested&&this.props.grecaptcha&&this._widgetId!==void 0&&(this._executeRequested=!1,this.execute())},i.componentDidMount=function(){this.explicitRender()},i.componentDidUpdate=function(){this.explicitRender()},i.handleRecaptchaRef=function(n){this.captcha=n},i.render=function(){var n=this.props;n.sitekey,n.onChange,n.theme,n.type,n.tabindex,n.onExpired,n.onErrored,n.size,n.stoken,n.grecaptcha,n.badge,n.hl,n.isolated;var p=re(n,te);return j.createElement("div",D({},p,{ref:this.handleRecaptchaRef}))},o})(j.Component);T.displayName="ReCAPTCHA";T.propTypes={sitekey:N.string.isRequired,onChange:N.func,grecaptcha:N.object,theme:N.oneOf(["dark","light"]),type:N.oneOf(["image","audio"]),tabindex:N.number,onExpired:N.func,onErrored:N.func,size:N.oneOf(["compact","normal","invisible"]),stoken:N.string,hl:N.string,badge:N.oneOf(["bottomright","bottomleft","inline"]),isolated:N.bool};T.defaultProps={onChange:function(){},theme:"light",type:"image",tabindex:0,size:"normal",badge:"bottomright"};var $={exports:{}},l={};/** @license React v16.13.1
 * react-is.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var H;function oe(){if(H)return l;H=1;var t=typeof Symbol=="function"&&Symbol.for,o=t?Symbol.for("react.element"):60103,i=t?Symbol.for("react.portal"):60106,r=t?Symbol.for("react.fragment"):60107,n=t?Symbol.for("react.strict_mode"):60108,p=t?Symbol.for("react.profiler"):60114,v=t?Symbol.for("react.provider"):60109,x=t?Symbol.for("react.context"):60110,S=t?Symbol.for("react.async_mode"):60111,h=t?Symbol.for("react.concurrent_mode"):60111,y=t?Symbol.for("react.forward_ref"):60112,c=t?Symbol.for("react.suspense"):60113,a=t?Symbol.for("react.suspense_list"):60120,u=t?Symbol.for("react.memo"):60115,d=t?Symbol.for("react.lazy"):60116,m=t?Symbol.for("react.block"):60121,R=t?Symbol.for("react.fundamental"):60117,O=t?Symbol.for("react.responder"):60118,_=t?Symbol.for("react.scope"):60119;function f(e){if(typeof e=="object"&&e!==null){var b=e.$$typeof;switch(b){case o:switch(e=e.type,e){case S:case h:case r:case p:case n:case c:return e;default:switch(e=e&&e.$$typeof,e){case x:case y:case d:case u:case v:return e;default:return b}}case i:return b}}}function w(e){return f(e)===h}return l.AsyncMode=S,l.ConcurrentMode=h,l.ContextConsumer=x,l.ContextProvider=v,l.Element=o,l.ForwardRef=y,l.Fragment=r,l.Lazy=d,l.Memo=u,l.Portal=i,l.Profiler=p,l.StrictMode=n,l.Suspense=c,l.isAsyncMode=function(e){return w(e)||f(e)===S},l.isConcurrentMode=w,l.isContextConsumer=function(e){return f(e)===x},l.isContextProvider=function(e){return f(e)===v},l.isElement=function(e){return typeof e=="object"&&e!==null&&e.$$typeof===o},l.isForwardRef=function(e){return f(e)===y},l.isFragment=function(e){return f(e)===r},l.isLazy=function(e){return f(e)===d},l.isMemo=function(e){return f(e)===u},l.isPortal=function(e){return f(e)===i},l.isProfiler=function(e){return f(e)===p},l.isStrictMode=function(e){return f(e)===n},l.isSuspense=function(e){return f(e)===c},l.isValidElementType=function(e){return typeof e=="string"||typeof e=="function"||e===r||e===h||e===p||e===n||e===c||e===a||typeof e=="object"&&e!==null&&(e.$$typeof===d||e.$$typeof===u||e.$$typeof===v||e.$$typeof===x||e.$$typeof===y||e.$$typeof===R||e.$$typeof===O||e.$$typeof===_||e.$$typeof===m)},l.typeOf=f,l}var G;function ae(){return G||(G=1,$.exports=oe()),$.exports}var F,W;function ie(){if(W)return F;W=1;var t=ae(),o={childContextTypes:!0,contextType:!0,contextTypes:!0,defaultProps:!0,displayName:!0,getDefaultProps:!0,getDerivedStateFromError:!0,getDerivedStateFromProps:!0,mixins:!0,propTypes:!0,type:!0},i={name:!0,length:!0,prototype:!0,caller:!0,callee:!0,arguments:!0,arity:!0},r={$$typeof:!0,render:!0,defaultProps:!0,displayName:!0,propTypes:!0},n={$$typeof:!0,compare:!0,defaultProps:!0,displayName:!0,propTypes:!0,type:!0},p={};p[t.ForwardRef]=r,p[t.Memo]=n;function v(d){return t.isMemo(d)?n:p[d.$$typeof]||o}var x=Object.defineProperty,S=Object.getOwnPropertyNames,h=Object.getOwnPropertySymbols,y=Object.getOwnPropertyDescriptor,c=Object.getPrototypeOf,a=Object.prototype;function u(d,m,R){if(typeof m!="string"){if(a){var O=c(m);O&&O!==a&&u(d,O,R)}var _=S(m);h&&(_=_.concat(h(m)));for(var f=v(d),w=v(m),e=0;e<_.length;++e){var b=_[e];if(!i[b]&&!(R&&R[b])&&!(w&&w[b])&&!(f&&f[b])){var g=y(m,b);try{x(d,b,g)}catch{}}}}return d}return F=u,F}var se=ie();const ce=B(se);function k(){return k=Object.assign||function(t){for(var o=1;o<arguments.length;o++){var i=arguments[o];for(var r in i)Object.prototype.hasOwnProperty.call(i,r)&&(t[r]=i[r])}return t},k.apply(this,arguments)}function de(t,o){if(t==null)return{};var i={},r=Object.keys(t),n,p;for(p=0;p<r.length;p++)n=r[p],!(o.indexOf(n)>=0)&&(i[n]=t[n]);return i}function le(t,o){t.prototype=Object.create(o.prototype),t.prototype.constructor=t,t.__proto__=o}var L={},pe=0;function ue(t,o){return o=o||{},function(r){var n=r.displayName||r.name||"Component",p=(function(x){le(S,x);function S(y,c){var a;return a=x.call(this,y,c)||this,a.state={},a.__scriptURL="",a}var h=S.prototype;return h.asyncScriptLoaderGetScriptLoaderID=function(){return this.__scriptLoaderID||(this.__scriptLoaderID="async-script-loader-"+pe++),this.__scriptLoaderID},h.setupScriptURL=function(){return this.__scriptURL=typeof t=="function"?t():t,this.__scriptURL},h.asyncScriptLoaderHandleLoad=function(c){var a=this;this.setState(c,function(){return a.props.asyncScriptOnLoad&&a.props.asyncScriptOnLoad(a.state)})},h.asyncScriptLoaderTriggerOnScriptLoaded=function(){var c=L[this.__scriptURL];if(!c||!c.loaded)throw new Error("Script is not loaded.");for(var a in c.observers)c.observers[a](c);delete window[o.callbackName]},h.componentDidMount=function(){var c=this,a=this.setupScriptURL(),u=this.asyncScriptLoaderGetScriptLoaderID(),d=o,m=d.globalName,R=d.callbackName,O=d.scriptId;if(m&&typeof window[m]<"u"&&(L[a]={loaded:!0,observers:{}}),L[a]){var _=L[a];if(_&&(_.loaded||_.errored)){this.asyncScriptLoaderHandleLoad(_);return}_.observers[u]=function(g){return c.asyncScriptLoaderHandleLoad(g)};return}var f={};f[u]=function(g){return c.asyncScriptLoaderHandleLoad(g)},L[a]={loaded:!1,observers:f};var w=document.createElement("script");w.src=a,w.async=!0;for(var e in o.attributes)w.setAttribute(e,o.attributes[e]);O&&(w.id=O);var b=function(P){if(L[a]){var V=L[a],I=V.observers;for(var U in I)P(I[U])&&delete I[U]}};R&&typeof window<"u"&&(window[R]=function(){return c.asyncScriptLoaderTriggerOnScriptLoaded()}),w.onload=function(){var g=L[a];g&&(g.loaded=!0,b(function(P){return R?!1:(P(g),!0)}))},w.onerror=function(){var g=L[a];g&&(g.errored=!0,b(function(P){return P(g),!0}))},document.body.appendChild(w)},h.componentWillUnmount=function(){var c=this.__scriptURL;if(o.removeOnUnmount===!0)for(var a=document.getElementsByTagName("script"),u=0;u<a.length;u+=1)a[u].src.indexOf(c)>-1&&a[u].parentNode&&a[u].parentNode.removeChild(a[u]);var d=L[c];d&&(delete d.observers[this.asyncScriptLoaderGetScriptLoaderID()],o.removeOnUnmount===!0&&delete L[c])},h.render=function(){var c=o.globalName,a=this.props;a.asyncScriptOnLoad;var u=a.forwardedRef,d=de(a,["asyncScriptOnLoad","forwardedRef"]);return c&&typeof window<"u"&&(d[c]=typeof window[c]<"u"?window[c]:void 0),d.ref=u,j.createElement(r,d)},S})(j.Component),v=j.forwardRef(function(x,S){return j.createElement(p,k({},x,{forwardedRef:S}))});return v.displayName="AsyncScriptLoader("+n+")",v.propTypes={asyncScriptOnLoad:N.func},ce(v,r)}}var q="onloadcallback",fe="grecaptcha";function z(){return typeof window<"u"&&window.recaptchaOptions||{}}function he(){var t=z(),o=t.useRecaptchaNet?"recaptcha.net":"www.google.com";return t.enterprise?"https://"+o+"/recaptcha/enterprise.js?onload="+q+"&render=explicit":"https://"+o+"/recaptcha/api.js?onload="+q+"&render=explicit"}const me=ue(he,{callbackName:q,globalName:fe,attributes:z().nonce?{nonce:z().nonce}:{}})(T),Ee=({cta:t,formContent:o,loading:i})=>{const[r,n]=j.useState({firstName:"",phone:"",email:"",message:""}),[p,v]=j.useState(!1),x=j.useRef(null);j.useEffect(()=>{const d=new IntersectionObserver(m=>{m[0].isIntersecting&&(v(!0),d.disconnect())},{rootMargin:"200px"});return x.current&&d.observe(x.current),()=>d.disconnect()},[]);const[S,h]=j.useState(!1),[y,c]=j.useState(null),a=d=>{n({...r,[d.target.id]:d.target.value})},u=async d=>{d.preventDefault();const m=(r.firstName||"").trim(),R=(r.phone||"").trim(),O=(r.message||"").trim(),_=/^[A-Za-z\s]+$/;if(!m){E.error("Name is required");return}if(m.length<3){E.error("Name must be at least 3 characters");return}if(m.length>50){E.error("Name must not exceed 50 characters");return}if(!_.test(m)){E.error("Name should only contain letters");return}if(R&&R.length>20){E.error("Phone Number must not exceed 20 characters");return}if(!O){E.error("Message is required");return}if(O.length>300){E.error("Message must not exceed 300 characters");return}if(!y){E.error("Please verify you are not a robot!",{autoClose:3e3});return}h(!0);const w=(({form:e})=>`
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
              You have received a new contact request from <strong>${String(e.firstName).trim()}</strong>:
            </p>

            <!-- Contact Details Box -->
            <table width="100%" cellpadding="10" cellspacing="0"
              style="margin-top:20px;border-collapse:collapse;border:1px solid #eaeaea;">
              
              <tr style="background:#f9f9f9;">
                <td style="width:140px;"><strong>Name</strong></td>
                <td>${e.firstName}</td>
              </tr>

              <tr>
                <td><strong>Email</strong></td>
                <td>${e.email}</td>
              </tr>

              <tr style="background:#f9f9f9;">
                <td><strong>Phone</strong></td>
                <td>${e.phone||"N/A"}</td>
              </tr>

              <tr>
                <td valign="top"><strong>Message</strong></td>
                <td>${e.message}</td>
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
`)({form:r});try{let e="greenflyersclub.India@gmail.com";try{const b=await K(),g=b?.data?.data||b?.data;g&&g.mail_from_address&&(e=g.mail_from_address)}catch{console.warn("Could not fetch SMTP settings, using default email.")}await Q({emailId:e,subject:"New Contact Form Submission",message:w}),E.success("Email sent successfully!",{autoClose:1500}),n({firstName:"",phone:"",email:"",message:""}),c(null),v(!1)}catch(e){console.error("Email send failed",e),E.error("Failed to send email",{autoClose:1500})}finally{h(!1)}};return s.jsx("section",{className:"contact-section py-4 py-lg-5",children:s.jsx("div",{className:"container position-relative",children:s.jsxs("div",{className:"row align-items-center position-relative",children:[i?s.jsxs("div",{className:"col-lg-6 mb-4 mb-lg-0",children:[s.jsx(A,{height:40,width:300,style:{marginBottom:15}}),s.jsx(A,{count:3}),s.jsx(A,{width:150,height:40,style:{marginTop:20}})]}):t&&s.jsxs("div",{className:"col-lg-6 mb-4 mb-lg-0",children:[s.jsx("h2",{className:"section-title mb-3",children:t.title}),s.jsx("p",{className:"contact-description mb-4 whitespace-pre-line",children:t.description}),s.jsx("div",{className:"d-flex flex-wrap gap-3",children:s.jsxs(Z,{to:"/login",className:"btn btn-outline-primary",children:[s.jsx(Y,{icon:J,className:"me-2"}),t.button_name||t.button_text||t.buttonText||t.btn_text||localStorage.getItem("cta2_button_name")||localStorage.getItem("cta2_button_text")||"Get Started Today"]})})]}),s.jsx("div",{className:"col-lg-6",children:s.jsxs("div",{className:"contact-form-card shadow-sm border-0 position-relative",children:[s.jsx("h4",{className:"mb-2",children:Array.isArray(o)?o[0]?.title:o?.title||"Get Started Today"}),s.jsx("p",{className:"text-muted mb-3",children:Array.isArray(o)?o[0]?.description:o?.description||"We'll help you make a real impact"}),s.jsxs("form",{onSubmit:u,children:[s.jsxs("div",{className:"row g-2 mb-2",children:[s.jsxs("div",{className:"col-md-6",children:[s.jsx("label",{className:"form-label mb-1",children:"Name *"}),s.jsx("input",{type:"text",id:"firstName",className:"form-control form-control-compact",value:r.firstName,onChange:a,required:!0,placeholder:"Name",minLength:"3",maxLength:"50"})]}),s.jsxs("div",{className:"col-md-6",children:[s.jsx("label",{className:"form-label mb-1",children:"Phone Number"}),s.jsx("input",{type:"tel",id:"phone",className:"form-control form-control-compact",value:r.phone,onChange:a,placeholder:"Phone Number (Optional)",maxLength:"20"})]})]}),s.jsxs("div",{className:"mb-2",children:[s.jsx("label",{className:"form-label mb-1",children:"Email Address *"}),s.jsx("input",{type:"email",id:"email",className:"form-control form-control-compact",value:r.email,onChange:a,required:!0,placeholder:"Enter your email"})]}),s.jsxs("div",{className:"mb-2",children:[s.jsxs("div",{className:"d-flex justify-content-between align-items-center mb-1",children:[s.jsx("label",{className:"form-label mb-0",children:"Your Message *"}),s.jsxs("span",{className:"char-counter text-muted",children:[r.message.length,"/300"]})]}),s.jsx("textarea",{id:"message",rows:"3",className:"form-control form-control-compact message-textarea",value:r.message,onChange:a,required:!0,maxLength:"300",placeholder:"Add details of your Org and Trips as applicable"})]}),s.jsx("div",{ref:x,className:"mb-2 d-flex justify-content-center",style:{minHeight:"78px"},children:p&&s.jsx(me,{sitekey:"6LfQyKosAAAAAJyHsl5XwibPgl17Ruz058d_5J3J",onChange:c})}),s.jsx("button",{type:"submit",className:"btn btn-success w-100 btn-compact",disabled:S,children:S?"Sending...":"Contact Us"})]})]})})]})})})};export{Ee as default};
