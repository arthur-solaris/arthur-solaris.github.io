import{W as yy,A as _y,S as vy,F as Ey,P as Ty,a as wy,D as Iy,b as Ch,G as kh,c as Ay,d as Dh,V as by,e as xh,M as qo,f as Nh,g as $o,T as Sy,B as qc,h as Ry,L as Mh,i as Vh,j as As,k as Py,l as Cy}from"./three-CoMqLZUo.js";import{g as me,L as ky}from"./motion-DKHPYomC.js";(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))r(i);new MutationObserver(i=>{for(const s of i)if(s.type==="childList")for(const a of s.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&r(a)}).observe(document,{childList:!0,subtree:!0});function t(i){const s={};return i.integrity&&(s.integrity=i.integrity),i.referrerPolicy&&(s.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?s.credentials="include":i.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function r(i){if(i.ep)return;i.ep=!0;const s=t(i);fetch(i.href,s)}})();function Dy({onStageChange:n,onProgress:e}={}){const t=document.getElementById("heroCanvas"),r=document.getElementById("hero");if(!t||!r)return null;const i=window.matchMedia("(prefers-reduced-motion: reduce)");let s;try{s=new yy({canvas:t,antialias:!0,alpha:!1,powerPreference:"high-performance"})}catch{return xy(t,r)}s.setClearColor(594190,1),s.toneMapping=_y,s.toneMappingExposure=1.12;const a=new vy;a.fog=new Ey(594190,.048);const c=new Ty(42,1,.1,100);c.position.set(0,0,9.6);const u=new wy(2968126,.9);a.add(u);const d=new Iy(16179124,2.8);d.position.set(6,7,8),a.add(d);const f=new Ch(5147248,3.2,18);f.position.set(-5,-4,4),a.add(f);const g=new Ch(15057540,3.8,12);g.position.set(0,0,1.5),a.add(g);const m=new kh;a.add(m);const E={uTime:{value:0},uStage:{value:0},uCoronaBoost:{value:1},uPointer:{value:new by(0,0)}},R=new Ay(7.2,7.2),N=new Dh({transparent:!0,depthWrite:!1,blending:xh,uniforms:E,vertexShader:`
      varying vec2 vUv;
      void main() {
        vUv = uv * 2.0 - 1.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uCoronaBoost;
      uniform vec2 uPointer;
      varying vec2 vUv;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash(i);
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }
      float fbm(vec2 p) {
        float v = 0.0;
        float amp = 0.5;
        for (int i = 0; i < 4; i++) {
          v += amp * noise(p);
          p *= 2.03;
          amp *= 0.5;
        }
        return v;
      }

      void main() {
        vec2 uv = vUv;
        float r = length(uv);
        float ang = atan(uv.y, uv.x);

        // Solar flare filaments around eclipse rim (radius ~ 0.34)
        float rimRadius = 0.345;
        vec2 polar = vec2(cos(ang) * 2.2, sin(ang) * 2.2);
        float n1 = fbm(polar * 1.4 + vec2(uTime * 0.16, -uTime * 0.11));
        float n2 = fbm(polar * 3.1 - vec2(uTime * 0.24, uTime * 0.14));
        float flare = (n1 * 0.65 + n2 * 0.35);

        // Crisp eclipse ring glow
        float distFromRim = r - rimRadius;
        float sharpRim = exp(-abs(distFromRim) * 28.0) * (0.75 + 0.45 * flare);
        float outerCorona = smoothstep(rimRadius - 0.02, rimRadius + 0.03, r)
          * exp(-max(0.0, distFromRim) * (4.1 - flare * 1.45));

        // Emerald-jade deep outer atmosphere
        float emeraldMist = exp(-max(0.0, r - 0.28) * 2.35) * (0.28 + 0.35 * n1);

        // Subtle diamond-ring glint that tracks pointer angle
        float pointerAng = atan(uPointer.y + 0.25, uPointer.x + 0.35);
        float angDiff = cos(ang - pointerAng);
        float diamondGlint = pow(max(0.0, angDiff), 14.0) * exp(-abs(distFromRim) * 22.0) * 0.95;

        // Eclipse dark core mask
        float coreMask = smoothstep(rimRadius - 0.022, rimRadius + 0.008, r);

        vec3 brassBright = vec3(0.95, 0.84, 0.62);
        vec3 brassMid    = vec3(0.78, 0.63, 0.40);
        vec3 emeraldDeep = vec3(0.18, 0.39, 0.31);

        vec3 col = vec3(0.0);
        col += brassBright * (sharpRim * 0.95 + diamondGlint);
        col += brassMid * outerCorona * (0.58 + 0.35 * flare) * uCoronaBoost;
        col += emeraldDeep * emeraldMist * 0.55;

        // Soft edge fade
        float edgeFade = smoothstep(1.0, 0.62, r);
        col *= coreMask * edgeFade;

        float alpha = clamp(length(col) * 1.15, 0.0, 1.0);
        gl_FragColor = vec4(col, alpha);
      }
    `}),k=new qo(R,N);k.position.z=-.35,m.add(k);const K=new Nh(1.18,48,48),F=new $o({color:594447,roughness:.55,metalness:.35}),X=new qo(K,F);m.add(X);const O=new kh;m.add(O);const Me=new $o({color:13939321,metalness:.88,roughness:.24,emissive:3877909,emissiveIntensity:.28}),se=new $o({color:12162137,metalness:.82,roughness:.32,transparent:!0,opacity:.72}),y=[{r:1.56,tube:.015,rx:1.15,ry:.22,rz:.1,speedX:.12,speedY:.24,mat:Me},{r:1.92,tube:.012,rx:-.68,ry:.84,rz:.35,speedX:-.09,speedY:.18,mat:se},{r:2.28,tube:.017,rx:.52,ry:-.45,rz:-.25,speedX:.07,speedY:-.16,mat:Me},{r:2.66,tube:.01,rx:-1.18,ry:-.32,rz:.6,speedX:-.05,speedY:.12,mat:se},{r:3.04,tube:.013,rx:.3,ry:.12,rz:-.14,speedX:.04,speedY:-.08,mat:Me}].map(Z=>{const G=new qo(new Sy(Z.r,Z.tube,14,128),Z.mat);return G.rotation.set(Z.rx,Z.ry,Z.rz),O.add(G),{mesh:G,spec:Z}}),v=[],_=2.48;for(let Z=0;Z<72;Z++){const G=Z/72*Math.PI*2,_e=Z%6===0,We=_-(_e?.18:.08);v.push(Math.cos(G)*We,Math.sin(G)*We,0,Math.cos(G)*_,Math.sin(G)*_,0)}const A=new qc;A.setAttribute("position",new Ry(v,3));const I=new Mh({color:14861198,transparent:!0,opacity:.45}),T=new Vh(A,I);T.rotation.set(.32,-.28,0),O.add(T);const be=7,Ye=new $o({color:16377795,emissive:13017704,emissiveIntensity:.85,metalness:.4,roughness:.2}),Xe=Array.from({length:be},(Z,G)=>{const _e=1.56+G%5*.37,We=new qo(new Nh(G%2===0?.055:.04,16,16),Ye);return O.add(We),{mesh:We,radius:_e,tiltX:.35+G*.38,tiltZ:-.4+G*.27,speed:(G%2===0?1:-1)*(.26+G*.055),phase:G*1.13}}),ue=new Float32Array(be*2*3),ke=new qc;ke.setAttribute("position",new As(ue,3));const Le=new Mh({color:14268800,transparent:!0,opacity:.28}),b=new Vh(ke,Le);O.add(b);const qe=window.innerWidth<768?1800:3200,Se=new Float32Array(qe*3),rt=new Float32Array(qe*3),lt=new Float32Array(qe*3),z=new Float32Array(qe*3);let U=1337;function L(){return U=U*16807%2147483647,(U-1)/2147483646}const q=Math.ceil(Math.sqrt(qe));for(let Z=0;Z<qe;Z++){const G=Z*3,_e=L(),We=L(),Kt=L();if(Z<qe*.72){const M=Z%3,Q=Math.pow(_e,.72),B=1.28+Q*3.85,H=Q*5.2+M*(Math.PI*2/3)+(We-.5)*.65,he=(Kt-.5)*(.45+Q*1.1);Se[G]=Math.cos(H)*B,Se[G+1]=Math.sin(H)*B*.88,Se[G+2]=he}else Se[G]=(_e-.5)*16,Se[G+1]=(We-.5)*9.5,Se[G+2]=-2.5-Kt*4.5;if(Z<qe*.6){const M=1.65+Z%4*.44,Q=Math.acos(2*_e-1),B=We*Math.PI*2;rt[G]=M*Math.sin(Q)*Math.cos(B),rt[G+1]=M*Math.sin(Q)*Math.sin(B),rt[G+2]=M*Math.cos(Q)}else{const M=2+_e*2.4,Q=We*Math.PI*2,B=.48,H=Math.cos(Q)*M,he=Math.sin(Q)*M,ne=(Kt-.5)*.25;rt[G]=H,rt[G+1]=he*Math.cos(B)-ne*Math.sin(B),rt[G+2]=he*Math.sin(B)+ne*Math.cos(B)}const Tt=(Z%q/Math.max(1,q-1)-.5)*8.4,Bt=(Math.floor(Z/q)/Math.max(1,q-1)-.5)*6.4,ee=Math.sqrt(Tt*Tt+Bt*Bt),te=-1.65*Math.exp(-(ee*ee)/4.2)+Math.sin(ee*1.6)*.22,ie=.72;lt[G]=Tt,lt[G+1]=Bt*Math.cos(ie)-te*Math.sin(ie),lt[G+2]=Bt*Math.sin(ie)+te*Math.cos(ie)-.4,z[G]=.55+_e*1.45,z[G+1]=We*Math.PI*2,z[G+2]=Kt}const Y=new qc;Y.setAttribute("position",new As(Se,3)),Y.setAttribute("aPos2",new As(rt,3)),Y.setAttribute("aPos3",new As(lt,3)),Y.setAttribute("aSeed",new As(z,3));const J={uTime:{value:0},uMorph12:{value:0},uMorph23:{value:0},uPointer3D:{value:new Py(0,0,0)},uPixelRatio:{value:Math.min(window.devicePixelRatio||1,1.85)}},ge=new Dh({transparent:!0,depthWrite:!1,blending:xh,uniforms:J,vertexShader:`
      attribute vec3 aPos2;
      attribute vec3 aPos3;
      attribute vec3 aSeed;

      uniform float uTime;
      uniform float uMorph12;
      uniform float uMorph23;
      uniform vec3 uPointer3D;
      uniform float uPixelRatio;

      varying float vAlpha;
      varying float vTint;
      varying float vFocus;

      void main() {
        vec3 p12 = mix(position, aPos2, uMorph12);
        vec3 p = mix(p12, aPos3, uMorph23);

        // Gentle orbital flow + harmonic breathing
        float phase = aSeed.y;
        float swirl = uTime * (0.08 + aSeed.x * 0.03) * (1.0 - uMorph23 * 0.65);
        float cs = cos(swirl);
        float sn = sin(swirl);
        p.xy = mat2(cs, -sn, sn, cs) * p.xy;
        p.z += sin(uTime * 0.7 + phase + length(p.xy)) * 0.09;

        // Interactive pointer gravity ripple
        vec3 toPtr = p - uPointer3D;
        float distPtr = length(toPtr);
        float influence = exp(-distPtr * 0.85);
        p += normalize(toPtr + vec3(0.0001)) * influence * 0.34;

        vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mvPosition;

        float twinkle = 0.62 + 0.38 * sin(uTime * 1.45 + phase);
        float depth = max(2.2, -mvPosition.z);
        gl_PointSize = (aSeed.x * 16.5 * uPixelRatio) / depth + influence * 4.5 * uPixelRatio;

        vAlpha = (0.34 + 0.46 * twinkle + influence * 0.35);
        vTint = aSeed.z;
        vFocus = clamp(1.0 - abs(depth - 9.2) * 0.14, 0.25, 1.0);
      }
    `,fragmentShader:`
      varying float vAlpha;
      varying float vTint;
      varying float vFocus;

      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float d = length(uv);
        if (d > 0.5) discard;

        // Crisp glowing stardust core with soft bokeh falloff
        float core = exp(-d * d * (24.0 * vFocus + 6.0));
        float halo = smoothstep(0.5, 0.0, d) * 0.45;

        vec3 colGold   = vec3(0.95, 0.82, 0.58);
        vec3 colBrass  = vec3(0.78, 0.63, 0.40);
        vec3 colJade   = vec3(0.54, 0.76, 0.64);

        vec3 baseCol = mix(colBrass, colGold, smoothstep(0.15, 0.75, vTint));
        baseCol = mix(baseCol, colJade, smoothstep(0.84, 1.0, vTint) * 0.65);

        vec3 finalCol = baseCol * (core * 1.4 + halo);
        gl_FragColor = vec4(finalCol, (core + halo * 0.6) * vAlpha);
      }
    `}),oe=new Cy(Y,ge);m.add(oe);const Ae=6.5,$e=Ae*3;let ze=1,P=1,vt=!0,ut=!1,Wt=!0,Fe=0,Je=0,Lt=-1,Ft=0,je=0,He=0,ye=0,Et=1,St=0,Gt=0,sn=0,De=0,zn=0,ht=0;function En(){ze=r.clientWidth||window.innerWidth,P=r.clientHeight||window.innerHeight;const Z=Math.min(window.devicePixelRatio||1,ze<700?1.4:1.85);s.setPixelRatio(Z),s.setSize(ze,P,!1),c.aspect=ze/Math.max(1,P),c.updateProjectionMatrix(),J.uPixelRatio.value=Z,Ut(0)}function jn(Z,G=!1){const _e=(Z%3+3)%3;Je=_e,Fe=_e*Ae+.05,G&&(Wt=!1),Lt!==_e&&(Lt=_e,n==null||n(_e)),(ut||i.matches)&&Ut(0)}function Ut(Z){const G=i.matches,_e=G?4.2:Fe;if(Wt&&!G){const H=_e%$e,he=Math.min(2,Math.floor(H/Ae));he!==Je&&(Je=he),e==null||e(H/$e*100,Je)}else e==null||e((Je+1)/3*100,Je);Lt!==Je&&(Lt=Je,n==null||n(Je));const We=Je>=1?1:0,Kt=Je>=2?1:0,Tt=Je===0?1.25:Je===1?.85:.65,Bt=G?1:Math.min(1,Z*2.6+.04);He+=(We-He)*Bt,ye+=(Kt-ye)*Bt,Et+=(Tt-Et)*Bt,sn+=(St-sn)*.065,De+=(Gt-De)*.065,ht+=(zn-ht)*.09;const ee=ze<900,te=ee?0:1.85,ie=ee?1.28:.06,M=ee?.68:1;m.position.x=te+sn*.42-ht*(ee?0:.65),m.position.y=ie-De*.28+ht*1.15,m.position.z=-ht*1.85;const Q=M*(1-ht*.22);m.scale.setScalar(Q),O.rotation.y=_e*.09+sn*.55+ht*1.65,O.rotation.x=.14+De*.42+ht*.52,O.rotation.z=Je===2?.22:0;for(let H=0;H<y.length;H++){const{mesh:he,spec:ne}=y[H];he.rotation.x=ne.rx+_e*ne.speedX,he.rotation.y=ne.ry+_e*ne.speedY}T.rotation.z=-_e*.075-ht*.9;const B=ke.attributes.position;for(let H=0;H<Xe.length;H++){const he=Xe[H],ne=_e*he.speed+he.phase,Ve=Math.cos(ne)*he.radius,pt=Math.sin(ne)*he.radius,Ge=Math.cos(he.tiltX),Ke=Math.sin(he.tiltX),xe=Math.cos(he.tiltZ),Rt=Math.sin(he.tiltZ),Ce=pt*Ge,xt=pt*Ke,an=Ve*xe-Ce*Rt,ot=Ve*Rt+Ce*xe,at=xt;he.mesh.position.set(an,ot,at)}for(let H=0;H<Xe.length;H++){const he=Xe[H].mesh.position,ne=Xe[(H+2)%Xe.length].mesh.position,Ve=H*6;ue[Ve]=he.x,ue[Ve+1]=he.y,ue[Ve+2]=he.z,ue[Ve+3]=ne.x,ue[Ve+4]=ne.y,ue[Ve+5]=ne.z}B.needsUpdate=!0,k.quaternion.copy(c.quaternion),E.uTime.value=_e,E.uCoronaBoost.value=Et,E.uPointer.value.set(sn,-De),J.uTime.value=_e,J.uMorph12.value=He,J.uMorph23.value=ye,J.uPointer3D.value.set(sn*3.8,-De*2.8,.6),c.position.x=sn*.28,c.position.y=-De*.22,c.lookAt(0,0,0),s.render(a,c)}function pn(Z){if(je=0,!vt||document.hidden||ut||i.matches)return;const G=Ft?Math.min(.06,(Z-Ft)/1e3):.016;Ft=Z,Fe+=G,Ut(G),je=requestAnimationFrame(pn)}function ce(){!je&&vt&&!document.hidden&&!ut&&!i.matches&&(Ft=0,je=requestAnimationFrame(pn))}function on(){je&&(cancelAnimationFrame(je),je=0),Ft=0}return r.addEventListener("pointermove",Z=>{const G=r.getBoundingClientRect();St=((Z.clientX-G.left)/Math.max(1,ze)-.5)*2,Gt=((Z.clientY-G.top)/Math.max(1,P)-.5)*2},{passive:!0}),r.addEventListener("pointerleave",()=>{St=0,Gt=0}),new IntersectionObserver(Z=>{vt=Z[0].isIntersecting,vt?ce():on()},{threshold:.01}).observe(r),document.addEventListener("visibilitychange",()=>document.hidden?on():ce()),i.addEventListener("change",()=>{on(),Ut(0),ce()}),new ResizeObserver(En).observe(r),En(),ce(),{setStage:jn,replay(){Wt=!0,ut=!1,Fe=0,Je=0,Ut(0),ce()},togglePause(){return ut=!ut,ut?on():ce(),ut},setScrollProgress(Z){zn=Math.max(0,Math.min(1,Z)),(ut||i.matches)&&Ut(0)},isWebGL:!0}}function xy(n,e){const t=n.getContext("2d");if(!t)return null;function r(){const i=e.clientWidth||window.innerWidth,s=e.clientHeight||window.innerHeight;n.width=i,n.height=s;const a=i*(i<900?.5:.72),c=s*(i<900?.24:.5),u=Math.min(i,s)*.24,d=t.createRadialGradient(a,c,u*.6,a,c,Math.max(i,s)*.85);d.addColorStop(0,"#223A30"),d.addColorStop(.45,"#101D18"),d.addColorStop(1,"#09110E"),t.fillStyle=d,t.fillRect(0,0,i,s),t.beginPath(),t.arc(a,c,u,0,Math.PI*2),t.strokeStyle="rgba(226, 195, 142, 0.75)",t.lineWidth=1.6,t.stroke()}return new ResizeObserver(r).observe(e),r(),{setStage(){},replay(){},togglePause(){return!0},setScrollProgress(){},isWebGL:!1}}function Ny(n,e){for(var t=0;t<e.length;t++){var r=e[t];r.enumerable=r.enumerable||!1,r.configurable=!0,"value"in r&&(r.writable=!0),Object.defineProperty(n,r.key,r)}}function My(n,e,t){return e&&Ny(n.prototype,e),n}/*!
 * Observer 3.15.1
 * https://gsap.com
 *
 * @license Copyright 2008-2026, GreenSock. All rights reserved.
 * Subject to the terms at https://gsap.com/standard-license
 * @author: Jack Doyle, jack@greensock.com
*/var jt,la,_n,Dr,xr,zi,Gf,ni,ji,Kf,fr,On,Qf,Yf=function(){return jt||typeof window<"u"&&(jt=window.gsap)&&jt.registerPlugin&&jt},Xf=1,Bi=[],we=[],Yn=[],Us=Date.now,al=function(e,t){return t},Vy=function(){var e=ji.core,t=e.bridge||{},r=e._scrollers,i=e._proxies;r.push.apply(r,we),i.push.apply(i,Yn),we=r,Yn=i,al=function(a,c){return t[a](c)}},Vr=function(e,t){return~Yn.indexOf(e)&&Yn[Yn.indexOf(e)+1][t]},Bs=function(e){return!!~Kf.indexOf(e)},ln=function(e,t,r,i,s){return e.addEventListener(t,r,{passive:i!==!1,capture:!!s})},cn=function(e,t,r,i){return e.removeEventListener(t,r,!!i)},zo="scrollLeft",jo="scrollTop",cl=function(){return fr&&fr.isPressed||we.cache++},Da=function(e,t){var r=function i(s){if(s||s===0){Xf&&_n.history.scrollRestoration!=="manual"&&(_n.history.scrollRestoration="manual");var a=fr&&fr.isPressed;s=i.v=Math.round(s)||(fr&&fr.iOS?1:0),e(s),i.cacheID=we.cache,a&&al("ss",s)}else(t||we.cache!==i.cacheID||al("ref"))&&(i.cacheID=we.cache,i.v=e());return i.v+i.offset};return r.offset=0,e&&r},fn={s:zo,p:"left",p2:"Left",os:"right",os2:"Right",d:"width",d2:"Width",a:"x",sc:Da(function(n){return arguments.length?_n.scrollTo(n,kt.sc()):_n.pageXOffset||Dr[zo]||xr[zo]||zi[zo]||0})},kt={s:jo,p:"top",p2:"Top",os:"bottom",os2:"Bottom",d:"height",d2:"Height",a:"y",op:fn,sc:Da(function(n){return arguments.length?_n.scrollTo(fn.sc(),n):_n.pageYOffset||Dr[jo]||xr[jo]||zi[jo]||0})},gn=function(e,t){return(t&&t._ctx&&t._ctx.selector||jt.utils.toArray)(e)[0]||(typeof e=="string"&&jt.config().nullTargetWarn!==!1?console.warn("Element not found:",e):null)},Oy=function(e,t){for(var r=t.length;r--;)if(t[r]===e||t[r].contains(e))return!0;return!1},zr=function(e,t){var r=t.s,i=t.sc;Bs(e)&&(e=Dr.scrollingElement||xr);var s=we.indexOf(e),a=i===kt.sc?1:2;!~s&&(s=we.push(e)-1),we[s+a]||ln(e,"scroll",cl);var c=we[s+a],u=c||(we[s+a]=Da(Vr(e,r),!0)||(Bs(e)?i:Da(function(d){return arguments.length?e[r]=d:e[r]})));return u.target=e,c||(u.smooth=jt.getProperty(e,"scrollBehavior")==="smooth"),u},ll=function(e,t,r){var i=e,s=e,a=Us(),c=a,u=t||50,d=Math.max(500,u*3),f=function(R,N){var k=Us();N||k-a>u?(s=i,i=R,c=a,a=k):r?i+=R:i=s+(R-s)/(k-c)*(a-c)},g=function(){s=i=r?0:i,c=a=0},m=function(R){var N=c,k=s,K=Us();return(R||R===0)&&R!==i&&f(R),a===c||K-c>d?0:(i+(r?k:-k))/((r?K:a)-N)*1e3};return{update:f,reset:g,getVelocity:m}},bs=function(e,t){return t&&!e._gsapAllow&&e.cancelable!==!1&&e.preventDefault(),e.changedTouches?e.changedTouches[0]:e},Oh=function(e){var t=Math.max.apply(Math,e),r=Math.min.apply(Math,e);return Math.abs(t)>=Math.abs(r)?t:r},Jf=function(){ji=jt.core.globals().ScrollTrigger,ji&&ji.core&&Vy()},Zf=function(e){return jt=e||Yf(),!la&&jt&&typeof document<"u"&&document.body&&(_n=window,Dr=document,xr=Dr.documentElement,zi=Dr.body,Kf=[_n,Dr,xr,zi],jt.utils.clamp,Qf=jt.core.context||function(){},ni="onpointerenter"in zi?"pointer":"mouse",Gf=yt.isTouch=_n.matchMedia&&_n.matchMedia("(hover: none), (pointer: coarse)").matches?1:"ontouchstart"in _n||navigator.maxTouchPoints>0||navigator.msMaxTouchPoints>0?2:0,On=yt.eventTypes=("ontouchstart"in xr?"touchstart,touchmove,touchcancel,touchend":"onpointerdown"in xr?"pointerdown,pointermove,pointercancel,pointerup":"mousedown,mousemove,mouseup,mouseup").split(","),setTimeout(function(){return Xf=0},500),la=1),ji||Jf(),la};fn.op=kt;we.cache=0;var yt=(function(){function n(t){this.init(t)}var e=n.prototype;return e.init=function(r){la||Zf(jt)||console.warn("Please gsap.registerPlugin(Observer)"),ji||Jf();var i=r.tolerance,s=r.dragMinimum,a=r.type,c=r.target,u=r.lineHeight,d=r.debounce,f=r.preventDefault,g=r.onStop,m=r.onStopDelay,E=r.ignore,R=r.wheelSpeed,N=r.event,k=r.onDragStart,K=r.onDragEnd,F=r.onDrag,X=r.onPress,O=r.onRelease,Me=r.onRight,se=r.onLeft,w=r.onUp,y=r.onDown,v=r.onChangeX,_=r.onChangeY,A=r.onChange,I=r.onToggleX,T=r.onToggleY,be=r.onHover,Ye=r.onHoverEnd,Xe=r.onMove,ue=r.ignoreCheck,ke=r.isNormalizer,Le=r.onGestureStart,b=r.onGestureEnd,nt=r.onWheel,qe=r.onEnable,Se=r.onDisable,rt=r.onClick,lt=r.scrollSpeed,z=r.capture,U=r.allowClicks,L=r.lockAxis,q=r.onLockAxis;this.target=c=gn(c)||xr,this.vars=r,E&&(E=jt.utils.toArray(E)),i=i||1e-9,s=s||0,R=R||1,lt=lt||1,a=a||"wheel,touch,pointer",d=d!==!1,u||(u=parseFloat(_n.getComputedStyle(zi).lineHeight)||22);var Y,J,ge,oe,Ae,$e,ze,P=this,vt=0,ut=0,Wt=r.passive||!f&&r.passive!==!1,Fe=zr(c,fn),Je=zr(c,kt),Lt=Fe(),Ft=Je(),je=~a.indexOf("touch")&&!~a.indexOf("pointer")&&On[0]==="pointerdown",He=Bs(c),ye=c.ownerDocument||Dr,Et=[0,0,0],St=[0,0,0],Gt=0,sn=function(){return Gt=Us()},De=function(te,ie){return(P.event=te)&&E&&Oy(te.target,E)||ie&&je&&te.pointerType!=="touch"||ue&&ue(te,ie)},zn=function(){P._vx.reset(),P._vy.reset(),J.pause(),g&&g(P)},ht=function(){var te=P.deltaX=Oh(Et),ie=P.deltaY=Oh(St),M=Math.abs(te)>=i,Q=Math.abs(ie)>=i;A&&(M||Q)&&A(P,te,ie,Et,St),M&&(Me&&P.deltaX>0&&Me(P),se&&P.deltaX<0&&se(P),v&&v(P),I&&P.deltaX<0!=vt<0&&I(P),vt=P.deltaX,Et[0]=Et[1]=Et[2]=0),Q&&(y&&P.deltaY>0&&y(P),w&&P.deltaY<0&&w(P),_&&_(P),T&&P.deltaY<0!=ut<0&&T(P),ut=P.deltaY,St[0]=St[1]=St[2]=0),(oe||ge)&&(Xe&&Xe(P),ge&&(k&&ge===1&&k(P),F&&F(P),ge=0),oe=!1),$e&&!($e=!1)&&q&&q(P),Ae&&(nt(P),Ae=!1),Y=0},En=function(te,ie,M){Et[M]+=te,St[M]+=ie,P._vx.update(te),P._vy.update(ie),d?Y||(Y=requestAnimationFrame(ht)):ht()},jn=function(te,ie){L&&!ze&&(P.axis=ze=Math.abs(te)>Math.abs(ie)?"x":"y",$e=!0),ze!=="y"&&(Et[2]+=te,P._vx.update(te,!0)),ze!=="x"&&(St[2]+=ie,P._vy.update(ie,!0)),d?Y||(Y=requestAnimationFrame(ht)):ht()},Ut=function(te){if(!De(te,1)){te=bs(te,f);var ie=te.clientX,M=te.clientY,Q=ie-P.x,B=M-P.y,H=P.isDragging;P.x=ie,P.y=M,(H||(Q||B)&&(Math.abs(P.startX-ie)>=s||Math.abs(P.startY-M)>=s))&&(ge||(ge=H?2:1),H||(P.isDragging=!0),jn(Q,B))}},pn=P.onPress=function(ee){De(ee,1)||ee&&ee.button||(P.axis=ze=null,J.pause(),P.isPressed=!0,ee=bs(ee),vt=ut=0,P.startX=P.x=ee.clientX,P.startY=P.y=ee.clientY,P._vx.reset(),P._vy.reset(),ln(ke?c:ye,On[1],Ut,Wt,!0),P.deltaX=P.deltaY=0,X&&X(P))},ce=P.onRelease=function(ee){if(!De(ee,1)){cn(ke?c:ye,On[1],Ut,!0);var te=!isNaN(P.y-P.startY),ie=P.isDragging,M=ie&&(Math.abs(P.x-P.startX)>3||Math.abs(P.y-P.startY)>3),Q=bs(ee);!M&&te&&(P._vx.reset(),P._vy.reset(),f&&U&&jt.delayedCall(.08,function(){if(Us()-Gt>300&&!ee.defaultPrevented){if(ee.target.click)ee.target.click();else if(ye.createEvent){var B=ye.createEvent("MouseEvents");B.initMouseEvent("click",!0,!0,_n,1,Q.screenX,Q.screenY,Q.clientX,Q.clientY,!1,!1,!1,!1,0,null),ee.target.dispatchEvent(B)}}})),P.isDragging=P.isGesturing=P.isPressed=!1,g&&ie&&!ke&&J.restart(!0),ge&&ht(),K&&ie&&K(P),O&&O(P,M)}},on=function(te){return te.touches&&te.touches.length>1&&(P.isGesturing=!0)&&Le(te,P.isDragging)},Z=function(){return(P.isGesturing=!1)||b(P)},G=function(te){if(!De(te)){var ie=Fe(),M=Je();En((ie-Lt)*lt,(M-Ft)*lt,1),Lt=ie,Ft=M,g&&J.restart(!0)}},_e=function(te){if(!De(te)){te=bs(te,f),nt&&(Ae=!0);var ie=(te.deltaMode===1?u:te.deltaMode===2?_n.innerHeight:1)*R;En(te.deltaX*ie,te.deltaY*ie,0),g&&!ke&&J.restart(!0)}},We=function(te){if(!De(te)){var ie=te.clientX,M=te.clientY,Q=ie-P.x,B=M-P.y;P.x=ie,P.y=M,oe=!0,g&&J.restart(!0),(Q||B)&&jn(Q,B)}},Kt=function(te){P.event=te,be(P)},Tt=function(te){P.event=te,Ye(P)},Bt=function(te){return De(te)||bs(te,f)&&rt(P)};J=P._dc=jt.delayedCall(m||.25,zn).pause(),P.deltaX=P.deltaY=0,P._vx=ll(0,50,!0),P._vy=ll(0,50,!0),P.scrollX=Fe,P.scrollY=Je,P.isDragging=P.isGesturing=P.isPressed=!1,Qf(this),P.enable=function(ee){return P.isEnabled||(ln(He?ye:c,"scroll",cl),a.indexOf("scroll")>=0&&ln(He?ye:c,"scroll",G,Wt,z),a.indexOf("wheel")>=0&&ln(c,"wheel",_e,Wt,z),(a.indexOf("touch")>=0&&Gf||a.indexOf("pointer")>=0)&&(ln(c,On[0],pn,Wt,z),ln(ye,On[2],ce),ln(ye,On[3],ce),U&&ln(c,"click",sn,!0,!0),rt&&ln(c,"click",Bt),Le&&ln(ye,"gesturestart",on),b&&ln(ye,"gestureend",Z),be&&ln(c,ni+"enter",Kt),Ye&&ln(c,ni+"leave",Tt),Xe&&ln(c,ni+"move",We)),P.isEnabled=!0,P.isDragging=P.isGesturing=P.isPressed=oe=ge=!1,P._vx.reset(),P._vy.reset(),Lt=Fe(),Ft=Je(),ee&&ee.type&&pn(ee),qe&&qe(P)),P},P.disable=function(){P.isEnabled&&(Bi.filter(function(ee){return ee!==P&&Bs(ee.target)}).length||cn(He?ye:c,"scroll",cl),P.isPressed&&(P._vx.reset(),P._vy.reset(),cn(ke?c:ye,On[1],Ut,!0)),cn(He?ye:c,"scroll",G,z),cn(c,"wheel",_e,z),cn(c,On[0],pn,z),cn(ye,On[2],ce),cn(ye,On[3],ce),cn(c,"click",sn,!0),cn(c,"click",Bt),cn(ye,"gesturestart",on),cn(ye,"gestureend",Z),cn(c,ni+"enter",Kt),cn(c,ni+"leave",Tt),cn(c,ni+"move",We),P.isEnabled=P.isPressed=P.isDragging=!1,Se&&Se(P))},P.kill=P.revert=function(){P.disable();var ee=Bi.indexOf(P);ee>=0&&Bi.splice(ee,1),fr===P&&(fr=0)},Bi.push(P),ke&&Bs(c)&&(fr=P),P.enable(N)},My(n,[{key:"velocityX",get:function(){return this._vx.getVelocity()}},{key:"velocityY",get:function(){return this._vy.getVelocity()}}]),n})();yt.version="3.15.1";yt.create=function(n){return new yt(n)};yt.register=Zf;yt.getAll=function(){return Bi.slice()};yt.getById=function(n){return Bi.filter(function(e){return e.vars.id===n})[0]};Yf()&&jt.registerPlugin(yt);/*!
 * ScrollTrigger 3.15.1
 * https://gsap.com
 *
 * @license Copyright 2008-2026, GreenSock. All rights reserved.
 * Subject to the terms at https://gsap.com/standard-license
 * @author: Jack Doyle, jack@greensock.com
*/var W,Mi,Te,Qe,An,Ue,Hl,xa,no,qs,Cs,Ho,Jt,cc,ul,hn,Lh,Fh,Vi,ep,$c,tp,un,hl,np,rp,Rr,dl,Wl,Hi,Gl,Or,fl,zc,Wo=1,Zt=Date.now,jc=Zt(),Dn=0,ks=0,Uh=function(e,t,r){var i=In(e)&&(e.substr(0,6)==="clamp("||e.indexOf("max")>-1);return r["_"+t+"Clamp"]=i,i?e.substr(6,e.length-7):e},Bh=function(e,t){return t&&(!In(e)||e.substr(0,6)!=="clamp(")?"clamp("+e+")":e},Ly=function n(){return ks&&requestAnimationFrame(n)},qh=function(){return cc=1},$h=function(){return cc=0},Gn=function(e){return e},Ds=function(e){return Math.round(e*1e5)/1e5||0},ip=function(){return typeof window<"u"},sp=function(){return W||ip()&&(W=window.gsap)&&W.registerPlugin&&W},gi=function(e){return!!~Hl.indexOf(e)},op=function(e){return(e==="Height"?Gl:Te["inner"+e])||An["client"+e]||Ue["client"+e]},ap=function(e){return Vr(e,"getBoundingClientRect")||(gi(e)?function(){return pa.width=Te.innerWidth,pa.height=Gl,pa}:function(){return hr(e)})},Fy=function(e,t,r){var i=r.d,s=r.d2,a=r.a;return(a=Vr(e,"getBoundingClientRect"))?function(){return a()[i]}:function(){return(t?op(s):e["client"+s])||0}},Uy=function(e,t){return!t||~Yn.indexOf(e)?ap(e):function(){return pa}},Qn=function(e,t){var r=t.s,i=t.d2,s=t.d,a=t.a;return Math.max(0,(r="scroll"+i)&&(a=Vr(e,r))?a()-ap(e)()[s]:gi(e)?(An[r]||Ue[r])-op(i):e[r]-e["offset"+i])},Go=function(e,t){for(var r=0;r<Vi.length;r+=3)(!t||~t.indexOf(Vi[r+1]))&&e(Vi[r],Vi[r+1],Vi[r+2])},In=function(e){return typeof e=="string"},nn=function(e){return typeof e=="function"},xs=function(e){return typeof e=="number"},ri=function(e){return typeof e=="object"},Ss=function(e,t,r){return e&&e.progress(t?0:1)&&r&&e.pause()},Di=function(e,t,r){if(e.enabled){var i=e._ctx?e._ctx.add(function(){return t(e,r)}):t(e,r);i&&i.totalTime&&(e.callbackAnimation=i)}},xi=Math.abs,cp="left",lp="top",Kl="right",Ql="bottom",li="width",ui="height",$s="Right",zs="Left",js="Top",Hs="Bottom",It="padding",Pn="margin",es="Width",Yl="Height",Ct="px",Cn=function(e){return Te.getComputedStyle(e.nodeType===Node.DOCUMENT_NODE?e.scrollingElement:e)},By=function(e){var t=Cn(e).position;e.style.position=t==="absolute"||t==="fixed"?t:"relative"},zh=function(e,t){for(var r in t)r in e||(e[r]=t[r]);return e},hr=function(e,t){var r=t&&Cn(e)[ul]!=="matrix(1, 0, 0, 1, 0, 0)"&&W.to(e,{x:0,y:0,xPercent:0,yPercent:0,rotation:0,rotationX:0,rotationY:0,scale:1,skewX:0,skewY:0}).progress(1),i=e.getBoundingClientRect?e.getBoundingClientRect():e.scrollingElement.getBoundingClientRect();return r&&r.progress(0).kill(),i},Na=function(e,t){var r=t.d2;return e["offset"+r]||e["client"+r]||0},up=function(e){var t=[],r=e.labels,i=e.duration(),s;for(s in r)t.push(r[s]/i);return t},qy=function(e){return function(t){return W.utils.snap(up(e),t)}},Xl=function(e){var t=W.utils.snap(e),r=Array.isArray(e)&&e.slice(0).sort(function(i,s){return i-s});return r?function(i,s,a){a===void 0&&(a=.001);var c;if(!s)return t(i);if(s>0){for(i-=a,c=0;c<r.length;c++)if(r[c]>=i)return r[c];return r[c-1]}else for(c=r.length,i+=a;c--;)if(r[c]<=i)return r[c];return r[0]}:function(i,s,a){a===void 0&&(a=.001);var c=t(i);return!s||Math.abs(c-i)<a||c-i<0==s<0?c:t(s<0?i-e:i+e)}},$y=function(e){return function(t,r){return Xl(up(e))(t,r.direction)}},Ko=function(e,t,r,i){return r.split(",").forEach(function(s){return e(t,s,i)})},Mt=function(e,t,r,i,s){return e.addEventListener(t,r,{passive:!i,capture:!!s})},Nt=function(e,t,r,i){return e.removeEventListener(t,r,!!i)},Qo=function(e,t,r){r=r&&r.wheelHandler,r&&(e(t,"wheel",r),e(t,"touchmove",r))},jh={startColor:"green",endColor:"red",indent:0,fontSize:"16px",fontWeight:"normal"},Yo={toggleActions:"play",anticipatePin:0},Ma={top:0,left:0,center:.5,bottom:1,right:1},ua=function(e,t){if(In(e)){var r=e.indexOf("="),i=~r?+(e.charAt(r-1)+1)*parseFloat(e.substr(r+1)):0;~r&&(e.indexOf("%")>r&&(i*=t/100),e=e.substr(0,r-1)),e=i+(e in Ma?Ma[e]*t:~e.indexOf("%")?parseFloat(e)*t/100:parseFloat(e)||0)}return e},Xo=function(e,t,r,i,s,a,c,u){var d=s.startColor,f=s.endColor,g=s.fontSize,m=s.indent,E=s.fontWeight,R=Qe.createElement("div"),N=gi(r)||Vr(r,"pinType")==="fixed",k=e.indexOf("scroller")!==-1,K=N?Ue:r.tagName==="IFRAME"?r.contentDocument.body:r,F=e.indexOf("start")!==-1,X=F?d:f,O="border-color:"+X+";font-size:"+g+";color:"+X+";font-weight:"+E+";pointer-events:none;white-space:nowrap;font-family:sans-serif,Arial;z-index:1000;padding:4px 8px;border-width:0;border-style:solid;";return O+="position:"+((k||u)&&N?"fixed;":"absolute;"),(k||u||!N)&&(O+=(i===kt?Kl:Ql)+":"+(a+parseFloat(m))+"px;"),c&&(O+="box-sizing:border-box;text-align:left;width:"+c.offsetWidth+"px;"),R._isStart=F,R.setAttribute("class","gsap-marker-"+e+(t?" marker-"+t:"")),R.style.cssText=O,R.innerText=t||t===0?e+"-"+t:e,K.children[0]?K.insertBefore(R,K.children[0]):K.appendChild(R),R._offset=R["offset"+i.op.d2],ha(R,0,i,F),R},ha=function(e,t,r,i){var s={display:"block"},a=r[i?"os2":"p2"],c=r[i?"p2":"os2"];e._isFlipped=i,s[r.a+"Percent"]=i?-100:0,s[r.a]=i?"1px":0,s["border"+a+es]=1,s["border"+c+es]=0,s[r.p]=t+"px",W.set(e,s)},Ee=[],pl={},ro,Hh=function(){return Zt()-Dn>34&&(ro||(ro=requestAnimationFrame(gr)))},Ni=function(){(!un||!un.isPressed||un.startX>Ue.clientWidth)&&(we.cache++,un?ro||(ro=requestAnimationFrame(gr)):gr(),Dn||_i("scrollStart"),Dn=Zt())},Hc=function(){rp=Te.innerWidth,np=Te.innerHeight},Ns=function(e){we.cache++,(e===!0||!Jt&&!tp&&!Qe.fullscreenElement&&!Qe.webkitFullscreenElement&&(!hl||rp!==Te.innerWidth||Math.abs(Te.innerHeight-np)>Te.innerHeight*.25))&&xa.restart(!0)},yi={},zy=[],hp=function n(){return Nt(ve,"scrollEnd",n)||si(!0)},_i=function(e){return yi[e]&&yi[e].map(function(t){return t()})||zy},wn=[],dp=function(e){for(var t=0;t<wn.length;t+=5)(!e||wn[t+4]&&wn[t+4].query===e)&&(wn[t].style.cssText=wn[t+1],wn[t].getBBox&&wn[t].setAttribute("transform",wn[t+2]||""),wn[t+3].uncache=1)},fp=function(){we.cache++,we.forEach(function(e){return nn(e)&&(e.rec=e())})},Jl=function(e,t){var r;for(hn=0;hn<Ee.length;hn++)r=Ee[hn],r&&(!t||r._ctx===t)&&(e?r.kill(1):r.revert(!0,!0));Or=!0,t&&dp(t),t||_i("revert")},pp=function(e,t){we.cache++,(t||!dn)&&we.forEach(function(r){return nn(r)&&r.cacheID++&&(r.rec=0)}),In(e)&&(Wl=e,Te.history.scrollRestoration!==e&&(Te.history.scrollRestoration=e))},dn,hi=0,Wh,jy=function(){if(Wh!==hi){var e=Wh=hi;requestAnimationFrame(function(){return e===hi&&si(!0)})}},mp=function(){Ue.appendChild(Hi),Gl=!un&&Hi.offsetHeight||Te.innerHeight,Ue.removeChild(Hi)},Gh=function(e){return no(".gsap-marker-start, .gsap-marker-end, .gsap-marker-scroller-start, .gsap-marker-scroller-end").forEach(function(t){return t.style.display=e?"none":"block"})},si=function(e,t){if(An=Qe.documentElement,Ue=Qe.body,Hl=[Te,Qe,An,Ue],Dn&&!e&&!Or){Mt(ve,"scrollEnd",hp);return}mp(),dn=ve.isRefreshing=!0,Or||fp();var r=_i("refreshInit");ep&&ve.sort(),t||Jl(),we.forEach(function(i){nn(i)&&(i.smooth&&(i.target.style.scrollBehavior="auto"),i(0))}),Ee.slice(0).forEach(function(i){return i.refresh()}),Or=!1,Ee.forEach(function(i){if(i._subPinOffset&&i.pin){var s=i.vars.horizontal?"offsetWidth":"offsetHeight",a=i.pin[s];i.revert(!0,1),i.adjustPinSpacing(i.pin[s]-a),i.refresh()}}),fl=1,Gh(!0),Ee.forEach(function(i){var s=Qn(i.scroller,i._dir),a=i.vars.end==="max"||i._endClamp&&i.end>s,c=i._startClamp&&i.start>=s;(a||c)&&i.setPositions(c?s-1:i.start,a?Math.max(c?s:i.start+1,s):i.end,!0)}),Gh(!1),fl=0,r.forEach(function(i){return i&&i.render&&i.render(-1)}),we.forEach(function(i){nn(i)&&(i.smooth&&requestAnimationFrame(function(){return i.target.style.scrollBehavior="smooth"}),i.rec&&i(i.rec))}),pp(Wl,1),xa.pause(),hi++,dn=2,gr(2),Ee.forEach(function(i){return nn(i.vars.onRefresh)&&i.vars.onRefresh(i)}),dn=ve.isRefreshing=!1,_i("refresh")},ml=0,da=1,Ws,gr=function(e){if(e===2||!dn&&!Or){ve.isUpdating=!0,Ws&&Ws.update(0);var t=Ee.length,r=Zt(),i=r-jc>=50,s=t&&Ee[0].scroll();if(da=ml>s?-1:1,dn||(ml=s),i&&(Dn&&!cc&&r-Dn>200&&(Dn=0,_i("scrollEnd")),Cs=jc,jc=r),da<0){for(hn=t;hn-- >0;)Ee[hn]&&Ee[hn].update(0,i);da=1}else for(hn=0;hn<t;hn++)Ee[hn]&&Ee[hn].update(0,i);ve.isUpdating=!1}ro=0},gl=[cp,lp,Ql,Kl,Pn+Hs,Pn+$s,Pn+js,Pn+zs,"display","flexShrink","float","zIndex","gridColumnStart","gridColumnEnd","gridRowStart","gridRowEnd","gridArea","justifySelf","alignSelf","placeSelf","order"],fa=gl.concat([li,ui,"boxSizing","max"+es,"max"+Yl,"position",Pn,It,It+js,It+$s,It+Hs,It+zs]),Hy=function(e,t,r){Wi(r);var i=e._gsap;if(i.spacerIsNative)Wi(i.spacerState);else if(e._gsap.swappedIn){var s=t.parentNode;s&&(s.insertBefore(e,t),s.removeChild(t))}e._gsap.swappedIn=!1},Wc=function(e,t,r,i){if(!e._gsap.swappedIn){for(var s=gl.length,a=t.style,c=e.style,u;s--;)u=gl[s],a[u]=r[u];a.position=r.position==="absolute"?"absolute":"relative",r.display==="inline"&&(a.display="inline-block"),c[Ql]=c[Kl]="auto",a.flexBasis=r.flexBasis||"auto",a.overflow="visible",a.boxSizing="border-box",a[li]=Na(e,fn)+Ct,a[ui]=Na(e,kt)+Ct,a[It]=c[Pn]=c[lp]=c[cp]="0",Wi(i),c[li]=c["max"+es]=r[li],c[ui]=c["max"+Yl]=r[ui],c[It]=r[It],e.parentNode!==t&&(e.parentNode.insertBefore(t,e),t.appendChild(e)),e._gsap.swappedIn=!0}},Wy=/([A-Z])/g,Wi=function(e){if(e){var t=e.t.style,r=e.length,i=0,s,a;for((e.t._gsap||W.core.getCache(e.t)).uncache=1;i<r;i+=2)a=e[i+1],s=e[i],a?t[s]=a:t[s]&&t.removeProperty(s.replace(Wy,"-$1").toLowerCase())}},Jo=function(e){for(var t=fa.length,r=e.style,i=[],s=0;s<t;s++)i.push(fa[s],r[fa[s]]);return i.t=e,i},Gy=function(e,t,r){for(var i=[],s=e.length,a=r?8:0,c;a<s;a+=2)c=e[a],i.push(c,c in t?t[c]:e[a+1]);return i.t=e.t,i},pa={left:0,top:0},Kh=function(e,t,r,i,s,a,c,u,d,f,g,m,E,R){nn(e)&&(e=e(u)),In(e)&&e.substr(0,3)==="max"&&(e=m+(e.charAt(4)==="="?ua("0"+e.substr(3),r):0));var N=E?E.time():0,k,K,F;if(E&&E.seek(0),isNaN(e)||(e=+e),xs(e))E&&(e=W.utils.mapRange(E.scrollTrigger.start,E.scrollTrigger.end,0,m,e)),c&&ha(c,r,i,!0);else{nn(t)&&(t=t(u));var X=(e||"0").split(" "),O,Me,se,w;F=gn(t,u)||Ue,O=hr(F)||{},(!O||!O.left&&!O.top)&&Cn(F).display==="none"&&(w=F.style.display,F.style.display="block",O=hr(F),w?F.style.display=w:F.style.removeProperty("display")),Me=ua(X[0],O[i.d]),se=ua(X[1]||"0",r),e=O[i.p]-d[i.p]-f+Me+s-se,c&&ha(c,se,i,r-se<20||c._isStart&&se>20),r-=r-se}if(R&&(u[R]=e||-.001,e<0&&(e=0)),a){var y=e+r,v=a._isStart;k="scroll"+i.d2,ha(a,y,i,v&&y>20||!v&&(g?Math.max(Ue[k],An[k]):a.parentNode[k])<=y+1),g&&(d=hr(c),g&&(a.style[i.op.p]=d[i.op.p]-i.op.m-a._offset+Ct))}return E&&F&&(k=hr(F),E.seek(m),K=hr(F),E._caScrollDist=k[i.p]-K[i.p],e=e/E._caScrollDist*m),E&&E.seek(N),E?e:Math.round(e)},Ky=/(webkit|moz|length|cssText|inset)/i,Qh=function(e,t,r,i){if(e.parentNode!==t){var s=e.style,a,c;if(t===Ue){e._stOrig=s.cssText,c=Cn(e);for(a in c)!+a&&!Ky.test(a)&&c[a]&&typeof s[a]=="string"&&a!=="0"&&(s[a]=c[a]);s.top=r,s.left=i}else s.cssText=e._stOrig;W.core.getCache(e).uncache=1,t.appendChild(e)}},gp=function(e,t,r){var i=t,s=i;return function(a){var c=Math.round(e());return c!==i&&c!==s&&Math.abs(c-i)>3&&Math.abs(c-s)>3&&(a=c,r&&r()),s=i,i=Math.round(a),i}},Zo=function(e,t,r){var i={};i[t.p]="+="+r,W.set(e,i)},Yh=function(e,t){var r=zr(e,t),i="_scroll"+t.p2,s=function a(c,u,d,f,g){var m=a.tween,E=u.onComplete,R={};d=d||r();var N=gp(r,d,function(){m.kill(),a.tween=0});return g=f&&g||0,f=f||c-d,m&&m.kill(),u[i]=c,u.inherit=!1,u.modifiers=R,R[i]=function(){return N(d+f*m.ratio+g*m.ratio*m.ratio)},u.onUpdate=function(){we.cache++,a.tween&&gr()},u.onComplete=function(){a.tween=0,E&&E.call(m)},m=a.tween=W.to(e,u),m};return e[i]=r,r.wheelHandler=function(){return s.tween&&s.tween.kill()&&(s.tween=0)},Mt(e,"wheel",r.wheelHandler),ve.isTouch&&Mt(e,"touchmove",r.wheelHandler),s},ve=(function(){function n(t,r){Mi||n.register(W)||console.warn("Please gsap.registerPlugin(ScrollTrigger)"),dl(this),this.init(t,r)}var e=n.prototype;return e.init=function(r,i){if(this.progress=this.start=0,this.vars&&this.kill(!0,!0),!ks){this.update=this.refresh=this.kill=Gn;return}r=zh(In(r)||xs(r)||r.nodeType?{trigger:r}:r,Yo);var s=r,a=s.onUpdate,c=s.toggleClass,u=s.id,d=s.onToggle,f=s.onRefresh,g=s.scrub,m=s.trigger,E=s.pin,R=s.pinSpacing,N=s.invalidateOnRefresh,k=s.anticipatePin,K=s.onScrubComplete,F=s.onSnapComplete,X=s.once,O=s.snap,Me=s.pinReparent,se=s.pinSpacer,w=s.containerAnimation,y=s.fastScrollEnd,v=s.preventOverlaps,_=r.horizontal||r.containerAnimation&&r.horizontal!==!1?fn:kt,A=!g&&g!==0,I=gn(r.scroller||Te),T=W.core.getCache(I),be=gi(I),Ye=("pinType"in r?r.pinType:Vr(I,"pinType")||be&&"fixed")==="fixed",Xe=[r.onEnter,r.onLeave,r.onEnterBack,r.onLeaveBack],ue=A&&r.toggleActions.split(" "),ke="markers"in r?r.markers:Yo.markers,Le=be?0:parseFloat(Cn(I)["border"+_.p2+es])||0,b=this,nt=r.onRefreshInit&&function(){return r.onRefreshInit(b)},qe=Fy(I,be,_),Se=Uy(I,be),rt=0,lt=0,z=0,U=zr(I,_),L,q,Y,J,ge,oe,Ae,$e,ze,P,vt,ut,Wt,Fe,Je,Lt,Ft,je,He,ye,Et,St,Gt,sn,De,zn,ht,En,jn,Ut,pn,ce,on,Z,G,_e,We,Kt,Tt;if(b._startClamp=b._endClamp=!1,b._dir=_,k*=45,b.scroller=I,b.scroll=w?w.time.bind(w):U,J=U(),Or&&U.rec==null&&(U.rec=J),b.vars=r,i=i||r.animation,"refreshPriority"in r&&(ep=1,r.refreshPriority===-9999&&(Ws=b)),T.tweenScroll=T.tweenScroll||{top:Yh(I,kt),left:Yh(I,fn)},b.tweenTo=L=T.tweenScroll[_.p],b.scrubDuration=function(M){on=xs(M)&&M,on?ce?ce.duration(M):ce=W.to(i,{ease:"expo",totalProgress:"+=0",inherit:!1,duration:on,paused:!0,onComplete:function(){return K&&K(b)}}):(ce&&ce.progress(1).kill(),ce=0)},i&&(i.vars.lazy=!1,i._initted&&!b.isReverted||i.vars.immediateRender!==!1&&r.immediateRender!==!1&&i.duration()&&i.render(0,!0,!0),b.animation=i.pause(),i.scrollTrigger=b,b.scrubDuration(g),Ut=0,u||(u=i.vars.id)),O&&((!ri(O)||O.push)&&(O={snapTo:O}),"scrollBehavior"in Ue.style&&W.set(be?[Ue,An]:I,{scrollBehavior:"auto"}),we.forEach(function(M){return nn(M)&&M.target===(be?Qe.scrollingElement||An:I)&&(M.smooth=!1)}),Y=nn(O.snapTo)?O.snapTo:O.snapTo==="labels"?qy(i):O.snapTo==="labelsDirectional"?$y(i):O.directional!==!1?function(M,Q){return Xl(O.snapTo)(M,Zt()-lt<500?0:Q.direction)}:W.utils.snap(O.snapTo),Z=O.duration||{min:.1,max:2},Z=ri(Z)?qs(Z.min,Z.max):qs(Z,Z),G=W.delayedCall(O.delay||on/2||.1,function(){var M=U(),Q=Zt()-lt<500,B=L.tween;if((Q||Math.abs(b.getVelocity())<10)&&!B&&!cc&&rt!==M){var H=(M-oe)/Fe,he=i&&!A?i.totalProgress():H,ne=Q?0:(he-pn)/(Zt()-Cs)*1e3||0,Ve=W.utils.clamp(-H,1-H,xi(ne/2)*ne/.185),pt=H+(O.inertia===!1?0:Ve),Ge,Ke,xe=O,Rt=xe.onStart,Ce=xe.onInterrupt,xt=xe.onComplete;if(Ge=Y(pt,b),xs(Ge)||(Ge=pt),Ke=Math.max(0,Math.round(oe+Ge*Fe)),M<=Ae&&M>=oe&&Ke!==M){if(B&&!B._initted&&B.data<=xi(Ke-M))return;O.inertia===!1&&(Ve=Ge-H),L(Ke,{duration:Z(xi(Math.max(xi(pt-he),xi(Ge-he))*.185/ne/.05||0)),ease:O.ease||"power3",data:xi(Ke-M),onInterrupt:function(){return G.restart(!0)&&Ce&&Di(b,Ce)},onComplete:function(){b.update(),rt=U(),i&&!A&&(ce?ce.resetTo("totalProgress",Ge,i._tTime/i._tDur):i.progress(Ge)),Ut=pn=i&&!A?i.totalProgress():b.progress,F&&F(b),xt&&Di(b,xt)}},M,Ve*Fe,Ke-M-Ve*Fe),Rt&&Di(b,Rt,L.tween)}}else b.isActive&&rt!==M&&G.restart(!0)}).pause()),u&&(pl[u]=b),m=b.trigger=gn(m||E!==!0&&E),Tt=m&&m._gsap&&m._gsap.stRevert,Tt&&(Tt=Tt(b)),E=E===!0?m:gn(E),In(c)&&(c={targets:m,className:c}),E&&(R===!1||R===Pn||(R=!R&&E.parentNode&&E.parentNode.style&&Cn(E.parentNode).display==="flex"?!1:It),b.pin=E,q=W.core.getCache(E),q.spacer?Je=q.pinState:(se&&(se=gn(se),se&&!se.nodeType&&(se=se.current||se.nativeElement),q.spacerIsNative=!!se,se&&(q.spacerState=Jo(se))),q.spacer=je=se||Qe.createElement("div"),je.classList.add("pin-spacer"),u&&je.classList.add("pin-spacer-"+u),q.pinState=Je=Jo(E)),r.force3D!==!1&&W.set(E,{force3D:!0}),b.spacer=je=q.spacer,jn=Cn(E),sn=jn[R+_.os2],ye=W.getProperty(E),Et=W.quickSetter(E,_.a,Ct),Wc(E,je,jn),Ft=Jo(E)),ke){ut=ri(ke)?zh(ke,jh):jh,P=Xo("scroller-start",u,I,_,ut,0),vt=Xo("scroller-end",u,I,_,ut,0,P),He=P["offset"+_.op.d2];var Bt=gn(Vr(I,"content")||I);$e=this.markerStart=Xo("start",u,Bt,_,ut,He,0,w),ze=this.markerEnd=Xo("end",u,Bt,_,ut,He,0,w),w&&(Kt=W.quickSetter([$e,ze],_.a,Ct)),!Ye&&!(Yn.length&&Vr(I,"fixedMarkers")===!0)&&(By(be?Ue:I),W.set([P,vt],{force3D:!0}),zn=W.quickSetter(P,_.a,Ct),En=W.quickSetter(vt,_.a,Ct))}if(w){var ee=w.vars.onUpdate,te=w.vars.onUpdateParams;w.eventCallback("onUpdate",function(){b.update(0,0,1),ee&&ee.apply(w,te||[])})}if(b.previous=function(){return Ee[Ee.indexOf(b)-1]},b.next=function(){return Ee[Ee.indexOf(b)+1]},b.revert=function(M,Q){if(!Q)return b.kill(!0);var B=M!==!1||!b.enabled,H=Jt;B!==b.isReverted&&(B&&(_e=Math.max(U(),b.scroll.rec||0),z=b.progress,We=i&&i.progress()),$e&&[$e,ze,P,vt].forEach(function(he){return he.style.display=B?"none":"block"}),B&&(Jt=b,b.update(B)),E&&(!Me||!b.isActive)&&(B?Hy(E,je,Je):Wc(E,je,Cn(E),De)),B||b.update(B),Jt=H,b.isReverted=B)},b.refresh=function(M,Q,B,H){if(!((Jt||!b.enabled)&&!Q)){if(E&&M&&Dn){Mt(n,"scrollEnd",hp);return}!dn&&nt&&nt(b),Jt=b,L.tween&&!B&&(L.tween.kill(),L.tween=0),ce&&ce.pause(),N&&i&&(i.revert({kill:!1}).invalidate(),i.getChildren?i.getChildren(!0,!0,!1).forEach(function(Mn){return Mn.vars.immediateRender&&Mn.render(0,!0,!0)}):i.vars.immediateRender&&i.render(0,!0,!0)),b.isReverted||b.revert(!0,!0),b._subPinOffset=!1;var he=qe(),ne=Se(),Ve=w?w.duration():Qn(I,_),pt=Fe<=.01||!Fe,Ge=0,Ke=H||0,xe=ri(B)?B.end:r.end,Rt=r.endTrigger||m,Ce=ri(B)?B.start:r.start||(r.start===0||!m?0:E?"0 0":"0 100%"),xt=b.pinnedContainer=r.pinnedContainer&&gn(r.pinnedContainer,b),an=m&&Math.max(0,Ee.indexOf(b))||0,ot=an,at,Pt,Hn,Ri,mt,dt,mn,ar,Wn,cr,Rn,Ir,Zr;for(ke&&ri(B)&&(Ir=W.getProperty(P,_.p),Zr=W.getProperty(vt,_.p));ot-- >0;)dt=Ee[ot],dt.end||dt.refresh(0,1)||(Jt=b),mn=dt.pin,mn&&(mn===m||mn===E||mn===xt)&&!dt.isReverted&&(cr||(cr=[]),cr.unshift(dt),dt.revert(!0,!0)),dt!==Ee[ot]&&(an--,ot--);for(nn(Ce)&&(Ce=Ce(b)),Ce=Uh(Ce,"start",b),oe=Kh(Ce,m,he,_,U(),$e,P,b,ne,Le,Ye,Ve,w,b._startClamp&&"_startClamp")||(E?-.001:0),nn(xe)&&(xe=xe(b)),In(xe)&&!xe.indexOf("+=")&&(~xe.indexOf(" ")?xe=(In(Ce)?Ce.split(" ")[0]:"")+xe:(Ge=ua(xe.substr(2),he),xe=In(Ce)?Ce:(w?W.utils.mapRange(0,w.duration(),w.scrollTrigger.start,w.scrollTrigger.end,oe):oe)+Ge,Rt=m)),xe=Uh(xe,"end",b),Ae=Math.max(oe,Kh(xe||(Rt?"100% 0":Ve),Rt,he,_,U()+Ge,ze,vt,b,ne,Le,Ye,Ve,w,b._endClamp&&"_endClamp"))||-.001,Ge=0,ot=an;ot--;)dt=Ee[ot]||{},mn=dt.pin,mn&&dt.start-dt._pinPush<=oe&&!w&&dt.end>0&&(at=dt.end-(b._startClamp?Math.max(0,dt.start):dt.start),(mn===m&&dt.start-dt._pinPush<oe||mn===xt)&&isNaN(Ce)&&(Ge+=at*(1-dt.progress)),mn===E&&(Ke+=at));if(oe+=Ge,Ae+=Ge,b._startClamp&&(b._startClamp+=Ge),b._endClamp&&!dn&&(b._endClamp=Ae||-.001,Ae=Math.min(Ae,Qn(I,_))),Fe=Ae-oe||(oe-=.01)&&.001,pt&&(z=W.utils.clamp(0,1,W.utils.normalize(oe,Ae,_e))),b._pinPush=Ke,$e&&Ge&&(at={},at[_.a]="+="+Ge,xt&&(at[_.p]="-="+U()),W.set([$e,ze],at)),E&&!(fl&&b.end>=Qn(I,_)))at=Cn(E),Ri=_===kt,Hn=U(),St=parseFloat(ye(_.a))+Ke,!Ve&&Ae>1&&(Rn=(be?Qe.scrollingElement||An:I).style,Rn={style:Rn,value:Rn["overflow"+_.a.toUpperCase()]},be&&Cn(Ue)["overflow"+_.a.toUpperCase()]!=="scroll"&&(Rn.style["overflow"+_.a.toUpperCase()]="scroll")),Wc(E,je,at),Ft=Jo(E),Pt=hr(E,!0),ar=Ye&&zr(I,Ri?fn:kt)(),R?(De=[R+_.os2,Fe+Ke+Ct],De.t=je,ot=R===It?Na(E,_)+Fe+Ke:0,ot&&(De.push(_.d,ot+Ct),je.style.flexBasis!=="auto"&&(je.style.flexBasis=ot+Ct)),Wi(De),xt&&Ee.forEach(function(Mn){Mn.pin===xt&&Mn.vars.pinSpacing!==!1&&(Mn._subPinOffset=!0)}),Ye&&U(_e)):(ot=Na(E,_),ot&&je.style.flexBasis!=="auto"&&(je.style.flexBasis=ot+Ct)),Ye&&(mt={top:Pt.top+(Ri?Hn-oe:ar)+Ct,left:Pt.left+(Ri?ar:Hn-oe)+Ct,boxSizing:"border-box",position:"fixed"},mt[li]=mt["max"+es]=Math.ceil(Pt.width)+Ct,mt[ui]=mt["max"+Yl]=Math.ceil(Pt.height)+Ct,mt[Pn]=mt[Pn+js]=mt[Pn+$s]=mt[Pn+Hs]=mt[Pn+zs]="0",mt[It]=at[It],mt[It+js]=at[It+js],mt[It+$s]=at[It+$s],mt[It+Hs]=at[It+Hs],mt[It+zs]=at[It+zs],Lt=Gy(Je,mt,Me),dn&&U(0)),i?(Wn=i._initted,$c(1),i.render(i.duration(),!0,!0),Gt=ye(_.a)-St+Fe+Ke,ht=Math.abs(Fe-Gt)>1,Ye&&ht&&Lt.splice(Lt.length-2,2),i.render(0,!0,!0),Wn||i.invalidate(!0),i.parent||i.totalTime(i.totalTime()),$c(0)):Gt=Fe,Rn&&(Rn.value?Rn.style["overflow"+_.a.toUpperCase()]=Rn.value:Rn.style.removeProperty("overflow-"+_.a));else if(m&&U()&&!w)for(Pt=m.parentNode;Pt&&Pt!==Ue;)Pt._pinOffset&&(oe-=Pt._pinOffset,Ae-=Pt._pinOffset),Pt=Pt.parentNode;cr&&cr.forEach(function(Mn){return Mn.revert(!1,!0)}),b.start=oe,b.end=Ae,J=ge=dn?_e:U(),!w&&!dn&&!Or&&(J<_e&&U(_e),b.scroll.rec=0),b.revert(!1,!0),lt=Zt(),G&&(rt=-1,G.restart(!0)),Jt=0,i&&A&&(i._initted||We)&&i.progress()!==We&&i.progress(We||0,!0).render(i.time(),!0,!0),(pt||z!==b.progress||w||N||i&&!i._initted)&&(i&&!A&&(i._initted||z||i.vars.immediateRender!==!1)&&i.totalProgress(w&&oe<-.001&&!z?W.utils.normalize(oe,Ae,0):z,!0),b.progress=pt||(J-oe)/Fe===z?0:z),E&&R&&(je._pinOffset=Math.round(b.progress*Gt)),ce&&ce.invalidate(),isNaN(Ir)||(Ir-=W.getProperty(P,_.p),Zr-=W.getProperty(vt,_.p),Zo(P,_,Ir),Zo($e,_,Ir-(H||0)),Zo(vt,_,Zr),Zo(ze,_,Zr-(H||0))),pt&&!dn&&b.update(),f&&!dn&&!Wt&&(Wt=!0,f(b),Wt=!1)}},b.getVelocity=function(){return(U()-ge)/(Zt()-Cs)*1e3||0},b.endAnimation=function(){Ss(b.callbackAnimation),i&&(ce?ce.progress(1):i.paused()?A||Ss(i,b.direction<0,1):Ss(i,i.reversed()))},b.labelToScroll=function(M){return i&&i.labels&&(oe||b.refresh()||oe)+i.labels[M]/i.duration()*Fe||0},b.getTrailing=function(M){var Q=Ee.indexOf(b),B=b.direction>0?Ee.slice(0,Q).reverse():Ee.slice(Q+1);return(In(M)?B.filter(function(H){return H.vars.preventOverlaps===M}):B).filter(function(H){return b.direction>0?H.end<=oe:H.start>=Ae})},b.update=function(M,Q,B){if(!(w&&!B&&!M)){var H=dn===!0?_e:b.scroll(),he=M?0:(H-oe)/Fe,ne=he<0?0:he>1?1:he||0,Ve=b.progress,pt,Ge,Ke,xe,Rt,Ce,xt,an;if(Q&&(ge=J,J=w?U():H,O&&(pn=Ut,Ut=i&&!A?i.totalProgress():ne)),k&&E&&!Jt&&!Wo&&Dn&&(!ne&&oe<H+(H-ge)/(Zt()-Cs)*k?ne=1e-4:ne===1&&Ae>H+(H-ge)/(Zt()-Cs)*k&&(ne=.9999)),ne!==Ve&&b.enabled){if(pt=b.isActive=!!ne&&ne<1,Ge=!!Ve&&Ve<1,Ce=pt!==Ge,Rt=Ce||!!ne!=!!Ve,b.direction=ne>Ve?1:-1,b.progress=ne,Rt&&!Jt&&(Ke=ne&&!Ve?0:ne===1?1:Ve===1?2:3,A&&(xe=!Ce&&ue[Ke+1]!=="none"&&ue[Ke+1]||ue[Ke],an=i&&(xe==="complete"||xe==="reset"||xe in i))),v&&(Ce||an)&&(an||g||!i)&&(nn(v)?v(b):b.getTrailing(v).forEach(function(Hn){return Hn.endAnimation()})),A||(ce&&!Jt&&!Wo?(ce._dp._time-ce._start!==ce._time&&ce.render(ce._dp._time-ce._start),ce.resetTo?ce.resetTo("totalProgress",ne,i._tTime/i._tDur):(ce.vars.totalProgress=ne,ce.invalidate().restart())):i&&i.totalProgress(ne,!!(Jt&&(lt||M)))),E){if(M&&R&&(je.style[R+_.os2]=sn),!Ye)Et(Ds(St+Gt*ne));else if(Rt){if(xt=!M&&ne>Ve&&Ae+1>H&&H+1>=Qn(I,_),Me)if(!M&&(pt||xt)){var ot=hr(E,!0),at=H-oe;Qh(E,Ue,ot.top+(_===kt?at:0)+Ct,ot.left+(_===kt?0:at)+Ct)}else Qh(E,je);Wi(pt||xt?Lt:Ft),ht&&ne<1&&pt||Et(St+(ne===1&&!xt?Gt:0))}}O&&!L.tween&&!Jt&&!Wo&&G.restart(!0),c&&(Ce||X&&ne&&(ne<1||!zc))&&no(c.targets).forEach(function(Hn){return Hn.classList[pt||X?"add":"remove"](c.className)}),a&&!A&&!M&&a(b),Rt&&!Jt?(A&&(an&&(xe==="complete"?i.pause().totalProgress(1):xe==="reset"?i.restart(!0).pause():xe==="restart"?i.restart(!0):i[xe]()),a&&a(b)),(Ce||!zc)&&(d&&Ce&&Di(b,d),Xe[Ke]&&Di(b,Xe[Ke]),X&&(ne===1?b.kill(!1,1):Xe[Ke]=0),Ce||(Ke=ne===1?1:3,Xe[Ke]&&Di(b,Xe[Ke]))),y&&!pt&&Math.abs(b.getVelocity())>(xs(y)?y:2500)&&(Ss(b.callbackAnimation),ce?ce.progress(1):Ss(i,xe==="reverse"?1:!ne,1))):A&&a&&!Jt&&a(b)}if(En){var Pt=w?H/w.duration()*(w._caScrollDist||0):H;zn(Pt+(P._isFlipped?1:0)),En(Pt)}Kt&&Kt(-H/w.duration()*(w._caScrollDist||0))}},b.enable=function(M,Q){b.enabled||(b.enabled=!0,Mt(I,"resize",Ns),be||Mt(I,"scroll",Ni),nt&&Mt(n,"refreshInit",nt),M!==!1&&(b.progress=z=0,J=ge=rt=U()),Q!==!1&&b.refresh())},b.getTween=function(M){return M&&L?L.tween:ce},b.setPositions=function(M,Q,B,H){if(w){var he=w.scrollTrigger,ne=w.duration(),Ve=he.end-he.start;M=he.start+Ve*M/ne,Q=he.start+Ve*Q/ne}b.refresh(!1,!1,{start:Bh(M,B&&!!b._startClamp),end:Bh(Q,B&&!!b._endClamp)},H),b.update()},b.adjustPinSpacing=function(M){if(De&&M){var Q=De.indexOf(_.d)+1;De[Q]=parseFloat(De[Q])+M+Ct,De[1]=parseFloat(De[1])+M+Ct,Wi(De)}},b.disable=function(M,Q){if(M!==!1&&b.revert(!0,!0),b.enabled&&(b.enabled=b.isActive=!1,Q||ce&&ce.pause(),_e=0,q&&(q.uncache=1),nt&&Nt(n,"refreshInit",nt),G&&(G.pause(),L.tween&&L.tween.kill()&&(L.tween=0)),!be)){for(var B=Ee.length;B--;)if(Ee[B].scroller===I&&Ee[B]!==b)return;Nt(I,"resize",Ns),be||Nt(I,"scroll",Ni)}},b.kill=function(M,Q){b.disable(M,Q),ce&&!Q&&ce.kill(),u&&delete pl[u];var B=Ee.indexOf(b);B>=0&&Ee.splice(B,1),B===hn&&da>0&&hn--,B=0,Ee.forEach(function(H){return H.scroller===b.scroller&&(B=1)}),B||dn||Or||(b.scroll.rec=0),i&&(i.scrollTrigger=null,M&&i.revert({kill:!1}),Q||i.kill()),$e&&[$e,ze,P,vt].forEach(function(H){return H.parentNode&&H.parentNode.removeChild(H)}),Ws===b&&(Ws=0),E&&(q&&(q.uncache=1),B=0,Ee.forEach(function(H){return H.pin===E&&B++}),B||(q.spacer=0)),r.onKill&&r.onKill(b)},Ee.push(b),b.enable(!1,!1),Tt&&Tt(b),i&&i.add&&!Fe){var ie=b.update;b.update=function(){b.update=ie,we.cache++,oe||Ae||b.refresh()},W.delayedCall(.01,b.update),Fe=.01,oe=Ae=0}else b.refresh();E&&jy()},n.register=function(r){return Mi||(W=r||sp(),ip()&&window.document&&n.enable(),Mi=ks),Mi},n.defaults=function(r){if(r)for(var i in r)Yo[i]=r[i];return Yo},n.disable=function(r,i){ks=0,Ee.forEach(function(a){return a[i?"kill":"disable"](r)}),Nt(Te,"wheel",Ni),Nt(Qe,"scroll",Ni),clearInterval(Ho),Nt(Qe,"touchcancel",Gn),Nt(Ue,"touchstart",Gn),Ko(Nt,Qe,"pointerdown,touchstart,mousedown",qh),Ko(Nt,Qe,"pointerup,touchend,mouseup",$h),xa.kill(),Go(Nt);for(var s=0;s<we.length;s+=3)Qo(Nt,we[s],we[s+1]),Qo(Nt,we[s],we[s+2])},n.enable=function(){if(Te=window,Qe=document,An=Qe.documentElement,Ue=Qe.body,W){if(no=W.utils.toArray,qs=W.utils.clamp,dl=W.core.context||Gn,$c=W.core.suppressOverwrites||Gn,Wl=Te.history.scrollRestoration||"auto",ml=Te.pageYOffset||0,W.core.globals("ScrollTrigger",n),Ue){ks=1,Hi=document.createElement("div"),Hi.style.height="100vh",Hi.style.position="absolute",mp(),Ly(),yt.register(W),n.isTouch=yt.isTouch,Rr=yt.isTouch&&/(iPad|iPhone|iPod|Mac)/g.test(navigator.userAgent),hl=yt.isTouch===1,Mt(Te,"wheel",Ni),Hl=[Te,Qe,An,Ue],W.matchMedia?(n.matchMedia=function(f){var g=W.matchMedia(),m;for(m in f)g.add(m,f[m]);return g},W.addEventListener("matchMediaInit",function(){fp(),Jl()}),W.addEventListener("matchMediaRevert",function(){return dp()}),W.addEventListener("matchMedia",function(){si(0,1),_i("matchMedia")}),W.matchMedia().add("(orientation: portrait)",function(){return Hc(),Hc})):console.warn("Requires GSAP 3.11.0 or later"),Hc(),Mt(Qe,"scroll",Ni);var r=Ue.hasAttribute("style"),i=Ue.style,s=i.borderTopStyle,a=W.core.Animation.prototype,c,u;for(a.revert||Object.defineProperty(a,"revert",{value:function(){return this.time(-.01,!0)}}),i.borderTopStyle="solid",c=hr(Ue),kt.m=Math.round(c.top+kt.sc())||0,fn.m=Math.round(c.left+fn.sc())||0,s?i.borderTopStyle=s:i.removeProperty("border-top-style"),r||(Ue.setAttribute("style",""),Ue.removeAttribute("style")),Ho=setInterval(Hh,250),W.delayedCall(.5,function(){return Wo=0}),Mt(Qe,"touchcancel",Gn),Mt(Ue,"touchstart",Gn),Ko(Mt,Qe,"pointerdown,touchstart,mousedown",qh),Ko(Mt,Qe,"pointerup,touchend,mouseup",$h),ul=W.utils.checkPrefix("transform"),fa.push(ul),Mi=Zt(),xa=W.delayedCall(.2,si).pause(),Vi=[Qe,"visibilitychange",function(){var f=Te.innerWidth,g=Te.innerHeight;Qe.hidden?(Lh=f,Fh=g):(Lh!==f||Fh!==g)&&Ns()},Qe,"DOMContentLoaded",si,Te,"load",si,Te,"resize",Ns],Go(Mt),Ee.forEach(function(f){return f.enable(0,1)}),u=0;u<we.length;u+=3)Qo(Nt,we[u],we[u+1]),Qo(Nt,we[u],we[u+2])}else if(Qe){var d=function f(){n.enable(),Qe.removeEventListener("DOMContentLoaded",f)};Qe.addEventListener("DOMContentLoaded",d)}}},n.config=function(r){"limitCallbacks"in r&&(zc=!!r.limitCallbacks);var i=r.syncInterval;i&&clearInterval(Ho)||(Ho=i)&&setInterval(Hh,i),"ignoreMobileResize"in r&&(hl=n.isTouch===1&&r.ignoreMobileResize),"autoRefreshEvents"in r&&(Go(Nt)||Go(Mt,r.autoRefreshEvents||"none"),tp=(r.autoRefreshEvents+"").indexOf("resize")===-1)},n.scrollerProxy=function(r,i){var s=gn(r),a=we.indexOf(s),c=gi(s);~a&&we.splice(a,c?6:2),i&&(c?Yn.unshift(Te,i,Ue,i,An,i):Yn.unshift(s,i))},n.clearMatchMedia=function(r){Ee.forEach(function(i){return i._ctx&&i._ctx.query===r&&i._ctx.kill(!0,!0)})},n.isInViewport=function(r,i,s){var a=(In(r)?gn(r):r).getBoundingClientRect(),c=a[s?li:ui]*i||0;return s?a.right-c>0&&a.left+c<Te.innerWidth:a.bottom-c>0&&a.top+c<Te.innerHeight},n.positionInViewport=function(r,i,s){In(r)&&(r=gn(r));var a=r.getBoundingClientRect(),c=a[s?li:ui],u=i==null?c/2:i in Ma?Ma[i]*c:~i.indexOf("%")?parseFloat(i)*c/100:parseFloat(i)||0;return s?(a.left+u)/Te.innerWidth:(a.top+u)/Te.innerHeight},n.killAll=function(r){if(Ee.slice(0).forEach(function(s){return s.vars.id!=="ScrollSmoother"&&s.kill()}),r!==!0){var i=yi.killAll||[];yi={},i.forEach(function(s){return s()})}},n})();ve.version="3.15.1";ve.saveStyles=function(n){return n?no(n).forEach(function(e){if(e&&e.style){var t=wn.indexOf(e);t>=0&&wn.splice(t,5),wn.push(e,e.style.cssText,e.getBBox&&e.getAttribute("transform"),W.core.getCache(e),dl())}}):wn};ve.revert=function(n,e){return Jl(!n,e)};ve.create=function(n,e){return new ve(n,e)};ve.refresh=function(n){return n?Ns(!0):(Mi||ve.register())&&si(!0)};ve.update=function(n){return++we.cache&&gr(n===!0?2:0)};ve.clearScrollMemory=pp;ve.maxScroll=function(n,e){return Qn(n,e?fn:kt)};ve.getScrollFunc=function(n,e){return zr(gn(n),e?fn:kt)};ve.getById=function(n){return pl[n]};ve.getAll=function(){return Ee.filter(function(n){return n.vars.id!=="ScrollSmoother"})};ve.isScrolling=function(){return!!Dn};ve.snapDirectional=Xl;ve.addEventListener=function(n,e){var t=yi[n]||(yi[n]=[]);~t.indexOf(e)||t.push(e)};ve.removeEventListener=function(n,e){var t=yi[n],r=t&&t.indexOf(e);r>=0&&t.splice(r,1)};ve.batch=function(n,e){var t=[],r={},i=e.interval||.016,s=e.batchMax||1e9,a=function(d,f){var g=[],m=[],E=W.delayedCall(i,function(){f(g,m),g=[],m=[]}).pause();return function(R){g.length||E.restart(!0),g.push(R.trigger),m.push(R),s<=g.length&&E.progress(1)}},c;for(c in e)r[c]=c.substr(0,2)==="on"&&nn(e[c])&&c!=="onRefreshInit"?a(c,e[c]):e[c];return nn(s)&&(s=s(),Mt(ve,"refresh",function(){return s=e.batchMax()})),no(n).forEach(function(u){var d={};for(c in r)d[c]=r[c];d.trigger=u,t.push(ve.create(d))}),t};var Xh=function(e,t,r,i){return t>i?e(i):t<0&&e(0),r>i?(i-t)/(r-t):r<0?t/(t-r):1},Gc=function n(e,t){t===!0?e.style.removeProperty("touch-action"):e.style.touchAction=t===!0?"auto":t?"pan-"+t+(yt.isTouch?" pinch-zoom":""):"none",e===An&&n(Ue,t)},ea={auto:1,scroll:1},Qy=function(e){var t=e.event,r=e.target,i=e.axis,s=(t.changedTouches?t.changedTouches[0]:t).target,a=s._gsap||W.core.getCache(s),c=Zt(),u;if(!a._isScrollT||c-a._isScrollT>2e3){for(;s&&s!==Ue&&(s.scrollHeight<=s.clientHeight&&s.scrollWidth<=s.clientWidth||!(ea[(u=Cn(s)).overflowY]||ea[u.overflowX]));)s=s.parentNode;a._isScroll=s&&s!==r&&!gi(s)&&(ea[(u=Cn(s)).overflowY]||ea[u.overflowX]),a._isScrollT=c}(a._isScroll||i==="x")&&(t.stopPropagation(),t._gsapAllow=!0)},yp=function(e,t,r,i){return yt.create({target:e,capture:!0,debounce:!1,lockAxis:!0,type:t,onWheel:i=i&&Qy,onPress:i,onDrag:i,onScroll:i,onEnable:function(){return r&&Mt(Qe,yt.eventTypes[0],Zh,!1,!0)},onDisable:function(){return Nt(Qe,yt.eventTypes[0],Zh,!0)}})},Yy=/(input|label|select|textarea)/i,Jh,Zh=function(e){var t=Yy.test(e.target.tagName);(t||Jh)&&(e._gsapAllow=!0,Jh=t)},Xy=function(e){ri(e)||(e={}),e.preventDefault=e.isNormalizer=e.allowClicks=!0,e.type||(e.type="wheel,touch"),e.debounce=!!e.debounce,e.id=e.id||"normalizer";var t=e,r=t.normalizeScrollX,i=t.momentum,s=t.allowNestedScroll,a=t.onRelease,c,u,d=gn(e.target)||An,f=W.core.globals().ScrollSmoother,g=f&&f.get(),m=Rr&&(e.content&&gn(e.content)||g&&e.content!==!1&&!g.smooth()&&g.content()),E=zr(d,kt),R=zr(d,fn),N=1,k=(yt.isTouch&&Te.visualViewport?Te.visualViewport.scale*Te.visualViewport.width:Te.outerWidth)/Te.innerWidth,K=0,F=nn(i)?function(){return i(c)}:function(){return i||2.8},X,O,Me=yp(d,e.type,!0,s),se=function(){return O=!1},w=Gn,y=Gn,v=function(){u=Qn(d,kt),y=qs(Rr?1:0,u),r&&(w=qs(0,Qn(d,fn))),X=hi},_=function(){m._gsap.y=Ds(parseFloat(m._gsap.y)+E.offset)+"px",m.style.transform="matrix3d(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, "+parseFloat(m._gsap.y)+", 0, 1)",E.offset=E.cacheID=0},A=function(){if(O){requestAnimationFrame(se);var ke=Ds(c.deltaY/2),Le=y(E.v-ke);if(m&&Le!==E.v+E.offset){E.offset=Le-E.v;var b=Ds((parseFloat(m&&m._gsap.y)||0)-E.offset);m.style.transform="matrix3d(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, "+b+", 0, 1)",m._gsap.y=b+"px",E.cacheID=we.cache,gr()}return!0}E.offset&&_(),O=!0},I,T,be,Ye,Xe=function(){v(),I.isActive()&&I.vars.scrollY>u&&(E()>u?I.progress(1)&&E(u):I.resetTo("scrollY",u))};return m&&W.set(m,{y:"+=0"}),e.ignoreCheck=function(ue){return Rr&&ue.type==="touchmove"&&A()||N>1.05&&ue.type!=="touchstart"||c.isGesturing||ue.touches&&ue.touches.length>1},e.onPress=function(){O=!1;var ue=N;N=Ds((Te.visualViewport&&Te.visualViewport.scale||1)/k),I.pause(),ue!==N&&Gc(d,N>1.01?!0:r?!1:"x"),T=R(),be=E(),v(),X=hi},e.onRelease=e.onGestureStart=function(ue,ke){if(E.offset&&_(),!ke)Ye.restart(!0);else{we.cache++;var Le=F(),b,nt;r&&(b=R(),nt=b+Le*.05*-ue.velocityX/.227,Le*=Xh(R,b,nt,Qn(d,fn)),I.vars.scrollX=w(nt)),b=E(),nt=b+Le*.05*-ue.velocityY/.227,Le*=Xh(E,b,nt,Qn(d,kt)),I.vars.scrollY=y(nt),I.invalidate().duration(Le).play(.01),(Rr&&I.vars.scrollY>=u||b>=u-1)&&W.to({},{onUpdate:Xe,duration:Le})}a&&a(ue)},e.onWheel=function(){I._ts&&I.pause(),Zt()-K>1e3&&(X=0,K=Zt())},e.onChange=function(ue,ke,Le,b,nt){if(hi!==X&&v(),ke&&r&&R(w(b[2]===ke?T+(ue.startX-ue.x):R()+ke-b[1])),Le){E.offset&&_();var qe=nt[2]===Le,Se=qe?be+ue.startY-ue.y:E()+Le-nt[1],rt=y(Se);qe&&Se!==rt&&(be+=rt-Se),E(rt)}(Le||ke)&&gr()},e.onEnable=function(){Gc(d,r?!1:"x"),ve.addEventListener("refresh",Xe),Mt(Te,"resize",Xe),E.smooth&&(E.target.style.scrollBehavior="auto",E.smooth=R.smooth=!1),Me.enable()},e.onDisable=function(){Gc(d,!0),Nt(Te,"resize",Xe),ve.removeEventListener("refresh",Xe),Me.kill()},e.lockAxis=e.lockAxis!==!1,c=new yt(e),c.iOS=Rr,Rr&&!E()&&E(1),Rr&&W.ticker.add(Gn),Ye=c._dc,I=W.to(c,{ease:"power4",paused:!0,inherit:!1,scrollX:r?"+=0.1":"+=0",scrollY:"+=0.1",modifiers:{scrollY:gp(E,E(),function(){return I.pause()})},onUpdate:gr,onComplete:Ye.vars.onComplete}),c};ve.sort=function(n){if(nn(n))return Ee.sort(n);var e=Te.pageYOffset||0;return ve.getAll().forEach(function(t){return t._sortY=t.trigger?e+t.trigger.getBoundingClientRect().top:t.start+Te.innerHeight}),Ee.sort(n||function(t,r){return(t.vars.refreshPriority||0)*-1e6+(t.vars.containerAnimation?1e6:t._sortY)-((r.vars.containerAnimation?1e6:r._sortY)+(r.vars.refreshPriority||0)*-1e6)})};ve.observe=function(n){return new yt(n)};ve.normalizeScroll=function(n){if(typeof n>"u")return un;if(n===!0&&un)return un.enable();if(n===!1){un&&un.kill(),un=n;return}var e=n instanceof yt?n:Xy(n);return un&&un.target===e.target&&un.kill(),gi(e.target)&&(un=e),e};ve.core={_getVelocityProp:ll,_inputObserver:yp,_scrollers:we,_proxies:Yn,bridge:{ss:function(){Dn||_i("scrollStart"),Dn=Zt()},ref:function(){return Jt}}};sp()&&W.registerPlugin(ve);me.registerPlugin(ve);function Jy({hero3d:n}={}){const e=window.matchMedia("(prefers-reduced-motion: reduce)"),t=document.getElementById("eclipsePreloader");function r(){me.set(".hero-anim",{opacity:1,y:0,clipPath:"none",clearProps:"transform,clipPath"})}let i=null;const s=window.matchMedia("(pointer: coarse)").matches;!e.matches&&!s&&(i=new ky({duration:1.15,easing:f=>Math.min(1,1.001-Math.pow(2,-10*f)),orientation:"vertical",smoothWheel:!0,wheelMultiplier:.95}),i.on("scroll",ve.update),me.ticker.add(f=>{i.raf(f*1e3)}),me.ticker.lagSmoothing(0)),document.querySelectorAll('a[href^="#"]').forEach(f=>{f.addEventListener("click",g=>{const m=f.getAttribute("href");if(!m||m==="#")return;const E=document.querySelector(m);E&&i&&(g.preventDefault(),i.scrollTo(E,{offset:-64,duration:1.2}))})});const a=(()=>{try{return sessionStorage.getItem("as_intro_seen")==="1"}catch{return!1}})();function c(){if(e.matches){r();return}me.timeline({defaults:{ease:"power3.out"}}).fromTo(".hero-kicker",{opacity:0,x:-18},{opacity:1,x:0,duration:.65},0).fromTo(".hero-kicker-line",{scaleX:0,transformOrigin:"left center"},{scaleX:1,duration:.7,ease:"expo.out"},.05).fromTo(".hero-title",{opacity:0,y:34,clipPath:"inset(0 0 100% 0)"},{opacity:1,y:0,clipPath:"inset(0 0 0% 0)",duration:.95,ease:"expo.out"},.12).fromTo(".hero-subtitle",{opacity:0,y:20},{opacity:1,y:0,duration:.75},.3).fromTo(".hero-actions .btn",{opacity:0,y:18},{opacity:1,y:0,duration:.65,stagger:.1},.44).fromTo(".hero-bottom-inner",{opacity:0,y:14},{opacity:1,y:0,duration:.65},.56)}if(t)if(e.matches||a)t.remove(),c();else{try{sessionStorage.setItem("as_intro_seen","1")}catch{}let f=!1;const g=()=>{f||(f=!0,t.classList.add("is-done"),setTimeout(()=>t.remove(),450),c())};t.addEventListener("click",()=>{me.killTweensOf(t.querySelectorAll("*")),me.to(t,{opacity:0,duration:.35,onComplete:g})}),me.timeline({onComplete:g}).fromTo("#preloaderRing",{strokeDashoffset:340,opacity:.35},{strokeDashoffset:0,opacity:1,duration:.78,ease:"power2.inOut"},0).fromTo("#preloaderBrand",{opacity:0,y:10,letterSpacing:"0.46em"},{opacity:1,y:0,letterSpacing:"0.28em",duration:.62,ease:"power3.out"},.18).fromTo("#preloaderPulse",{scale:.85,opacity:.75},{scale:2.15,opacity:0,duration:.72,ease:"expo.out"},.62).to(".preloader-center",{opacity:0,y:-16,scale:1.04,duration:.38,ease:"power2.in"},.95).to(t,{clipPath:"inset(0% 0% 100% 0%)",duration:.58,ease:"expo.inOut"},1.02)}else c();if(e.matches)return document.querySelectorAll(".reveal, .reveal-line").forEach(f=>f.classList.add("is-visible")),{pauseScroll(){},resumeScroll(){},refresh(){}};document.documentElement.classList.add("has-gsap");const u=document.getElementById("hero");u&&(ve.create({trigger:u,start:"top top",end:"bottom top",scrub:!0,onUpdate(f){n==null||n.setScrollProgress(f.progress)}}),me.to(".hero-copy",{y:-52,opacity:.25,ease:"none",scrollTrigger:{trigger:u,start:"top top",end:"bottom top",scrub:!0}})),me.utils.toArray(".section-heading, .founder-name").forEach(f=>{me.fromTo(f,{opacity:0,y:28,clipPath:"inset(0 0 100% 0)"},{opacity:1,y:0,clipPath:"inset(0 0 0% 0)",duration:.9,ease:"expo.out",clearProps:"clipPath,transform",scrollTrigger:{trigger:f,start:"top 88%",once:!0}})}),me.utils.toArray(".reveal-line, .founder-divider").forEach(f=>{me.fromTo(f,{scaleX:0,transformOrigin:"left center",width:"100%"},{scaleX:1,duration:1.05,ease:"expo.out",scrollTrigger:{trigger:f,start:"top 88%",once:!0}})}),me.utils.toArray(".section-eyebrow, .section-lead, .seal-stamp, .badge-outline, .disclaimer-note").forEach(f=>{me.fromTo(f,{opacity:0,y:18},{opacity:1,y:0,duration:.72,ease:"power3.out",clearProps:"transform",scrollTrigger:{trigger:f,start:"top 90%",once:!0}})});const d=me.utils.toArray(".method-card");return d.length&&me.fromTo(d,{opacity:0,y:36},{opacity:1,y:0,duration:.82,stagger:.12,ease:"power3.out",clearProps:"transform",scrollTrigger:{trigger:".method-grid",start:"top 84%",once:!0}}),me.utils.toArray(".tool-row").forEach(f=>{const g=f.firstElementChild,m=f.querySelector(".schematic-box");g&&me.fromTo(g,{opacity:0,x:-24},{opacity:1,x:0,duration:.85,ease:"power3.out",clearProps:"transform",scrollTrigger:{trigger:f,start:"top 82%",once:!0}}),m&&me.fromTo(m,{opacity:0,y:34,scale:.96},{opacity:1,y:0,scale:1,duration:.92,ease:"expo.out",clearProps:"transform",scrollTrigger:{trigger:f,start:"top 82%",once:!0}})}),me.fromTo(".cred-item",{opacity:0,x:-16},{opacity:1,x:0,duration:.65,stagger:.1,ease:"power3.out",clearProps:"transform",scrollTrigger:{trigger:".cred-list",start:"top 86%",once:!0}}),me.fromTo(".founder-bio > *",{opacity:0,y:22},{opacity:1,y:0,duration:.78,stagger:.1,ease:"power3.out",clearProps:"transform",scrollTrigger:{trigger:".founder-bio",start:"top 84%",once:!0}}),me.fromTo(".tier-card",{opacity:0,y:38},{opacity:1,y:0,duration:.85,stagger:.12,ease:"power3.out",clearProps:"transform",scrollTrigger:{trigger:".cards-3col",start:"top 84%",once:!0}}),me.fromTo(".qimen-tier-card",{opacity:0,y:32},{opacity:1,y:0,duration:.78,stagger:.1,ease:"power3.out",clearProps:"transform",scrollTrigger:{trigger:".qimen-grid",start:"top 86%",once:!0}}),me.fromTo(".qimen-package, .qimen-principle-card",{opacity:0,y:26},{opacity:1,y:0,duration:.78,stagger:.12,ease:"power3.out",clearProps:"transform",scrollTrigger:{trigger:".qimen-package",start:"top 88%",once:!0}}),me.fromTo(".case-card",{opacity:0,y:30},{opacity:1,y:0,duration:.75,stagger:.08,ease:"power3.out",clearProps:"transform",scrollTrigger:{trigger:"#casesGrid",start:"top 85%",once:!0}}),me.fromTo(".faq-item",{opacity:0,y:18},{opacity:1,y:0,duration:.62,stagger:.08,ease:"power3.out",clearProps:"transform",scrollTrigger:{trigger:".faq-list",start:"top 86%",once:!0}}),me.fromTo(".step-item",{opacity:0,y:20},{opacity:1,y:0,duration:.65,stagger:.09,ease:"power3.out",clearProps:"transform",scrollTrigger:{trigger:".steps-grid",start:"top 88%",once:!0}}),me.fromTo(".form-card",{opacity:0,y:28},{opacity:1,y:0,duration:.82,ease:"power3.out",clearProps:"transform",scrollTrigger:{trigger:".form-card",start:"top 88%",once:!0}}),{pauseScroll(){i==null||i.stop()},resumeScroll(){i==null||i.start()},refresh(){ve.refresh()}}}const Rs=[{idx:0,zh:"命宮",en:"LIFE",ja:"命宮",cx:37.5,cy:134.5},{idx:1,zh:"兄弟",en:"ALLY",ja:"兄弟",cx:37.5,cy:99.5},{idx:2,zh:"夫妻",en:"PARTNER",ja:"夫妻",cx:37.5,cy:64.5},{idx:3,zh:"子女",en:"HEIR",ja:"子女",cx:37.5,cy:29.5},{idx:4,zh:"財帛",en:"WEALTH",ja:"財帛",cx:72.5,cy:29.5},{idx:5,zh:"疾厄",en:"RISK",ja:"疾厄",cx:107.5,cy:29.5},{idx:6,zh:"遷移",en:"REACH",ja:"遷移",cx:142.5,cy:29.5},{idx:7,zh:"交友",en:"NETWORK",ja:"奴僕",cx:142.5,cy:64.5},{idx:8,zh:"官祿",en:"CAREER",ja:"官祿",cx:142.5,cy:99.5},{idx:9,zh:"田宅",en:"ESTATE",ja:"田宅",cx:142.5,cy:134.5},{idx:10,zh:"福德",en:"MIND",ja:"福德",cx:107.5,cy:134.5},{idx:11,zh:"父母",en:"LEGACY",ja:"父母",cx:72.5,cy:134.5}];function Zy({getLang:n=()=>"zh"}={}){const e=window.matchMedia("(prefers-reduced-motion: reduce)").matches,t=document.getElementById("ziweiSchematic"),r=document.getElementById("ziweiCenterTitle"),i=document.getElementById("ziweiCenterSub"),s=document.getElementById("ziweiTriadPath"),a=document.getElementById("ziweiOppPath"),c=t?Array.from(t.querySelectorAll(".ziwei-cell")):[];let u=0,d=!1;function f(z){if(!t)return;u=(z%12+12)%12;const U=Rs[u],L=Rs[(u+4)%12],q=Rs[(u+8)%12],Y=Rs[(u+6)%12],J=n();if(c.forEach(ge=>{const oe=Number(ge.getAttribute("data-palace"));ge.classList.toggle("is-main",oe===u),ge.classList.toggle("is-triad",oe===L.idx||oe===q.idx),ge.classList.toggle("is-opp",oe===Y.idx)}),s&&(s.setAttribute("d",`M${U.cx} ${U.cy} L${L.cx} ${L.cy} L${q.cx} ${q.cy} Z`),e||me.fromTo(s,{strokeDashoffset:320,opacity:.4},{strokeDashoffset:0,opacity:.95,duration:.65,ease:"power2.out"})),a&&(a.setAttribute("d",`M${U.cx} ${U.cy} L${Y.cx} ${Y.cy}`),e||me.fromTo(a,{strokeDashoffset:180,opacity:.3},{strokeDashoffset:0,opacity:.8,duration:.55,ease:"power2.out"})),r&&(r.textContent=U[J]||U.zh),i){const ge=J==="en"?`${L.en} · ${q.en}`:`${L[J]||L.zh}·${q[J]||q.zh}·${Y[J]||Y.zh}`;i.textContent=ge}}c.forEach(z=>{const U=Number(z.getAttribute("data-palace"));z.addEventListener("pointerenter",()=>{d=!0,f(U)}),z.addEventListener("click",()=>{d=!0,f(U)})}),t&&(t.addEventListener("pointerleave",()=>{d=!1}),f(0),e||setInterval(()=>{!d&&!document.hidden&&f(((u+4)%12===0,(u+1)%12))},3600));const g=document.getElementById("baziBox"),m=document.getElementById("baziWave"),E=g?Array.from(g.querySelectorAll(".schematic-pill")):[],R=document.getElementById("baziModeReadout"),N={expand:{heights:[54,62,58,46],lowers:[44,38,48,42],wave:"M26 124 Q68 88 109 108 T156 84",zh:"重裝進攻 · 木火通明",en:"EXPAND · HIGH VELOCITY",ja:"本格攻勢・木火通明"},pivot:{heights:[42,52,48,44],lowers:[48,46,52,46],wave:"M26 116 Q68 102 109 114 T156 104",zh:"輕裝試錯 · 土金調和",en:"CALIBRATE · BALANCED FLOW",ja:"軽量検証・土金調和"},preserve:{heights:[32,38,44,52],lowers:[56,54,58,52],wave:"M26 108 Q68 130 109 124 T156 132",zh:"現金為王 · 金水蓄勢",en:"PRESERVE · CAPITAL SHIELD",ja:"キャッシュ防衛・金水蓄勢"}};let k="expand";function K(z){const U=N[z]||N.expand;k=z;const L=n();E.forEach(q=>{const Y=q.getAttribute("data-bazi-mode")===z;q.classList.toggle("is-active",Y),q.setAttribute("aria-pressed",String(Y))}),R&&(R.textContent=U[L]||U.zh);for(let q=0;q<4;q++){const Y=document.getElementById(`baziTop${q+1}`),J=document.getElementById(`baziBot${q+1}`),ge=document.getElementById(`baziDot${q+1}`),oe=U.heights[q],Ae=78-oe,$e=U.lowers[q];if(Y&&(e?(Y.setAttribute("y",String(Ae)),Y.setAttribute("height",String(oe))):me.to(Y,{attr:{y:Ae,height:oe},duration:.72,ease:"expo.out"})),J&&(e?J.setAttribute("height",String($e)):me.to(J,{attr:{height:$e},duration:.72,ease:"expo.out"})),ge){const ze=Ae+oe*.48;e?ge.setAttribute("cy",String(ze)):me.to(ge,{attr:{cy:ze},duration:.72,ease:"expo.out"})}}m&&(m.setAttribute("d",U.wave),e||me.fromTo(m,{strokeDashoffset:220},{strokeDashoffset:0,duration:.85,ease:"power2.out"}))}E.forEach(z=>{z.addEventListener("click",()=>K(z.getAttribute("data-bazi-mode")))}),g&&K("expand");const F=document.getElementById("astroSchematic"),X=document.getElementById("astroTransitGroup"),O=document.getElementById("astroBeamLayer"),Me=document.getElementById("astroAspectReadout"),se=[28,148,268];let w=28,y=!1;function v(z,U,L,q){const Y=(q-90)*Math.PI/180;return{x:z+Math.cos(Y)*L,y:U+Math.sin(Y)*L}}function _(z){if(!F||!X||!O)return;w=(z%360+360)%360,X.setAttribute("transform",`rotate(${w.toFixed(1)} 90 82)`);const U=v(90,82,64,w),L=[];let q=null,Y=999;if(se.forEach(J=>{let ge=Math.abs(w-J)%360;ge>180&&(ge=360-ge),[{target:120,name:"120° TRINE",zh:"120° 三分相 · 順勢窗口",ja:"120° トライン・好機",cls:"aspect-trine"},{target:90,name:"90° SQUARE",zh:"90° 四分相 · 壓力測試",ja:"90° スクエア・圧力窓",cls:"aspect-square"},{target:180,name:"180° OPPOSITION",zh:"180° 對分相 · 決策拐點",ja:"180° オポジション・転機",cls:"aspect-opp"},{target:60,name:"60° SEXTILE",zh:"60° 六分相 · 協力契機",ja:"60° セクスタイル・協調",cls:"aspect-trine"}].forEach(Ae=>{const $e=Math.abs(ge-Ae.target);if($e<16){const ze=v(90,82,46,J),P=(1-$e/16).toFixed(2);L.push(`<line x1="${U.x.toFixed(1)}" y1="${U.y.toFixed(1)}" x2="${ze.x.toFixed(1)}" y2="${ze.y.toFixed(1)}" class="${Ae.cls}" style="opacity:${P}" />`),$e<Y&&(Y=$e,q=Ae)}})}),O.innerHTML=L.join(""),Me){const J=n();q?Me.textContent=J==="en"?q.name:J==="ja"?q.ja:q.zh:Me.textContent=J==="en"?`TRANSIT ${Math.round(w)}°`:J==="ja"?`トランジット ${Math.round(w)}°`:`行運推演 ${Math.round(w)}°`}}if(F){const z=U=>{const L=F.getBoundingClientRect(),q=L.left+L.width*.5,Y=L.top+L.height*.5,ge=Math.atan2(U.clientY-Y,U.clientX-q)*180/Math.PI+90;_(ge)};if(F.addEventListener("pointerenter",()=>{y=!0}),F.addEventListener("pointermove",U=>{y=!0,z(U)}),F.addEventListener("pointerleave",()=>{y=!1}),F.addEventListener("click",z),_(28),!e){let U=performance.now();const L=q=>{const Y=Math.min(.05,(q-U)/1e3);U=q,!y&&!document.hidden&&_(w+Y*11),requestAnimationFrame(L)};requestAnimationFrame(L)}}const A=document.getElementById("qimenBox"),I=document.getElementById("qimenSchematic"),T=document.getElementById("qimenReadout"),be=document.getElementById("qimenVectorPath"),Ye=document.getElementById("qimenPulseDot"),Xe=A?Array.from(A.querySelectorAll(".schematic-pill[data-qimen-layer]")):[],ue=I?Array.from(I.querySelectorAll(".qimen-cell")):[],ke=[{idx:0,cx:46,cy:36,zh:"巽四",en:"SE 4",ja:"巽四",gateZh:"杜門",gateEn:"DELUSION",gateJa:"杜門",starZh:"天輔",starEn:"ASSIST",deityZh:"六合",deityEn:"HARMONY",stemZh:"丙奇"},{idx:1,cx:90,cy:36,zh:"離九",en:"S 9",ja:"離九",gateZh:"景門",gateEn:"SCENERY",gateJa:"景門",starZh:"天英",starEn:"HERO",deityZh:"九天",deityEn:"9-HEAVEN",stemZh:"丁奇"},{idx:2,cx:134,cy:36,zh:"坤二",en:"SW 2",ja:"坤二",gateZh:"死門",gateEn:"STILL",gateJa:"死門",starZh:"天芮",starEn:"GRAIN",deityZh:"九地",deityEn:"9-EARTH",stemZh:"己儀"},{idx:3,cx:46,cy:80,zh:"震三",en:"E 3",ja:"震三",gateZh:"傷門",gateEn:"DRIVE",gateJa:"傷門",starZh:"天沖",starEn:"IMPULSE",deityZh:"太陰",deityEn:"MOON",stemZh:"戊儀"},{idx:4,cx:90,cy:80,zh:"中五",en:"CORE 5",ja:"中五",gateZh:"太極",gateEn:"AXIS",gateJa:"太極",starZh:"天禽",starEn:"PIVOT",deityZh:"中樞",deityEn:"CENTER",stemZh:"壬儀"},{idx:5,cx:134,cy:80,zh:"兌七",en:"W 7",ja:"兌七",gateZh:"驚門",gateEn:"VOICE",gateJa:"驚門",starZh:"天柱",starEn:"PILLAR",deityZh:"白虎",deityEn:"TIGER",stemZh:"庚儀"},{idx:6,cx:46,cy:124,zh:"艮八",en:"NE 8",ja:"艮八",gateZh:"生門",gateEn:"LIFE",gateJa:"生門",starZh:"天任",starEn:"WEALTH",deityZh:"值符",deityEn:"CHIEF",stemZh:"丙奇"},{idx:7,cx:90,cy:124,zh:"坎一",en:"N 1",ja:"坎一",gateZh:"休門",gateEn:"REST",gateJa:"休門",starZh:"天蓬",starEn:"CANOPY",deityZh:"六合",deityEn:"ALLY",stemZh:"乙奇"},{idx:8,cx:134,cy:124,zh:"乾六",en:"NW 6",ja:"乾六",gateZh:"開門",gateEn:"OPEN",gateJa:"開門",starZh:"天心",starEn:"HEART",deityZh:"值符",deityEn:"CHIEF",stemZh:"乙奇"}],Le={year:{focal:8,support:6},month:{focal:6,support:7},day:{focal:7,support:8},hour:{focal:1,support:6}};let b="year",nt=8;function qe(z,U){if(!I)return;nt=z;const L=ke[z]||ke[8],q=n();ue.forEach(Y=>{const J=Number(Y.getAttribute("data-qimen"));Y.classList.toggle("is-auspicious",J===z&&J!==4),Y.classList.toggle("is-support",J===U&&J!==z&&J!==4)}),be&&(be.setAttribute("d",`M90 80 L${L.cx} ${L.cy}`),e||me.fromTo(be,{strokeDashoffset:120,opacity:.3},{strokeDashoffset:0,opacity:1,duration:.55,ease:"power2.out"})),Ye&&(e?(Ye.setAttribute("cx",String(L.cx)),Ye.setAttribute("cy",String(L.cy))):me.to(Ye,{attr:{cx:L.cx,cy:L.cy},duration:.52,ease:"expo.out"})),T&&(T.textContent=q==="en"?`${L.gateEn} · ${L.starEn} · ${L.deityEn}`:`${L.gateZh} · ${L.starZh} · ${L.deityZh} · ${L.stemZh}`)}function Se(z){const U=Le[z]||Le.year;b=z,Xe.forEach(L=>{const q=L.getAttribute("data-qimen-layer")===z;L.classList.toggle("is-active",q),L.setAttribute("aria-pressed",String(q))}),qe(U.focal,U.support)}Xe.forEach(z=>{z.addEventListener("click",()=>Se(z.getAttribute("data-qimen-layer")))}),ue.forEach(z=>{const U=Number(z.getAttribute("data-qimen")),L=()=>{var Y;if(U===4)return;const q=((Y=Le[b])==null?void 0:Y.support)??6;qe(U,q===U?8:q)};z.addEventListener("pointerenter",L),z.addEventListener("click",L)}),A&&Se("year");const rt={zh:["年柱","月柱","日主","時柱"],en:["YEAR","MONTH","DAY","HOUR"],ja:["年柱","月柱","日柱","時柱"]};function lt(){const z=n();c.forEach(L=>{const q=Number(L.getAttribute("data-palace")),Y=Rs[q],J=L.querySelector("text");Y&&J&&(J.textContent=Y[z]||Y.zh)});const U=rt[z]||rt.zh;document.querySelectorAll(".pillar-label[data-pillar]").forEach(L=>{const q=Number(L.getAttribute("data-pillar"));U[q]&&(L.textContent=U[q])}),ue.forEach(L=>{const q=Number(L.getAttribute("data-qimen")),Y=ke[q];if(!Y)return;const J=L.querySelector(".qimen-palace-name"),ge=L.querySelector(".qimen-palace-gate");J&&(J.textContent=Y[z]||Y.zh),ge&&(ge.textContent=z==="en"?Y.gateEn:z==="ja"?Y.gateJa:Y.gateZh)})}return{refreshLabels(){var z;lt(),f(u),K(k),_(w),qe(nt,((z=Le[b])==null?void 0:z.support)??6)}}}function e_(){const n=window.matchMedia("(prefers-reduced-motion: reduce)").matches;if(window.matchMedia("(hover: hover) and (pointer: fine)").matches&&!n){const t=document.getElementById("brassReticle");if(t){const r=me.quickTo(t,"x",{duration:.22,ease:"power3.out"}),i=me.quickTo(t,"y",{duration:.22,ease:"power3.out"});window.addEventListener("pointermove",a=>{t.classList.add("is-active"),r(a.clientX),i(a.clientY)},{passive:!0}),document.addEventListener("pointerleave",()=>{t.classList.remove("is-active")});const s="a, button, select, input, textarea, .ziwei-cell, .qimen-cell, .schematic-box, .tier-card, .qimen-tier-card, .case-card";document.addEventListener("pointerover",a=>{const c=a.target.closest(s);t.classList.toggle("is-hover",!!c),t.classList.toggle("is-schematic",!!a.target.closest(".schematic-box"))})}document.querySelectorAll(".btn-primary, .btn-outline, .tier-cta--featured, .nav-cta").forEach(r=>{r.addEventListener("pointermove",i=>{const s=r.getBoundingClientRect(),a=(i.clientX-s.left-s.width/2)*.16,c=(i.clientY-s.top-s.height/2)*.2;me.to(r,{x:a,y:c,duration:.32,ease:"power2.out"})}),r.addEventListener("pointerleave",()=>{me.to(r,{x:0,y:0,duration:.55,ease:"elastic.out(1, 0.55)"})})})}}function t_(n,e){const t=window.matchMedia("(prefers-reduced-motion: reduce)").matches,r=new Map;t||n.forEach(a=>{a.classList.contains("is-hidden")||r.set(a,a.getBoundingClientRect())});let i=0;const s=[];return n.forEach(a=>{const c=a.classList.contains("is-hidden"),u=e==="all"||a.getAttribute("data-category")===e;a.classList.toggle("is-hidden",!u),u&&(i++,a.classList.add("is-visible"),c&&s.push(a))}),t||(n.forEach(a=>{if(a.classList.contains("is-hidden"))return;const c=r.get(a);if(c){const u=a.getBoundingClientRect(),d=c.left-u.left,f=c.top-u.top;(Math.abs(d)>1||Math.abs(f)>1)&&me.fromTo(a,{x:d,y:f},{x:0,y:0,duration:.55,ease:"expo.out",clearProps:"transform"})}}),s.length&&me.fromTo(s,{opacity:0,y:20,scale:.97},{opacity:1,y:0,scale:1,duration:.52,stagger:.06,ease:"power3.out",clearProps:"transform,opacity"})),i}/**
 * @license
 * Copyright 2025 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const n_=()=>{};var ed={};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const _p=function(n){const e=[];let t=0;for(let r=0;r<n.length;r++){let i=n.charCodeAt(r);i<128?e[t++]=i:i<2048?(e[t++]=i>>6|192,e[t++]=i&63|128):(i&64512)===55296&&r+1<n.length&&(n.charCodeAt(r+1)&64512)===56320?(i=65536+((i&1023)<<10)+(n.charCodeAt(++r)&1023),e[t++]=i>>18|240,e[t++]=i>>12&63|128,e[t++]=i>>6&63|128,e[t++]=i&63|128):(e[t++]=i>>12|224,e[t++]=i>>6&63|128,e[t++]=i&63|128)}return e},r_=function(n){const e=[];let t=0,r=0;for(;t<n.length;){const i=n[t++];if(i<128)e[r++]=String.fromCharCode(i);else if(i>191&&i<224){const s=n[t++];e[r++]=String.fromCharCode((i&31)<<6|s&63)}else if(i>239&&i<365){const s=n[t++],a=n[t++],c=n[t++],u=((i&7)<<18|(s&63)<<12|(a&63)<<6|c&63)-65536;e[r++]=String.fromCharCode(55296+(u>>10)),e[r++]=String.fromCharCode(56320+(u&1023))}else{const s=n[t++],a=n[t++];e[r++]=String.fromCharCode((i&15)<<12|(s&63)<<6|a&63)}}return e.join("")},vp={byteToCharMap_:null,charToByteMap_:null,byteToCharMapWebSafe_:null,charToByteMapWebSafe_:null,ENCODED_VALS_BASE:"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",get ENCODED_VALS(){return this.ENCODED_VALS_BASE+"+/="},get ENCODED_VALS_WEBSAFE(){return this.ENCODED_VALS_BASE+"-_."},HAS_NATIVE_SUPPORT:typeof atob=="function",encodeByteArray(n,e){if(!Array.isArray(n))throw Error("encodeByteArray takes an array as a parameter");this.init_();const t=e?this.byteToCharMapWebSafe_:this.byteToCharMap_,r=[];for(let i=0;i<n.length;i+=3){const s=n[i],a=i+1<n.length,c=a?n[i+1]:0,u=i+2<n.length,d=u?n[i+2]:0,f=s>>2,g=(s&3)<<4|c>>4;let m=(c&15)<<2|d>>6,E=d&63;u||(E=64,a||(m=64)),r.push(t[f],t[g],t[m],t[E])}return r.join("")},encodeString(n,e){return this.HAS_NATIVE_SUPPORT&&!e?btoa(n):this.encodeByteArray(_p(n),e)},decodeString(n,e){return this.HAS_NATIVE_SUPPORT&&!e?atob(n):r_(this.decodeStringToByteArray(n,e))},decodeStringToByteArray(n,e){this.init_();const t=e?this.charToByteMapWebSafe_:this.charToByteMap_,r=[];for(let i=0;i<n.length;){const s=t[n.charAt(i++)],c=i<n.length?t[n.charAt(i)]:0;++i;const d=i<n.length?t[n.charAt(i)]:64;++i;const g=i<n.length?t[n.charAt(i)]:64;if(++i,s==null||c==null||d==null||g==null)throw new i_;const m=s<<2|c>>4;if(r.push(m),d!==64){const E=c<<4&240|d>>2;if(r.push(E),g!==64){const R=d<<6&192|g;r.push(R)}}}return r},init_(){if(!this.byteToCharMap_){this.byteToCharMap_={},this.charToByteMap_={},this.byteToCharMapWebSafe_={},this.charToByteMapWebSafe_={};for(let n=0;n<this.ENCODED_VALS.length;n++)this.byteToCharMap_[n]=this.ENCODED_VALS.charAt(n),this.charToByteMap_[this.byteToCharMap_[n]]=n,this.byteToCharMapWebSafe_[n]=this.ENCODED_VALS_WEBSAFE.charAt(n),this.charToByteMapWebSafe_[this.byteToCharMapWebSafe_[n]]=n,n>=this.ENCODED_VALS_BASE.length&&(this.charToByteMap_[this.ENCODED_VALS_WEBSAFE.charAt(n)]=n,this.charToByteMapWebSafe_[this.ENCODED_VALS.charAt(n)]=n)}}};class i_ extends Error{constructor(){super(...arguments),this.name="DecodeBase64StringError"}}const s_=function(n){const e=_p(n);return vp.encodeByteArray(e,!0)},Va=function(n){return s_(n).replace(/\./g,"")},Ep=function(n){try{return vp.decodeString(n,!0)}catch(e){console.error("base64Decode failed: ",e)}return null};/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function o_(){if(typeof self<"u")return self;if(typeof window<"u")return window;if(typeof global<"u")return global;throw new Error("Unable to locate global object.")}/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const a_=()=>o_().__FIREBASE_DEFAULTS__,c_=()=>{if(typeof process>"u"||typeof ed>"u")return;const n=ed.__FIREBASE_DEFAULTS__;if(n)return JSON.parse(n)},l_=()=>{if(typeof document>"u")return;let n;try{n=document.cookie.match(/__FIREBASE_DEFAULTS__=([^;]+)/)}catch{return}const e=n&&Ep(n[1]);return e&&JSON.parse(e)},lc=()=>{try{return n_()||a_()||c_()||l_()}catch(n){console.info(`Unable to get __FIREBASE_DEFAULTS__ due to: ${n}`);return}},Tp=n=>{var e,t;return(t=(e=lc())===null||e===void 0?void 0:e.emulatorHosts)===null||t===void 0?void 0:t[n]},u_=n=>{const e=Tp(n);if(!e)return;const t=e.lastIndexOf(":");if(t<=0||t+1===e.length)throw new Error(`Invalid host ${e} with no separate hostname and port!`);const r=parseInt(e.substring(t+1),10);return e[0]==="["?[e.substring(1,t-1),r]:[e.substring(0,t),r]},wp=()=>{var n;return(n=lc())===null||n===void 0?void 0:n.config},Ip=n=>{var e;return(e=lc())===null||e===void 0?void 0:e[`_${n}`]};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class h_{constructor(){this.reject=()=>{},this.resolve=()=>{},this.promise=new Promise((e,t)=>{this.resolve=e,this.reject=t})}wrapCallback(e){return(t,r)=>{t?this.reject(t):this.resolve(r),typeof e=="function"&&(this.promise.catch(()=>{}),e.length===1?e(t):e(t,r))}}}/**
 * @license
 * Copyright 2025 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function ls(n){try{return(n.startsWith("http://")||n.startsWith("https://")?new URL(n).hostname:n).endsWith(".cloudworkstations.dev")}catch{return!1}}async function Ap(n){return(await fetch(n,{credentials:"include"})).ok}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function d_(n,e){if(n.uid)throw new Error('The "uid" field is no longer supported by mockUserToken. Please use "sub" instead for Firebase Auth User ID.');const t={alg:"none",type:"JWT"},r=e||"demo-project",i=n.iat||0,s=n.sub||n.user_id;if(!s)throw new Error("mockUserToken must contain 'sub' or 'user_id' field!");const a=Object.assign({iss:`https://securetoken.google.com/${r}`,aud:r,iat:i,exp:i+3600,auth_time:i,sub:s,user_id:s,firebase:{sign_in_provider:"custom",identities:{}}},n);return[Va(JSON.stringify(t)),Va(JSON.stringify(a)),""].join(".")}const Gs={};function f_(){const n={prod:[],emulator:[]};for(const e of Object.keys(Gs))Gs[e]?n.emulator.push(e):n.prod.push(e);return n}function p_(n){let e=document.getElementById(n),t=!1;return e||(e=document.createElement("div"),e.setAttribute("id",n),t=!0),{created:t,element:e}}let td=!1;function bp(n,e){if(typeof window>"u"||typeof document>"u"||!ls(window.location.host)||Gs[n]===e||Gs[n]||td)return;Gs[n]=e;function t(m){return`__firebase__banner__${m}`}const r="__firebase__banner",s=f_().prod.length>0;function a(){const m=document.getElementById(r);m&&m.remove()}function c(m){m.style.display="flex",m.style.background="#7faaf0",m.style.position="fixed",m.style.bottom="5px",m.style.left="5px",m.style.padding=".5em",m.style.borderRadius="5px",m.style.alignItems="center"}function u(m,E){m.setAttribute("width","24"),m.setAttribute("id",E),m.setAttribute("height","24"),m.setAttribute("viewBox","0 0 24 24"),m.setAttribute("fill","none"),m.style.marginLeft="-6px"}function d(){const m=document.createElement("span");return m.style.cursor="pointer",m.style.marginLeft="16px",m.style.fontSize="24px",m.innerHTML=" &times;",m.onclick=()=>{td=!0,a()},m}function f(m,E){m.setAttribute("id",E),m.innerText="Learn more",m.href="https://firebase.google.com/docs/studio/preview-apps#preview-backend",m.setAttribute("target","__blank"),m.style.paddingLeft="5px",m.style.textDecoration="underline"}function g(){const m=p_(r),E=t("text"),R=document.getElementById(E)||document.createElement("span"),N=t("learnmore"),k=document.getElementById(N)||document.createElement("a"),K=t("preprendIcon"),F=document.getElementById(K)||document.createElementNS("http://www.w3.org/2000/svg","svg");if(m.created){const X=m.element;c(X),f(k,N);const O=d();u(F,K),X.append(F,R,k,O),document.body.appendChild(X)}s?(R.innerText="Preview backend disconnected.",F.innerHTML=`<g clip-path="url(#clip0_6013_33858)">
<path d="M4.8 17.6L12 5.6L19.2 17.6H4.8ZM6.91667 16.4H17.0833L12 7.93333L6.91667 16.4ZM12 15.6C12.1667 15.6 12.3056 15.5444 12.4167 15.4333C12.5389 15.3111 12.6 15.1667 12.6 15C12.6 14.8333 12.5389 14.6944 12.4167 14.5833C12.3056 14.4611 12.1667 14.4 12 14.4C11.8333 14.4 11.6889 14.4611 11.5667 14.5833C11.4556 14.6944 11.4 14.8333 11.4 15C11.4 15.1667 11.4556 15.3111 11.5667 15.4333C11.6889 15.5444 11.8333 15.6 12 15.6ZM11.4 13.6H12.6V10.4H11.4V13.6Z" fill="#212121"/>
</g>
<defs>
<clipPath id="clip0_6013_33858">
<rect width="24" height="24" fill="white"/>
</clipPath>
</defs>`):(F.innerHTML=`<g clip-path="url(#clip0_6083_34804)">
<path d="M11.4 15.2H12.6V11.2H11.4V15.2ZM12 10C12.1667 10 12.3056 9.94444 12.4167 9.83333C12.5389 9.71111 12.6 9.56667 12.6 9.4C12.6 9.23333 12.5389 9.09444 12.4167 8.98333C12.3056 8.86111 12.1667 8.8 12 8.8C11.8333 8.8 11.6889 8.86111 11.5667 8.98333C11.4556 9.09444 11.4 9.23333 11.4 9.4C11.4 9.56667 11.4556 9.71111 11.5667 9.83333C11.6889 9.94444 11.8333 10 12 10ZM12 18.4C11.1222 18.4 10.2944 18.2333 9.51667 17.9C8.73889 17.5667 8.05556 17.1111 7.46667 16.5333C6.88889 15.9444 6.43333 15.2611 6.1 14.4833C5.76667 13.7056 5.6 12.8778 5.6 12C5.6 11.1111 5.76667 10.2833 6.1 9.51667C6.43333 8.73889 6.88889 8.06111 7.46667 7.48333C8.05556 6.89444 8.73889 6.43333 9.51667 6.1C10.2944 5.76667 11.1222 5.6 12 5.6C12.8889 5.6 13.7167 5.76667 14.4833 6.1C15.2611 6.43333 15.9389 6.89444 16.5167 7.48333C17.1056 8.06111 17.5667 8.73889 17.9 9.51667C18.2333 10.2833 18.4 11.1111 18.4 12C18.4 12.8778 18.2333 13.7056 17.9 14.4833C17.5667 15.2611 17.1056 15.9444 16.5167 16.5333C15.9389 17.1111 15.2611 17.5667 14.4833 17.9C13.7167 18.2333 12.8889 18.4 12 18.4ZM12 17.2C13.4444 17.2 14.6722 16.6944 15.6833 15.6833C16.6944 14.6722 17.2 13.4444 17.2 12C17.2 10.5556 16.6944 9.32778 15.6833 8.31667C14.6722 7.30555 13.4444 6.8 12 6.8C10.5556 6.8 9.32778 7.30555 8.31667 8.31667C7.30556 9.32778 6.8 10.5556 6.8 12C6.8 13.4444 7.30556 14.6722 8.31667 15.6833C9.32778 16.6944 10.5556 17.2 12 17.2Z" fill="#212121"/>
</g>
<defs>
<clipPath id="clip0_6083_34804">
<rect width="24" height="24" fill="white"/>
</clipPath>
</defs>`,R.innerText="Preview backend running in this workspace."),R.setAttribute("id",E)}document.readyState==="loading"?window.addEventListener("DOMContentLoaded",g):g()}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function rn(){return typeof navigator<"u"&&typeof navigator.userAgent=="string"?navigator.userAgent:""}function m_(){return typeof window<"u"&&!!(window.cordova||window.phonegap||window.PhoneGap)&&/ios|iphone|ipod|ipad|android|blackberry|iemobile/i.test(rn())}function g_(){var n;const e=(n=lc())===null||n===void 0?void 0:n.forceEnvironment;if(e==="node")return!0;if(e==="browser")return!1;try{return Object.prototype.toString.call(global.process)==="[object process]"}catch{return!1}}function y_(){return typeof navigator<"u"&&navigator.userAgent==="Cloudflare-Workers"}function __(){const n=typeof chrome=="object"?chrome.runtime:typeof browser=="object"?browser.runtime:void 0;return typeof n=="object"&&n.id!==void 0}function v_(){return typeof navigator=="object"&&navigator.product==="ReactNative"}function E_(){const n=rn();return n.indexOf("MSIE ")>=0||n.indexOf("Trident/")>=0}function T_(){return!g_()&&!!navigator.userAgent&&navigator.userAgent.includes("Safari")&&!navigator.userAgent.includes("Chrome")}function w_(){try{return typeof indexedDB=="object"}catch{return!1}}function I_(){return new Promise((n,e)=>{try{let t=!0;const r="validate-browser-context-for-indexeddb-analytics-module",i=self.indexedDB.open(r);i.onsuccess=()=>{i.result.close(),t||self.indexedDB.deleteDatabase(r),n(!0)},i.onupgradeneeded=()=>{t=!1},i.onerror=()=>{var s;e(((s=i.error)===null||s===void 0?void 0:s.message)||"")}}catch(t){e(t)}})}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const A_="FirebaseError";class wr extends Error{constructor(e,t,r){super(t),this.code=e,this.customData=r,this.name=A_,Object.setPrototypeOf(this,wr.prototype),Error.captureStackTrace&&Error.captureStackTrace(this,po.prototype.create)}}class po{constructor(e,t,r){this.service=e,this.serviceName=t,this.errors=r}create(e,...t){const r=t[0]||{},i=`${this.service}/${e}`,s=this.errors[e],a=s?b_(s,r):"Error",c=`${this.serviceName}: ${a} (${i}).`;return new wr(i,c,r)}}function b_(n,e){return n.replace(S_,(t,r)=>{const i=e[r];return i!=null?String(i):`<${r}?>`})}const S_=/\{\$([^}]+)}/g;function R_(n){for(const e in n)if(Object.prototype.hasOwnProperty.call(n,e))return!1;return!0}function vi(n,e){if(n===e)return!0;const t=Object.keys(n),r=Object.keys(e);for(const i of t){if(!r.includes(i))return!1;const s=n[i],a=e[i];if(nd(s)&&nd(a)){if(!vi(s,a))return!1}else if(s!==a)return!1}for(const i of r)if(!t.includes(i))return!1;return!0}function nd(n){return n!==null&&typeof n=="object"}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function mo(n){const e=[];for(const[t,r]of Object.entries(n))Array.isArray(r)?r.forEach(i=>{e.push(encodeURIComponent(t)+"="+encodeURIComponent(i))}):e.push(encodeURIComponent(t)+"="+encodeURIComponent(r));return e.length?"&"+e.join("&"):""}function P_(n,e){const t=new C_(n,e);return t.subscribe.bind(t)}class C_{constructor(e,t){this.observers=[],this.unsubscribes=[],this.observerCount=0,this.task=Promise.resolve(),this.finalized=!1,this.onNoObservers=t,this.task.then(()=>{e(this)}).catch(r=>{this.error(r)})}next(e){this.forEachObserver(t=>{t.next(e)})}error(e){this.forEachObserver(t=>{t.error(e)}),this.close(e)}complete(){this.forEachObserver(e=>{e.complete()}),this.close()}subscribe(e,t,r){let i;if(e===void 0&&t===void 0&&r===void 0)throw new Error("Missing Observer.");k_(e,["next","error","complete"])?i=e:i={next:e,error:t,complete:r},i.next===void 0&&(i.next=Kc),i.error===void 0&&(i.error=Kc),i.complete===void 0&&(i.complete=Kc);const s=this.unsubscribeOne.bind(this,this.observers.length);return this.finalized&&this.task.then(()=>{try{this.finalError?i.error(this.finalError):i.complete()}catch{}}),this.observers.push(i),s}unsubscribeOne(e){this.observers===void 0||this.observers[e]===void 0||(delete this.observers[e],this.observerCount-=1,this.observerCount===0&&this.onNoObservers!==void 0&&this.onNoObservers(this))}forEachObserver(e){if(!this.finalized)for(let t=0;t<this.observers.length;t++)this.sendOne(t,e)}sendOne(e,t){this.task.then(()=>{if(this.observers!==void 0&&this.observers[e]!==void 0)try{t(this.observers[e])}catch(r){typeof console<"u"&&console.error&&console.error(r)}})}close(e){this.finalized||(this.finalized=!0,e!==void 0&&(this.finalError=e),this.task.then(()=>{this.observers=void 0,this.onNoObservers=void 0}))}}function k_(n,e){if(typeof n!="object"||n===null)return!1;for(const t of e)if(t in n&&typeof n[t]=="function")return!0;return!1}function Kc(){}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Ot(n){return n&&n._delegate?n._delegate:n}class Ei{constructor(e,t,r){this.name=e,this.instanceFactory=t,this.type=r,this.multipleInstances=!1,this.serviceProps={},this.instantiationMode="LAZY",this.onInstanceCreated=null}setInstantiationMode(e){return this.instantiationMode=e,this}setMultipleInstances(e){return this.multipleInstances=e,this}setServiceProps(e){return this.serviceProps=e,this}setInstanceCreatedCallback(e){return this.onInstanceCreated=e,this}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const ii="[DEFAULT]";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class D_{constructor(e,t){this.name=e,this.container=t,this.component=null,this.instances=new Map,this.instancesDeferred=new Map,this.instancesOptions=new Map,this.onInitCallbacks=new Map}get(e){const t=this.normalizeInstanceIdentifier(e);if(!this.instancesDeferred.has(t)){const r=new h_;if(this.instancesDeferred.set(t,r),this.isInitialized(t)||this.shouldAutoInitialize())try{const i=this.getOrInitializeService({instanceIdentifier:t});i&&r.resolve(i)}catch{}}return this.instancesDeferred.get(t).promise}getImmediate(e){var t;const r=this.normalizeInstanceIdentifier(e==null?void 0:e.identifier),i=(t=e==null?void 0:e.optional)!==null&&t!==void 0?t:!1;if(this.isInitialized(r)||this.shouldAutoInitialize())try{return this.getOrInitializeService({instanceIdentifier:r})}catch(s){if(i)return null;throw s}else{if(i)return null;throw Error(`Service ${this.name} is not available`)}}getComponent(){return this.component}setComponent(e){if(e.name!==this.name)throw Error(`Mismatching Component ${e.name} for Provider ${this.name}.`);if(this.component)throw Error(`Component for ${this.name} has already been provided`);if(this.component=e,!!this.shouldAutoInitialize()){if(N_(e))try{this.getOrInitializeService({instanceIdentifier:ii})}catch{}for(const[t,r]of this.instancesDeferred.entries()){const i=this.normalizeInstanceIdentifier(t);try{const s=this.getOrInitializeService({instanceIdentifier:i});r.resolve(s)}catch{}}}}clearInstance(e=ii){this.instancesDeferred.delete(e),this.instancesOptions.delete(e),this.instances.delete(e)}async delete(){const e=Array.from(this.instances.values());await Promise.all([...e.filter(t=>"INTERNAL"in t).map(t=>t.INTERNAL.delete()),...e.filter(t=>"_delete"in t).map(t=>t._delete())])}isComponentSet(){return this.component!=null}isInitialized(e=ii){return this.instances.has(e)}getOptions(e=ii){return this.instancesOptions.get(e)||{}}initialize(e={}){const{options:t={}}=e,r=this.normalizeInstanceIdentifier(e.instanceIdentifier);if(this.isInitialized(r))throw Error(`${this.name}(${r}) has already been initialized`);if(!this.isComponentSet())throw Error(`Component ${this.name} has not been registered yet`);const i=this.getOrInitializeService({instanceIdentifier:r,options:t});for(const[s,a]of this.instancesDeferred.entries()){const c=this.normalizeInstanceIdentifier(s);r===c&&a.resolve(i)}return i}onInit(e,t){var r;const i=this.normalizeInstanceIdentifier(t),s=(r=this.onInitCallbacks.get(i))!==null&&r!==void 0?r:new Set;s.add(e),this.onInitCallbacks.set(i,s);const a=this.instances.get(i);return a&&e(a,i),()=>{s.delete(e)}}invokeOnInitCallbacks(e,t){const r=this.onInitCallbacks.get(t);if(r)for(const i of r)try{i(e,t)}catch{}}getOrInitializeService({instanceIdentifier:e,options:t={}}){let r=this.instances.get(e);if(!r&&this.component&&(r=this.component.instanceFactory(this.container,{instanceIdentifier:x_(e),options:t}),this.instances.set(e,r),this.instancesOptions.set(e,t),this.invokeOnInitCallbacks(r,e),this.component.onInstanceCreated))try{this.component.onInstanceCreated(this.container,e,r)}catch{}return r||null}normalizeInstanceIdentifier(e=ii){return this.component?this.component.multipleInstances?e:ii:e}shouldAutoInitialize(){return!!this.component&&this.component.instantiationMode!=="EXPLICIT"}}function x_(n){return n===ii?void 0:n}function N_(n){return n.instantiationMode==="EAGER"}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class M_{constructor(e){this.name=e,this.providers=new Map}addComponent(e){const t=this.getProvider(e.name);if(t.isComponentSet())throw new Error(`Component ${e.name} has already been registered with ${this.name}`);t.setComponent(e)}addOrOverwriteComponent(e){this.getProvider(e.name).isComponentSet()&&this.providers.delete(e.name),this.addComponent(e)}getProvider(e){if(this.providers.has(e))return this.providers.get(e);const t=new D_(e,this);return this.providers.set(e,t),t}getProviders(){return Array.from(this.providers.values())}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Re;(function(n){n[n.DEBUG=0]="DEBUG",n[n.VERBOSE=1]="VERBOSE",n[n.INFO=2]="INFO",n[n.WARN=3]="WARN",n[n.ERROR=4]="ERROR",n[n.SILENT=5]="SILENT"})(Re||(Re={}));const V_={debug:Re.DEBUG,verbose:Re.VERBOSE,info:Re.INFO,warn:Re.WARN,error:Re.ERROR,silent:Re.SILENT},O_=Re.INFO,L_={[Re.DEBUG]:"log",[Re.VERBOSE]:"log",[Re.INFO]:"info",[Re.WARN]:"warn",[Re.ERROR]:"error"},F_=(n,e,...t)=>{if(e<n.logLevel)return;const r=new Date().toISOString(),i=L_[e];if(i)console[i](`[${r}]  ${n.name}:`,...t);else throw new Error(`Attempted to log a message with an invalid logType (value: ${e})`)};class Zl{constructor(e){this.name=e,this._logLevel=O_,this._logHandler=F_,this._userLogHandler=null}get logLevel(){return this._logLevel}set logLevel(e){if(!(e in Re))throw new TypeError(`Invalid value "${e}" assigned to \`logLevel\``);this._logLevel=e}setLogLevel(e){this._logLevel=typeof e=="string"?V_[e]:e}get logHandler(){return this._logHandler}set logHandler(e){if(typeof e!="function")throw new TypeError("Value assigned to `logHandler` must be a function");this._logHandler=e}get userLogHandler(){return this._userLogHandler}set userLogHandler(e){this._userLogHandler=e}debug(...e){this._userLogHandler&&this._userLogHandler(this,Re.DEBUG,...e),this._logHandler(this,Re.DEBUG,...e)}log(...e){this._userLogHandler&&this._userLogHandler(this,Re.VERBOSE,...e),this._logHandler(this,Re.VERBOSE,...e)}info(...e){this._userLogHandler&&this._userLogHandler(this,Re.INFO,...e),this._logHandler(this,Re.INFO,...e)}warn(...e){this._userLogHandler&&this._userLogHandler(this,Re.WARN,...e),this._logHandler(this,Re.WARN,...e)}error(...e){this._userLogHandler&&this._userLogHandler(this,Re.ERROR,...e),this._logHandler(this,Re.ERROR,...e)}}const U_=(n,e)=>e.some(t=>n instanceof t);let rd,id;function B_(){return rd||(rd=[IDBDatabase,IDBObjectStore,IDBIndex,IDBCursor,IDBTransaction])}function q_(){return id||(id=[IDBCursor.prototype.advance,IDBCursor.prototype.continue,IDBCursor.prototype.continuePrimaryKey])}const Sp=new WeakMap,yl=new WeakMap,Rp=new WeakMap,Qc=new WeakMap,eu=new WeakMap;function $_(n){const e=new Promise((t,r)=>{const i=()=>{n.removeEventListener("success",s),n.removeEventListener("error",a)},s=()=>{t(Lr(n.result)),i()},a=()=>{r(n.error),i()};n.addEventListener("success",s),n.addEventListener("error",a)});return e.then(t=>{t instanceof IDBCursor&&Sp.set(t,n)}).catch(()=>{}),eu.set(e,n),e}function z_(n){if(yl.has(n))return;const e=new Promise((t,r)=>{const i=()=>{n.removeEventListener("complete",s),n.removeEventListener("error",a),n.removeEventListener("abort",a)},s=()=>{t(),i()},a=()=>{r(n.error||new DOMException("AbortError","AbortError")),i()};n.addEventListener("complete",s),n.addEventListener("error",a),n.addEventListener("abort",a)});yl.set(n,e)}let _l={get(n,e,t){if(n instanceof IDBTransaction){if(e==="done")return yl.get(n);if(e==="objectStoreNames")return n.objectStoreNames||Rp.get(n);if(e==="store")return t.objectStoreNames[1]?void 0:t.objectStore(t.objectStoreNames[0])}return Lr(n[e])},set(n,e,t){return n[e]=t,!0},has(n,e){return n instanceof IDBTransaction&&(e==="done"||e==="store")?!0:e in n}};function j_(n){_l=n(_l)}function H_(n){return n===IDBDatabase.prototype.transaction&&!("objectStoreNames"in IDBTransaction.prototype)?function(e,...t){const r=n.call(Yc(this),e,...t);return Rp.set(r,e.sort?e.sort():[e]),Lr(r)}:q_().includes(n)?function(...e){return n.apply(Yc(this),e),Lr(Sp.get(this))}:function(...e){return Lr(n.apply(Yc(this),e))}}function W_(n){return typeof n=="function"?H_(n):(n instanceof IDBTransaction&&z_(n),U_(n,B_())?new Proxy(n,_l):n)}function Lr(n){if(n instanceof IDBRequest)return $_(n);if(Qc.has(n))return Qc.get(n);const e=W_(n);return e!==n&&(Qc.set(n,e),eu.set(e,n)),e}const Yc=n=>eu.get(n);function G_(n,e,{blocked:t,upgrade:r,blocking:i,terminated:s}={}){const a=indexedDB.open(n,e),c=Lr(a);return r&&a.addEventListener("upgradeneeded",u=>{r(Lr(a.result),u.oldVersion,u.newVersion,Lr(a.transaction),u)}),t&&a.addEventListener("blocked",u=>t(u.oldVersion,u.newVersion,u)),c.then(u=>{s&&u.addEventListener("close",()=>s()),i&&u.addEventListener("versionchange",d=>i(d.oldVersion,d.newVersion,d))}).catch(()=>{}),c}const K_=["get","getKey","getAll","getAllKeys","count"],Q_=["put","add","delete","clear"],Xc=new Map;function sd(n,e){if(!(n instanceof IDBDatabase&&!(e in n)&&typeof e=="string"))return;if(Xc.get(e))return Xc.get(e);const t=e.replace(/FromIndex$/,""),r=e!==t,i=Q_.includes(t);if(!(t in(r?IDBIndex:IDBObjectStore).prototype)||!(i||K_.includes(t)))return;const s=async function(a,...c){const u=this.transaction(a,i?"readwrite":"readonly");let d=u.store;return r&&(d=d.index(c.shift())),(await Promise.all([d[t](...c),i&&u.done]))[0]};return Xc.set(e,s),s}j_(n=>({...n,get:(e,t,r)=>sd(e,t)||n.get(e,t,r),has:(e,t)=>!!sd(e,t)||n.has(e,t)}));/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Y_{constructor(e){this.container=e}getPlatformInfoString(){return this.container.getProviders().map(t=>{if(X_(t)){const r=t.getImmediate();return`${r.library}/${r.version}`}else return null}).filter(t=>t).join(" ")}}function X_(n){const e=n.getComponent();return(e==null?void 0:e.type)==="VERSION"}const vl="@firebase/app",od="0.13.2";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const _r=new Zl("@firebase/app"),J_="@firebase/app-compat",Z_="@firebase/analytics-compat",ev="@firebase/analytics",tv="@firebase/app-check-compat",nv="@firebase/app-check",rv="@firebase/auth",iv="@firebase/auth-compat",sv="@firebase/database",ov="@firebase/data-connect",av="@firebase/database-compat",cv="@firebase/functions",lv="@firebase/functions-compat",uv="@firebase/installations",hv="@firebase/installations-compat",dv="@firebase/messaging",fv="@firebase/messaging-compat",pv="@firebase/performance",mv="@firebase/performance-compat",gv="@firebase/remote-config",yv="@firebase/remote-config-compat",_v="@firebase/storage",vv="@firebase/storage-compat",Ev="@firebase/firestore",Tv="@firebase/ai",wv="@firebase/firestore-compat",Iv="firebase",Av="11.10.0";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const El="[DEFAULT]",bv={[vl]:"fire-core",[J_]:"fire-core-compat",[ev]:"fire-analytics",[Z_]:"fire-analytics-compat",[nv]:"fire-app-check",[tv]:"fire-app-check-compat",[rv]:"fire-auth",[iv]:"fire-auth-compat",[sv]:"fire-rtdb",[ov]:"fire-data-connect",[av]:"fire-rtdb-compat",[cv]:"fire-fn",[lv]:"fire-fn-compat",[uv]:"fire-iid",[hv]:"fire-iid-compat",[dv]:"fire-fcm",[fv]:"fire-fcm-compat",[pv]:"fire-perf",[mv]:"fire-perf-compat",[gv]:"fire-rc",[yv]:"fire-rc-compat",[_v]:"fire-gcs",[vv]:"fire-gcs-compat",[Ev]:"fire-fst",[wv]:"fire-fst-compat",[Tv]:"fire-vertex","fire-js":"fire-js",[Iv]:"fire-js-all"};/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Oa=new Map,Sv=new Map,Tl=new Map;function ad(n,e){try{n.container.addComponent(e)}catch(t){_r.debug(`Component ${e.name} failed to register with FirebaseApp ${n.name}`,t)}}function ts(n){const e=n.name;if(Tl.has(e))return _r.debug(`There were multiple attempts to register component ${e}.`),!1;Tl.set(e,n);for(const t of Oa.values())ad(t,n);for(const t of Sv.values())ad(t,n);return!0}function tu(n,e){const t=n.container.getProvider("heartbeat").getImmediate({optional:!0});return t&&t.triggerHeartbeat(),n.container.getProvider(e)}function Ln(n){return n==null?!1:n.settings!==void 0}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Rv={"no-app":"No Firebase App '{$appName}' has been created - call initializeApp() first","bad-app-name":"Illegal App name: '{$appName}'","duplicate-app":"Firebase App named '{$appName}' already exists with different options or config","app-deleted":"Firebase App named '{$appName}' already deleted","server-app-deleted":"Firebase Server App has been deleted","no-options":"Need to provide options, when not being deployed to hosting via source.","invalid-app-argument":"firebase.{$appName}() takes either no argument or a Firebase App instance.","invalid-log-argument":"First argument to `onLog` must be null or a function.","idb-open":"Error thrown when opening IndexedDB. Original error: {$originalErrorMessage}.","idb-get":"Error thrown when reading from IndexedDB. Original error: {$originalErrorMessage}.","idb-set":"Error thrown when writing to IndexedDB. Original error: {$originalErrorMessage}.","idb-delete":"Error thrown when deleting from IndexedDB. Original error: {$originalErrorMessage}.","finalization-registry-not-supported":"FirebaseServerApp deleteOnDeref field defined but the JS runtime does not support FinalizationRegistry.","invalid-server-app-environment":"FirebaseServerApp is not for use in browser environments."},Fr=new po("app","Firebase",Rv);/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Pv{constructor(e,t,r){this._isDeleted=!1,this._options=Object.assign({},e),this._config=Object.assign({},t),this._name=t.name,this._automaticDataCollectionEnabled=t.automaticDataCollectionEnabled,this._container=r,this.container.addComponent(new Ei("app",()=>this,"PUBLIC"))}get automaticDataCollectionEnabled(){return this.checkDestroyed(),this._automaticDataCollectionEnabled}set automaticDataCollectionEnabled(e){this.checkDestroyed(),this._automaticDataCollectionEnabled=e}get name(){return this.checkDestroyed(),this._name}get options(){return this.checkDestroyed(),this._options}get config(){return this.checkDestroyed(),this._config}get container(){return this._container}get isDeleted(){return this._isDeleted}set isDeleted(e){this._isDeleted=e}checkDestroyed(){if(this.isDeleted)throw Fr.create("app-deleted",{appName:this._name})}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const us=Av;function Pp(n,e={}){let t=n;typeof e!="object"&&(e={name:e});const r=Object.assign({name:El,automaticDataCollectionEnabled:!0},e),i=r.name;if(typeof i!="string"||!i)throw Fr.create("bad-app-name",{appName:String(i)});if(t||(t=wp()),!t)throw Fr.create("no-options");const s=Oa.get(i);if(s){if(vi(t,s.options)&&vi(r,s.config))return s;throw Fr.create("duplicate-app",{appName:i})}const a=new M_(i);for(const u of Tl.values())a.addComponent(u);const c=new Pv(t,r,a);return Oa.set(i,c),c}function Cp(n=El){const e=Oa.get(n);if(!e&&n===El&&wp())return Pp();if(!e)throw Fr.create("no-app",{appName:n});return e}function Ur(n,e,t){var r;let i=(r=bv[n])!==null&&r!==void 0?r:n;t&&(i+=`-${t}`);const s=i.match(/\s|\//),a=e.match(/\s|\//);if(s||a){const c=[`Unable to register library "${i}" with version "${e}":`];s&&c.push(`library name "${i}" contains illegal characters (whitespace or "/")`),s&&a&&c.push("and"),a&&c.push(`version name "${e}" contains illegal characters (whitespace or "/")`),_r.warn(c.join(" "));return}ts(new Ei(`${i}-version`,()=>({library:i,version:e}),"VERSION"))}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Cv="firebase-heartbeat-database",kv=1,io="firebase-heartbeat-store";let Jc=null;function kp(){return Jc||(Jc=G_(Cv,kv,{upgrade:(n,e)=>{switch(e){case 0:try{n.createObjectStore(io)}catch(t){console.warn(t)}}}}).catch(n=>{throw Fr.create("idb-open",{originalErrorMessage:n.message})})),Jc}async function Dv(n){try{const t=(await kp()).transaction(io),r=await t.objectStore(io).get(Dp(n));return await t.done,r}catch(e){if(e instanceof wr)_r.warn(e.message);else{const t=Fr.create("idb-get",{originalErrorMessage:e==null?void 0:e.message});_r.warn(t.message)}}}async function cd(n,e){try{const r=(await kp()).transaction(io,"readwrite");await r.objectStore(io).put(e,Dp(n)),await r.done}catch(t){if(t instanceof wr)_r.warn(t.message);else{const r=Fr.create("idb-set",{originalErrorMessage:t==null?void 0:t.message});_r.warn(r.message)}}}function Dp(n){return`${n.name}!${n.options.appId}`}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const xv=1024,Nv=30;class Mv{constructor(e){this.container=e,this._heartbeatsCache=null;const t=this.container.getProvider("app").getImmediate();this._storage=new Ov(t),this._heartbeatsCachePromise=this._storage.read().then(r=>(this._heartbeatsCache=r,r))}async triggerHeartbeat(){var e,t;try{const i=this.container.getProvider("platform-logger").getImmediate().getPlatformInfoString(),s=ld();if(((e=this._heartbeatsCache)===null||e===void 0?void 0:e.heartbeats)==null&&(this._heartbeatsCache=await this._heartbeatsCachePromise,((t=this._heartbeatsCache)===null||t===void 0?void 0:t.heartbeats)==null)||this._heartbeatsCache.lastSentHeartbeatDate===s||this._heartbeatsCache.heartbeats.some(a=>a.date===s))return;if(this._heartbeatsCache.heartbeats.push({date:s,agent:i}),this._heartbeatsCache.heartbeats.length>Nv){const a=Lv(this._heartbeatsCache.heartbeats);this._heartbeatsCache.heartbeats.splice(a,1)}return this._storage.overwrite(this._heartbeatsCache)}catch(r){_r.warn(r)}}async getHeartbeatsHeader(){var e;try{if(this._heartbeatsCache===null&&await this._heartbeatsCachePromise,((e=this._heartbeatsCache)===null||e===void 0?void 0:e.heartbeats)==null||this._heartbeatsCache.heartbeats.length===0)return"";const t=ld(),{heartbeatsToSend:r,unsentEntries:i}=Vv(this._heartbeatsCache.heartbeats),s=Va(JSON.stringify({version:2,heartbeats:r}));return this._heartbeatsCache.lastSentHeartbeatDate=t,i.length>0?(this._heartbeatsCache.heartbeats=i,await this._storage.overwrite(this._heartbeatsCache)):(this._heartbeatsCache.heartbeats=[],this._storage.overwrite(this._heartbeatsCache)),s}catch(t){return _r.warn(t),""}}}function ld(){return new Date().toISOString().substring(0,10)}function Vv(n,e=xv){const t=[];let r=n.slice();for(const i of n){const s=t.find(a=>a.agent===i.agent);if(s){if(s.dates.push(i.date),ud(t)>e){s.dates.pop();break}}else if(t.push({agent:i.agent,dates:[i.date]}),ud(t)>e){t.pop();break}r=r.slice(1)}return{heartbeatsToSend:t,unsentEntries:r}}class Ov{constructor(e){this.app=e,this._canUseIndexedDBPromise=this.runIndexedDBEnvironmentCheck()}async runIndexedDBEnvironmentCheck(){return w_()?I_().then(()=>!0).catch(()=>!1):!1}async read(){if(await this._canUseIndexedDBPromise){const t=await Dv(this.app);return t!=null&&t.heartbeats?t:{heartbeats:[]}}else return{heartbeats:[]}}async overwrite(e){var t;if(await this._canUseIndexedDBPromise){const i=await this.read();return cd(this.app,{lastSentHeartbeatDate:(t=e.lastSentHeartbeatDate)!==null&&t!==void 0?t:i.lastSentHeartbeatDate,heartbeats:e.heartbeats})}else return}async add(e){var t;if(await this._canUseIndexedDBPromise){const i=await this.read();return cd(this.app,{lastSentHeartbeatDate:(t=e.lastSentHeartbeatDate)!==null&&t!==void 0?t:i.lastSentHeartbeatDate,heartbeats:[...i.heartbeats,...e.heartbeats]})}else return}}function ud(n){return Va(JSON.stringify({version:2,heartbeats:n})).length}function Lv(n){if(n.length===0)return-1;let e=0,t=n[0].date;for(let r=1;r<n.length;r++)n[r].date<t&&(t=n[r].date,e=r);return e}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Fv(n){ts(new Ei("platform-logger",e=>new Y_(e),"PRIVATE")),ts(new Ei("heartbeat",e=>new Mv(e),"PRIVATE")),Ur(vl,od,n),Ur(vl,od,"esm2017"),Ur("fire-js","")}Fv("");var Uv="firebase",Bv="11.10.0";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */Ur(Uv,Bv,"app");function nu(n,e){var t={};for(var r in n)Object.prototype.hasOwnProperty.call(n,r)&&e.indexOf(r)<0&&(t[r]=n[r]);if(n!=null&&typeof Object.getOwnPropertySymbols=="function")for(var i=0,r=Object.getOwnPropertySymbols(n);i<r.length;i++)e.indexOf(r[i])<0&&Object.prototype.propertyIsEnumerable.call(n,r[i])&&(t[r[i]]=n[r[i]]);return t}function xp(){return{"dependent-sdk-initialized-before-auth":"Another Firebase SDK was initialized and is trying to use Auth before Auth is initialized. Please be sure to call `initializeAuth` or `getAuth` before starting any other Firebase SDK."}}const qv=xp,Np=new po("auth","Firebase",xp());/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const La=new Zl("@firebase/auth");function $v(n,...e){La.logLevel<=Re.WARN&&La.warn(`Auth (${us}): ${n}`,...e)}function ma(n,...e){La.logLevel<=Re.ERROR&&La.error(`Auth (${us}): ${n}`,...e)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function sr(n,...e){throw iu(n,...e)}function qn(n,...e){return iu(n,...e)}function ru(n,e,t){const r=Object.assign(Object.assign({},qv()),{[e]:t});return new po("auth","Firebase",r).create(e,{appName:n.name})}function di(n){return ru(n,"operation-not-supported-in-this-environment","Operations that alter the current user are not supported in conjunction with FirebaseServerApp")}function zv(n,e,t){const r=t;if(!(e instanceof r))throw r.name!==e.constructor.name&&sr(n,"argument-error"),ru(n,"argument-error",`Type of ${e.constructor.name} does not match expected instance.Did you pass a reference from a different Auth SDK?`)}function iu(n,...e){if(typeof n!="string"){const t=e[0],r=[...e.slice(1)];return r[0]&&(r[0].appName=n.name),n._errorFactory.create(t,...r)}return Np.create(n,...e)}function le(n,e,...t){if(!n)throw iu(e,...t)}function pr(n){const e="INTERNAL ASSERTION FAILED: "+n;throw ma(e),new Error(e)}function vr(n,e){n||pr(e)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function wl(){var n;return typeof self<"u"&&((n=self.location)===null||n===void 0?void 0:n.href)||""}function jv(){return hd()==="http:"||hd()==="https:"}function hd(){var n;return typeof self<"u"&&((n=self.location)===null||n===void 0?void 0:n.protocol)||null}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Hv(){return typeof navigator<"u"&&navigator&&"onLine"in navigator&&typeof navigator.onLine=="boolean"&&(jv()||__()||"connection"in navigator)?navigator.onLine:!0}function Wv(){if(typeof navigator>"u")return null;const n=navigator;return n.languages&&n.languages[0]||n.language||null}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class go{constructor(e,t){this.shortDelay=e,this.longDelay=t,vr(t>e,"Short delay should be less than long delay!"),this.isMobile=m_()||v_()}get(){return Hv()?this.isMobile?this.longDelay:this.shortDelay:Math.min(5e3,this.shortDelay)}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function su(n,e){vr(n.emulator,"Emulator should always be set here");const{url:t}=n.emulator;return e?`${t}${e.startsWith("/")?e.slice(1):e}`:t}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Mp{static initialize(e,t,r){this.fetchImpl=e,t&&(this.headersImpl=t),r&&(this.responseImpl=r)}static fetch(){if(this.fetchImpl)return this.fetchImpl;if(typeof self<"u"&&"fetch"in self)return self.fetch;if(typeof globalThis<"u"&&globalThis.fetch)return globalThis.fetch;if(typeof fetch<"u")return fetch;pr("Could not find fetch implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}static headers(){if(this.headersImpl)return this.headersImpl;if(typeof self<"u"&&"Headers"in self)return self.Headers;if(typeof globalThis<"u"&&globalThis.Headers)return globalThis.Headers;if(typeof Headers<"u")return Headers;pr("Could not find Headers implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}static response(){if(this.responseImpl)return this.responseImpl;if(typeof self<"u"&&"Response"in self)return self.Response;if(typeof globalThis<"u"&&globalThis.Response)return globalThis.Response;if(typeof Response<"u")return Response;pr("Could not find Response implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Gv={CREDENTIAL_MISMATCH:"custom-token-mismatch",MISSING_CUSTOM_TOKEN:"internal-error",INVALID_IDENTIFIER:"invalid-email",MISSING_CONTINUE_URI:"internal-error",INVALID_PASSWORD:"wrong-password",MISSING_PASSWORD:"missing-password",INVALID_LOGIN_CREDENTIALS:"invalid-credential",EMAIL_EXISTS:"email-already-in-use",PASSWORD_LOGIN_DISABLED:"operation-not-allowed",INVALID_IDP_RESPONSE:"invalid-credential",INVALID_PENDING_TOKEN:"invalid-credential",FEDERATED_USER_ID_ALREADY_LINKED:"credential-already-in-use",MISSING_REQ_TYPE:"internal-error",EMAIL_NOT_FOUND:"user-not-found",RESET_PASSWORD_EXCEED_LIMIT:"too-many-requests",EXPIRED_OOB_CODE:"expired-action-code",INVALID_OOB_CODE:"invalid-action-code",MISSING_OOB_CODE:"internal-error",CREDENTIAL_TOO_OLD_LOGIN_AGAIN:"requires-recent-login",INVALID_ID_TOKEN:"invalid-user-token",TOKEN_EXPIRED:"user-token-expired",USER_NOT_FOUND:"user-token-expired",TOO_MANY_ATTEMPTS_TRY_LATER:"too-many-requests",PASSWORD_DOES_NOT_MEET_REQUIREMENTS:"password-does-not-meet-requirements",INVALID_CODE:"invalid-verification-code",INVALID_SESSION_INFO:"invalid-verification-id",INVALID_TEMPORARY_PROOF:"invalid-credential",MISSING_SESSION_INFO:"missing-verification-id",SESSION_EXPIRED:"code-expired",MISSING_ANDROID_PACKAGE_NAME:"missing-android-pkg-name",UNAUTHORIZED_DOMAIN:"unauthorized-continue-uri",INVALID_OAUTH_CLIENT_ID:"invalid-oauth-client-id",ADMIN_ONLY_OPERATION:"admin-restricted-operation",INVALID_MFA_PENDING_CREDENTIAL:"invalid-multi-factor-session",MFA_ENROLLMENT_NOT_FOUND:"multi-factor-info-not-found",MISSING_MFA_ENROLLMENT_ID:"missing-multi-factor-info",MISSING_MFA_PENDING_CREDENTIAL:"missing-multi-factor-session",SECOND_FACTOR_EXISTS:"second-factor-already-in-use",SECOND_FACTOR_LIMIT_EXCEEDED:"maximum-second-factor-count-exceeded",BLOCKING_FUNCTION_ERROR_RESPONSE:"internal-error",RECAPTCHA_NOT_ENABLED:"recaptcha-not-enabled",MISSING_RECAPTCHA_TOKEN:"missing-recaptcha-token",INVALID_RECAPTCHA_TOKEN:"invalid-recaptcha-token",INVALID_RECAPTCHA_ACTION:"invalid-recaptcha-action",MISSING_CLIENT_TYPE:"missing-client-type",MISSING_RECAPTCHA_VERSION:"missing-recaptcha-version",INVALID_RECAPTCHA_VERSION:"invalid-recaptcha-version",INVALID_REQ_TYPE:"invalid-req-type"};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Kv=["/v1/accounts:signInWithCustomToken","/v1/accounts:signInWithEmailLink","/v1/accounts:signInWithIdp","/v1/accounts:signInWithPassword","/v1/accounts:signInWithPhoneNumber","/v1/token"],Qv=new go(3e4,6e4);function ou(n,e){return n.tenantId&&!e.tenantId?Object.assign(Object.assign({},e),{tenantId:n.tenantId}):e}async function hs(n,e,t,r,i={}){return Vp(n,i,async()=>{let s={},a={};r&&(e==="GET"?a=r:s={body:JSON.stringify(r)});const c=mo(Object.assign({key:n.config.apiKey},a)).slice(1),u=await n._getAdditionalHeaders();u["Content-Type"]="application/json",n.languageCode&&(u["X-Firebase-Locale"]=n.languageCode);const d=Object.assign({method:e,headers:u},s);return y_()||(d.referrerPolicy="no-referrer"),n.emulatorConfig&&ls(n.emulatorConfig.host)&&(d.credentials="include"),Mp.fetch()(await Op(n,n.config.apiHost,t,c),d)})}async function Vp(n,e,t){n._canInitEmulator=!1;const r=Object.assign(Object.assign({},Gv),e);try{const i=new Xv(n),s=await Promise.race([t(),i.promise]);i.clearNetworkTimeout();const a=await s.json();if("needConfirmation"in a)throw ta(n,"account-exists-with-different-credential",a);if(s.ok&&!("errorMessage"in a))return a;{const c=s.ok?a.errorMessage:a.error.message,[u,d]=c.split(" : ");if(u==="FEDERATED_USER_ID_ALREADY_LINKED")throw ta(n,"credential-already-in-use",a);if(u==="EMAIL_EXISTS")throw ta(n,"email-already-in-use",a);if(u==="USER_DISABLED")throw ta(n,"user-disabled",a);const f=r[u]||u.toLowerCase().replace(/[_\s]+/g,"-");if(d)throw ru(n,f,d);sr(n,f)}}catch(i){if(i instanceof wr)throw i;sr(n,"network-request-failed",{message:String(i)})}}async function Yv(n,e,t,r,i={}){const s=await hs(n,e,t,r,i);return"mfaPendingCredential"in s&&sr(n,"multi-factor-auth-required",{_serverResponse:s}),s}async function Op(n,e,t,r){const i=`${e}${t}?${r}`,s=n,a=s.config.emulator?su(n.config,i):`${n.config.apiScheme}://${i}`;return Kv.includes(t)&&(await s._persistenceManagerAvailable,s._getPersistenceType()==="COOKIE")?s._getPersistence()._getFinalTarget(a).toString():a}class Xv{clearNetworkTimeout(){clearTimeout(this.timer)}constructor(e){this.auth=e,this.timer=null,this.promise=new Promise((t,r)=>{this.timer=setTimeout(()=>r(qn(this.auth,"network-request-failed")),Qv.get())})}}function ta(n,e,t){const r={appName:n.name};t.email&&(r.email=t.email),t.phoneNumber&&(r.phoneNumber=t.phoneNumber);const i=qn(n,e,r);return i.customData._tokenResponse=t,i}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Jv(n,e){return hs(n,"POST","/v1/accounts:delete",e)}async function Fa(n,e){return hs(n,"POST","/v1/accounts:lookup",e)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Ks(n){if(n)try{const e=new Date(Number(n));if(!isNaN(e.getTime()))return e.toUTCString()}catch{}}async function Zv(n,e=!1){const t=Ot(n),r=await t.getIdToken(e),i=au(r);le(i&&i.exp&&i.auth_time&&i.iat,t.auth,"internal-error");const s=typeof i.firebase=="object"?i.firebase:void 0,a=s==null?void 0:s.sign_in_provider;return{claims:i,token:r,authTime:Ks(Zc(i.auth_time)),issuedAtTime:Ks(Zc(i.iat)),expirationTime:Ks(Zc(i.exp)),signInProvider:a||null,signInSecondFactor:(s==null?void 0:s.sign_in_second_factor)||null}}function Zc(n){return Number(n)*1e3}function au(n){const[e,t,r]=n.split(".");if(e===void 0||t===void 0||r===void 0)return ma("JWT malformed, contained fewer than 3 sections"),null;try{const i=Ep(t);return i?JSON.parse(i):(ma("Failed to decode base64 JWT payload"),null)}catch(i){return ma("Caught error parsing JWT payload as JSON",i==null?void 0:i.toString()),null}}function dd(n){const e=au(n);return le(e,"internal-error"),le(typeof e.exp<"u","internal-error"),le(typeof e.iat<"u","internal-error"),Number(e.exp)-Number(e.iat)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function so(n,e,t=!1){if(t)return e;try{return await e}catch(r){throw r instanceof wr&&e0(r)&&n.auth.currentUser===n&&await n.auth.signOut(),r}}function e0({code:n}){return n==="auth/user-disabled"||n==="auth/user-token-expired"}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class t0{constructor(e){this.user=e,this.isRunning=!1,this.timerId=null,this.errorBackoff=3e4}_start(){this.isRunning||(this.isRunning=!0,this.schedule())}_stop(){this.isRunning&&(this.isRunning=!1,this.timerId!==null&&clearTimeout(this.timerId))}getInterval(e){var t;if(e){const r=this.errorBackoff;return this.errorBackoff=Math.min(this.errorBackoff*2,96e4),r}else{this.errorBackoff=3e4;const i=((t=this.user.stsTokenManager.expirationTime)!==null&&t!==void 0?t:0)-Date.now()-3e5;return Math.max(0,i)}}schedule(e=!1){if(!this.isRunning)return;const t=this.getInterval(e);this.timerId=setTimeout(async()=>{await this.iteration()},t)}async iteration(){try{await this.user.getIdToken(!0)}catch(e){(e==null?void 0:e.code)==="auth/network-request-failed"&&this.schedule(!0);return}this.schedule()}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Il{constructor(e,t){this.createdAt=e,this.lastLoginAt=t,this._initializeTime()}_initializeTime(){this.lastSignInTime=Ks(this.lastLoginAt),this.creationTime=Ks(this.createdAt)}_copy(e){this.createdAt=e.createdAt,this.lastLoginAt=e.lastLoginAt,this._initializeTime()}toJSON(){return{createdAt:this.createdAt,lastLoginAt:this.lastLoginAt}}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Ua(n){var e;const t=n.auth,r=await n.getIdToken(),i=await so(n,Fa(t,{idToken:r}));le(i==null?void 0:i.users.length,t,"internal-error");const s=i.users[0];n._notifyReloadListener(s);const a=!((e=s.providerUserInfo)===null||e===void 0)&&e.length?Lp(s.providerUserInfo):[],c=r0(n.providerData,a),u=n.isAnonymous,d=!(n.email&&s.passwordHash)&&!(c!=null&&c.length),f=u?d:!1,g={uid:s.localId,displayName:s.displayName||null,photoURL:s.photoUrl||null,email:s.email||null,emailVerified:s.emailVerified||!1,phoneNumber:s.phoneNumber||null,tenantId:s.tenantId||null,providerData:c,metadata:new Il(s.createdAt,s.lastLoginAt),isAnonymous:f};Object.assign(n,g)}async function n0(n){const e=Ot(n);await Ua(e),await e.auth._persistUserIfCurrent(e),e.auth._notifyListenersIfCurrent(e)}function r0(n,e){return[...n.filter(r=>!e.some(i=>i.providerId===r.providerId)),...e]}function Lp(n){return n.map(e=>{var{providerId:t}=e,r=nu(e,["providerId"]);return{providerId:t,uid:r.rawId||"",displayName:r.displayName||null,email:r.email||null,phoneNumber:r.phoneNumber||null,photoURL:r.photoUrl||null}})}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function i0(n,e){const t=await Vp(n,{},async()=>{const r=mo({grant_type:"refresh_token",refresh_token:e}).slice(1),{tokenApiHost:i,apiKey:s}=n.config,a=await Op(n,i,"/v1/token",`key=${s}`),c=await n._getAdditionalHeaders();c["Content-Type"]="application/x-www-form-urlencoded";const u={method:"POST",headers:c,body:r};return n.emulatorConfig&&ls(n.emulatorConfig.host)&&(u.credentials="include"),Mp.fetch()(a,u)});return{accessToken:t.access_token,expiresIn:t.expires_in,refreshToken:t.refresh_token}}async function s0(n,e){return hs(n,"POST","/v2/accounts:revokeToken",ou(n,e))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Gi{constructor(){this.refreshToken=null,this.accessToken=null,this.expirationTime=null}get isExpired(){return!this.expirationTime||Date.now()>this.expirationTime-3e4}updateFromServerResponse(e){le(e.idToken,"internal-error"),le(typeof e.idToken<"u","internal-error"),le(typeof e.refreshToken<"u","internal-error");const t="expiresIn"in e&&typeof e.expiresIn<"u"?Number(e.expiresIn):dd(e.idToken);this.updateTokensAndExpiration(e.idToken,e.refreshToken,t)}updateFromIdToken(e){le(e.length!==0,"internal-error");const t=dd(e);this.updateTokensAndExpiration(e,null,t)}async getToken(e,t=!1){return!t&&this.accessToken&&!this.isExpired?this.accessToken:(le(this.refreshToken,e,"user-token-expired"),this.refreshToken?(await this.refresh(e,this.refreshToken),this.accessToken):null)}clearRefreshToken(){this.refreshToken=null}async refresh(e,t){const{accessToken:r,refreshToken:i,expiresIn:s}=await i0(e,t);this.updateTokensAndExpiration(r,i,Number(s))}updateTokensAndExpiration(e,t,r){this.refreshToken=t||null,this.accessToken=e||null,this.expirationTime=Date.now()+r*1e3}static fromJSON(e,t){const{refreshToken:r,accessToken:i,expirationTime:s}=t,a=new Gi;return r&&(le(typeof r=="string","internal-error",{appName:e}),a.refreshToken=r),i&&(le(typeof i=="string","internal-error",{appName:e}),a.accessToken=i),s&&(le(typeof s=="number","internal-error",{appName:e}),a.expirationTime=s),a}toJSON(){return{refreshToken:this.refreshToken,accessToken:this.accessToken,expirationTime:this.expirationTime}}_assign(e){this.accessToken=e.accessToken,this.refreshToken=e.refreshToken,this.expirationTime=e.expirationTime}_clone(){return Object.assign(new Gi,this.toJSON())}_performRefresh(){return pr("not implemented")}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Sr(n,e){le(typeof n=="string"||typeof n>"u","internal-error",{appName:e})}class Fn{constructor(e){var{uid:t,auth:r,stsTokenManager:i}=e,s=nu(e,["uid","auth","stsTokenManager"]);this.providerId="firebase",this.proactiveRefresh=new t0(this),this.reloadUserInfo=null,this.reloadListener=null,this.uid=t,this.auth=r,this.stsTokenManager=i,this.accessToken=i.accessToken,this.displayName=s.displayName||null,this.email=s.email||null,this.emailVerified=s.emailVerified||!1,this.phoneNumber=s.phoneNumber||null,this.photoURL=s.photoURL||null,this.isAnonymous=s.isAnonymous||!1,this.tenantId=s.tenantId||null,this.providerData=s.providerData?[...s.providerData]:[],this.metadata=new Il(s.createdAt||void 0,s.lastLoginAt||void 0)}async getIdToken(e){const t=await so(this,this.stsTokenManager.getToken(this.auth,e));return le(t,this.auth,"internal-error"),this.accessToken!==t&&(this.accessToken=t,await this.auth._persistUserIfCurrent(this),this.auth._notifyListenersIfCurrent(this)),t}getIdTokenResult(e){return Zv(this,e)}reload(){return n0(this)}_assign(e){this!==e&&(le(this.uid===e.uid,this.auth,"internal-error"),this.displayName=e.displayName,this.photoURL=e.photoURL,this.email=e.email,this.emailVerified=e.emailVerified,this.phoneNumber=e.phoneNumber,this.isAnonymous=e.isAnonymous,this.tenantId=e.tenantId,this.providerData=e.providerData.map(t=>Object.assign({},t)),this.metadata._copy(e.metadata),this.stsTokenManager._assign(e.stsTokenManager))}_clone(e){const t=new Fn(Object.assign(Object.assign({},this),{auth:e,stsTokenManager:this.stsTokenManager._clone()}));return t.metadata._copy(this.metadata),t}_onReload(e){le(!this.reloadListener,this.auth,"internal-error"),this.reloadListener=e,this.reloadUserInfo&&(this._notifyReloadListener(this.reloadUserInfo),this.reloadUserInfo=null)}_notifyReloadListener(e){this.reloadListener?this.reloadListener(e):this.reloadUserInfo=e}_startProactiveRefresh(){this.proactiveRefresh._start()}_stopProactiveRefresh(){this.proactiveRefresh._stop()}async _updateTokensIfNecessary(e,t=!1){let r=!1;e.idToken&&e.idToken!==this.stsTokenManager.accessToken&&(this.stsTokenManager.updateFromServerResponse(e),r=!0),t&&await Ua(this),await this.auth._persistUserIfCurrent(this),r&&this.auth._notifyListenersIfCurrent(this)}async delete(){if(Ln(this.auth.app))return Promise.reject(di(this.auth));const e=await this.getIdToken();return await so(this,Jv(this.auth,{idToken:e})),this.stsTokenManager.clearRefreshToken(),this.auth.signOut()}toJSON(){return Object.assign(Object.assign({uid:this.uid,email:this.email||void 0,emailVerified:this.emailVerified,displayName:this.displayName||void 0,isAnonymous:this.isAnonymous,photoURL:this.photoURL||void 0,phoneNumber:this.phoneNumber||void 0,tenantId:this.tenantId||void 0,providerData:this.providerData.map(e=>Object.assign({},e)),stsTokenManager:this.stsTokenManager.toJSON(),_redirectEventId:this._redirectEventId},this.metadata.toJSON()),{apiKey:this.auth.config.apiKey,appName:this.auth.name})}get refreshToken(){return this.stsTokenManager.refreshToken||""}static _fromJSON(e,t){var r,i,s,a,c,u,d,f;const g=(r=t.displayName)!==null&&r!==void 0?r:void 0,m=(i=t.email)!==null&&i!==void 0?i:void 0,E=(s=t.phoneNumber)!==null&&s!==void 0?s:void 0,R=(a=t.photoURL)!==null&&a!==void 0?a:void 0,N=(c=t.tenantId)!==null&&c!==void 0?c:void 0,k=(u=t._redirectEventId)!==null&&u!==void 0?u:void 0,K=(d=t.createdAt)!==null&&d!==void 0?d:void 0,F=(f=t.lastLoginAt)!==null&&f!==void 0?f:void 0,{uid:X,emailVerified:O,isAnonymous:Me,providerData:se,stsTokenManager:w}=t;le(X&&w,e,"internal-error");const y=Gi.fromJSON(this.name,w);le(typeof X=="string",e,"internal-error"),Sr(g,e.name),Sr(m,e.name),le(typeof O=="boolean",e,"internal-error"),le(typeof Me=="boolean",e,"internal-error"),Sr(E,e.name),Sr(R,e.name),Sr(N,e.name),Sr(k,e.name),Sr(K,e.name),Sr(F,e.name);const v=new Fn({uid:X,auth:e,email:m,emailVerified:O,displayName:g,isAnonymous:Me,photoURL:R,phoneNumber:E,tenantId:N,stsTokenManager:y,createdAt:K,lastLoginAt:F});return se&&Array.isArray(se)&&(v.providerData=se.map(_=>Object.assign({},_))),k&&(v._redirectEventId=k),v}static async _fromIdTokenResponse(e,t,r=!1){const i=new Gi;i.updateFromServerResponse(t);const s=new Fn({uid:t.localId,auth:e,stsTokenManager:i,isAnonymous:r});return await Ua(s),s}static async _fromGetAccountInfoResponse(e,t,r){const i=t.users[0];le(i.localId!==void 0,"internal-error");const s=i.providerUserInfo!==void 0?Lp(i.providerUserInfo):[],a=!(i.email&&i.passwordHash)&&!(s!=null&&s.length),c=new Gi;c.updateFromIdToken(r);const u=new Fn({uid:i.localId,auth:e,stsTokenManager:c,isAnonymous:a}),d={uid:i.localId,displayName:i.displayName||null,photoURL:i.photoUrl||null,email:i.email||null,emailVerified:i.emailVerified||!1,phoneNumber:i.phoneNumber||null,tenantId:i.tenantId||null,providerData:s,metadata:new Il(i.createdAt,i.lastLoginAt),isAnonymous:!(i.email&&i.passwordHash)&&!(s!=null&&s.length)};return Object.assign(u,d),u}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const fd=new Map;function mr(n){vr(n instanceof Function,"Expected a class definition");let e=fd.get(n);return e?(vr(e instanceof n,"Instance stored in cache mismatched with class"),e):(e=new n,fd.set(n,e),e)}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Fp{constructor(){this.type="NONE",this.storage={}}async _isAvailable(){return!0}async _set(e,t){this.storage[e]=t}async _get(e){const t=this.storage[e];return t===void 0?null:t}async _remove(e){delete this.storage[e]}_addListener(e,t){}_removeListener(e,t){}}Fp.type="NONE";const pd=Fp;/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function ga(n,e,t){return`firebase:${n}:${e}:${t}`}class Ki{constructor(e,t,r){this.persistence=e,this.auth=t,this.userKey=r;const{config:i,name:s}=this.auth;this.fullUserKey=ga(this.userKey,i.apiKey,s),this.fullPersistenceKey=ga("persistence",i.apiKey,s),this.boundEventHandler=t._onStorageEvent.bind(t),this.persistence._addListener(this.fullUserKey,this.boundEventHandler)}setCurrentUser(e){return this.persistence._set(this.fullUserKey,e.toJSON())}async getCurrentUser(){const e=await this.persistence._get(this.fullUserKey);if(!e)return null;if(typeof e=="string"){const t=await Fa(this.auth,{idToken:e}).catch(()=>{});return t?Fn._fromGetAccountInfoResponse(this.auth,t,e):null}return Fn._fromJSON(this.auth,e)}removeCurrentUser(){return this.persistence._remove(this.fullUserKey)}savePersistenceForRedirect(){return this.persistence._set(this.fullPersistenceKey,this.persistence.type)}async setPersistence(e){if(this.persistence===e)return;const t=await this.getCurrentUser();if(await this.removeCurrentUser(),this.persistence=e,t)return this.setCurrentUser(t)}delete(){this.persistence._removeListener(this.fullUserKey,this.boundEventHandler)}static async create(e,t,r="authUser"){if(!t.length)return new Ki(mr(pd),e,r);const i=(await Promise.all(t.map(async d=>{if(await d._isAvailable())return d}))).filter(d=>d);let s=i[0]||mr(pd);const a=ga(r,e.config.apiKey,e.name);let c=null;for(const d of t)try{const f=await d._get(a);if(f){let g;if(typeof f=="string"){const m=await Fa(e,{idToken:f}).catch(()=>{});if(!m)break;g=await Fn._fromGetAccountInfoResponse(e,m,f)}else g=Fn._fromJSON(e,f);d!==s&&(c=g),s=d;break}}catch{}const u=i.filter(d=>d._shouldAllowMigration);return!s._shouldAllowMigration||!u.length?new Ki(s,e,r):(s=u[0],c&&await s._set(a,c.toJSON()),await Promise.all(t.map(async d=>{if(d!==s)try{await d._remove(a)}catch{}})),new Ki(s,e,r))}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function md(n){const e=n.toLowerCase();if(e.includes("opera/")||e.includes("opr/")||e.includes("opios/"))return"Opera";if($p(e))return"IEMobile";if(e.includes("msie")||e.includes("trident/"))return"IE";if(e.includes("edge/"))return"Edge";if(Up(e))return"Firefox";if(e.includes("silk/"))return"Silk";if(jp(e))return"Blackberry";if(Hp(e))return"Webos";if(Bp(e))return"Safari";if((e.includes("chrome/")||qp(e))&&!e.includes("edge/"))return"Chrome";if(zp(e))return"Android";{const t=/([a-zA-Z\d\.]+)\/[a-zA-Z\d\.]*$/,r=n.match(t);if((r==null?void 0:r.length)===2)return r[1]}return"Other"}function Up(n=rn()){return/firefox\//i.test(n)}function Bp(n=rn()){const e=n.toLowerCase();return e.includes("safari/")&&!e.includes("chrome/")&&!e.includes("crios/")&&!e.includes("android")}function qp(n=rn()){return/crios\//i.test(n)}function $p(n=rn()){return/iemobile/i.test(n)}function zp(n=rn()){return/android/i.test(n)}function jp(n=rn()){return/blackberry/i.test(n)}function Hp(n=rn()){return/webos/i.test(n)}function cu(n=rn()){return/iphone|ipad|ipod/i.test(n)||/macintosh/i.test(n)&&/mobile/i.test(n)}function o0(n=rn()){var e;return cu(n)&&!!(!((e=window.navigator)===null||e===void 0)&&e.standalone)}function a0(){return E_()&&document.documentMode===10}function Wp(n=rn()){return cu(n)||zp(n)||Hp(n)||jp(n)||/windows phone/i.test(n)||$p(n)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Gp(n,e=[]){let t;switch(n){case"Browser":t=md(rn());break;case"Worker":t=`${md(rn())}-${n}`;break;default:t=n}const r=e.length?e.join(","):"FirebaseCore-web";return`${t}/JsCore/${us}/${r}`}/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class c0{constructor(e){this.auth=e,this.queue=[]}pushCallback(e,t){const r=s=>new Promise((a,c)=>{try{const u=e(s);a(u)}catch(u){c(u)}});r.onAbort=t,this.queue.push(r);const i=this.queue.length-1;return()=>{this.queue[i]=()=>Promise.resolve()}}async runMiddleware(e){if(this.auth.currentUser===e)return;const t=[];try{for(const r of this.queue)await r(e),r.onAbort&&t.push(r.onAbort)}catch(r){t.reverse();for(const i of t)try{i()}catch{}throw this.auth._errorFactory.create("login-blocked",{originalMessage:r==null?void 0:r.message})}}}/**
 * @license
 * Copyright 2023 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function l0(n,e={}){return hs(n,"GET","/v2/passwordPolicy",ou(n,e))}/**
 * @license
 * Copyright 2023 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const u0=6;class h0{constructor(e){var t,r,i,s;const a=e.customStrengthOptions;this.customStrengthOptions={},this.customStrengthOptions.minPasswordLength=(t=a.minPasswordLength)!==null&&t!==void 0?t:u0,a.maxPasswordLength&&(this.customStrengthOptions.maxPasswordLength=a.maxPasswordLength),a.containsLowercaseCharacter!==void 0&&(this.customStrengthOptions.containsLowercaseLetter=a.containsLowercaseCharacter),a.containsUppercaseCharacter!==void 0&&(this.customStrengthOptions.containsUppercaseLetter=a.containsUppercaseCharacter),a.containsNumericCharacter!==void 0&&(this.customStrengthOptions.containsNumericCharacter=a.containsNumericCharacter),a.containsNonAlphanumericCharacter!==void 0&&(this.customStrengthOptions.containsNonAlphanumericCharacter=a.containsNonAlphanumericCharacter),this.enforcementState=e.enforcementState,this.enforcementState==="ENFORCEMENT_STATE_UNSPECIFIED"&&(this.enforcementState="OFF"),this.allowedNonAlphanumericCharacters=(i=(r=e.allowedNonAlphanumericCharacters)===null||r===void 0?void 0:r.join(""))!==null&&i!==void 0?i:"",this.forceUpgradeOnSignin=(s=e.forceUpgradeOnSignin)!==null&&s!==void 0?s:!1,this.schemaVersion=e.schemaVersion}validatePassword(e){var t,r,i,s,a,c;const u={isValid:!0,passwordPolicy:this};return this.validatePasswordLengthOptions(e,u),this.validatePasswordCharacterOptions(e,u),u.isValid&&(u.isValid=(t=u.meetsMinPasswordLength)!==null&&t!==void 0?t:!0),u.isValid&&(u.isValid=(r=u.meetsMaxPasswordLength)!==null&&r!==void 0?r:!0),u.isValid&&(u.isValid=(i=u.containsLowercaseLetter)!==null&&i!==void 0?i:!0),u.isValid&&(u.isValid=(s=u.containsUppercaseLetter)!==null&&s!==void 0?s:!0),u.isValid&&(u.isValid=(a=u.containsNumericCharacter)!==null&&a!==void 0?a:!0),u.isValid&&(u.isValid=(c=u.containsNonAlphanumericCharacter)!==null&&c!==void 0?c:!0),u}validatePasswordLengthOptions(e,t){const r=this.customStrengthOptions.minPasswordLength,i=this.customStrengthOptions.maxPasswordLength;r&&(t.meetsMinPasswordLength=e.length>=r),i&&(t.meetsMaxPasswordLength=e.length<=i)}validatePasswordCharacterOptions(e,t){this.updatePasswordCharacterOptionsStatuses(t,!1,!1,!1,!1);let r;for(let i=0;i<e.length;i++)r=e.charAt(i),this.updatePasswordCharacterOptionsStatuses(t,r>="a"&&r<="z",r>="A"&&r<="Z",r>="0"&&r<="9",this.allowedNonAlphanumericCharacters.includes(r))}updatePasswordCharacterOptionsStatuses(e,t,r,i,s){this.customStrengthOptions.containsLowercaseLetter&&(e.containsLowercaseLetter||(e.containsLowercaseLetter=t)),this.customStrengthOptions.containsUppercaseLetter&&(e.containsUppercaseLetter||(e.containsUppercaseLetter=r)),this.customStrengthOptions.containsNumericCharacter&&(e.containsNumericCharacter||(e.containsNumericCharacter=i)),this.customStrengthOptions.containsNonAlphanumericCharacter&&(e.containsNonAlphanumericCharacter||(e.containsNonAlphanumericCharacter=s))}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class d0{constructor(e,t,r,i){this.app=e,this.heartbeatServiceProvider=t,this.appCheckServiceProvider=r,this.config=i,this.currentUser=null,this.emulatorConfig=null,this.operations=Promise.resolve(),this.authStateSubscription=new gd(this),this.idTokenSubscription=new gd(this),this.beforeStateQueue=new c0(this),this.redirectUser=null,this.isProactiveRefreshEnabled=!1,this.EXPECTED_PASSWORD_POLICY_SCHEMA_VERSION=1,this._canInitEmulator=!0,this._isInitialized=!1,this._deleted=!1,this._initializationPromise=null,this._popupRedirectResolver=null,this._errorFactory=Np,this._agentRecaptchaConfig=null,this._tenantRecaptchaConfigs={},this._projectPasswordPolicy=null,this._tenantPasswordPolicies={},this._resolvePersistenceManagerAvailable=void 0,this.lastNotifiedUid=void 0,this.languageCode=null,this.tenantId=null,this.settings={appVerificationDisabledForTesting:!1},this.frameworks=[],this.name=e.name,this.clientVersion=i.sdkClientVersion,this._persistenceManagerAvailable=new Promise(s=>this._resolvePersistenceManagerAvailable=s)}_initializeWithPersistence(e,t){return t&&(this._popupRedirectResolver=mr(t)),this._initializationPromise=this.queue(async()=>{var r,i,s;if(!this._deleted&&(this.persistenceManager=await Ki.create(this,e),(r=this._resolvePersistenceManagerAvailable)===null||r===void 0||r.call(this),!this._deleted)){if(!((i=this._popupRedirectResolver)===null||i===void 0)&&i._shouldInitProactively)try{await this._popupRedirectResolver._initialize(this)}catch{}await this.initializeCurrentUser(t),this.lastNotifiedUid=((s=this.currentUser)===null||s===void 0?void 0:s.uid)||null,!this._deleted&&(this._isInitialized=!0)}}),this._initializationPromise}async _onStorageEvent(){if(this._deleted)return;const e=await this.assertedPersistence.getCurrentUser();if(!(!this.currentUser&&!e)){if(this.currentUser&&e&&this.currentUser.uid===e.uid){this._currentUser._assign(e),await this.currentUser.getIdToken();return}await this._updateCurrentUser(e,!0)}}async initializeCurrentUserFromIdToken(e){try{const t=await Fa(this,{idToken:e}),r=await Fn._fromGetAccountInfoResponse(this,t,e);await this.directlySetCurrentUser(r)}catch(t){console.warn("FirebaseServerApp could not login user with provided authIdToken: ",t),await this.directlySetCurrentUser(null)}}async initializeCurrentUser(e){var t;if(Ln(this.app)){const a=this.app.settings.authIdToken;return a?new Promise(c=>{setTimeout(()=>this.initializeCurrentUserFromIdToken(a).then(c,c))}):this.directlySetCurrentUser(null)}const r=await this.assertedPersistence.getCurrentUser();let i=r,s=!1;if(e&&this.config.authDomain){await this.getOrInitRedirectPersistenceManager();const a=(t=this.redirectUser)===null||t===void 0?void 0:t._redirectEventId,c=i==null?void 0:i._redirectEventId,u=await this.tryRedirectSignIn(e);(!a||a===c)&&(u!=null&&u.user)&&(i=u.user,s=!0)}if(!i)return this.directlySetCurrentUser(null);if(!i._redirectEventId){if(s)try{await this.beforeStateQueue.runMiddleware(i)}catch(a){i=r,this._popupRedirectResolver._overrideRedirectResult(this,()=>Promise.reject(a))}return i?this.reloadAndSetCurrentUserOrClear(i):this.directlySetCurrentUser(null)}return le(this._popupRedirectResolver,this,"argument-error"),await this.getOrInitRedirectPersistenceManager(),this.redirectUser&&this.redirectUser._redirectEventId===i._redirectEventId?this.directlySetCurrentUser(i):this.reloadAndSetCurrentUserOrClear(i)}async tryRedirectSignIn(e){let t=null;try{t=await this._popupRedirectResolver._completeRedirectFn(this,e,!0)}catch{await this._setRedirectUser(null)}return t}async reloadAndSetCurrentUserOrClear(e){try{await Ua(e)}catch(t){if((t==null?void 0:t.code)!=="auth/network-request-failed")return this.directlySetCurrentUser(null)}return this.directlySetCurrentUser(e)}useDeviceLanguage(){this.languageCode=Wv()}async _delete(){this._deleted=!0}async updateCurrentUser(e){if(Ln(this.app))return Promise.reject(di(this));const t=e?Ot(e):null;return t&&le(t.auth.config.apiKey===this.config.apiKey,this,"invalid-user-token"),this._updateCurrentUser(t&&t._clone(this))}async _updateCurrentUser(e,t=!1){if(!this._deleted)return e&&le(this.tenantId===e.tenantId,this,"tenant-id-mismatch"),t||await this.beforeStateQueue.runMiddleware(e),this.queue(async()=>{await this.directlySetCurrentUser(e),this.notifyAuthListeners()})}async signOut(){return Ln(this.app)?Promise.reject(di(this)):(await this.beforeStateQueue.runMiddleware(null),(this.redirectPersistenceManager||this._popupRedirectResolver)&&await this._setRedirectUser(null),this._updateCurrentUser(null,!0))}setPersistence(e){return Ln(this.app)?Promise.reject(di(this)):this.queue(async()=>{await this.assertedPersistence.setPersistence(mr(e))})}_getRecaptchaConfig(){return this.tenantId==null?this._agentRecaptchaConfig:this._tenantRecaptchaConfigs[this.tenantId]}async validatePassword(e){this._getPasswordPolicyInternal()||await this._updatePasswordPolicy();const t=this._getPasswordPolicyInternal();return t.schemaVersion!==this.EXPECTED_PASSWORD_POLICY_SCHEMA_VERSION?Promise.reject(this._errorFactory.create("unsupported-password-policy-schema-version",{})):t.validatePassword(e)}_getPasswordPolicyInternal(){return this.tenantId===null?this._projectPasswordPolicy:this._tenantPasswordPolicies[this.tenantId]}async _updatePasswordPolicy(){const e=await l0(this),t=new h0(e);this.tenantId===null?this._projectPasswordPolicy=t:this._tenantPasswordPolicies[this.tenantId]=t}_getPersistenceType(){return this.assertedPersistence.persistence.type}_getPersistence(){return this.assertedPersistence.persistence}_updateErrorMap(e){this._errorFactory=new po("auth","Firebase",e())}onAuthStateChanged(e,t,r){return this.registerStateListener(this.authStateSubscription,e,t,r)}beforeAuthStateChanged(e,t){return this.beforeStateQueue.pushCallback(e,t)}onIdTokenChanged(e,t,r){return this.registerStateListener(this.idTokenSubscription,e,t,r)}authStateReady(){return new Promise((e,t)=>{if(this.currentUser)e();else{const r=this.onAuthStateChanged(()=>{r(),e()},t)}})}async revokeAccessToken(e){if(this.currentUser){const t=await this.currentUser.getIdToken(),r={providerId:"apple.com",tokenType:"ACCESS_TOKEN",token:e,idToken:t};this.tenantId!=null&&(r.tenantId=this.tenantId),await s0(this,r)}}toJSON(){var e;return{apiKey:this.config.apiKey,authDomain:this.config.authDomain,appName:this.name,currentUser:(e=this._currentUser)===null||e===void 0?void 0:e.toJSON()}}async _setRedirectUser(e,t){const r=await this.getOrInitRedirectPersistenceManager(t);return e===null?r.removeCurrentUser():r.setCurrentUser(e)}async getOrInitRedirectPersistenceManager(e){if(!this.redirectPersistenceManager){const t=e&&mr(e)||this._popupRedirectResolver;le(t,this,"argument-error"),this.redirectPersistenceManager=await Ki.create(this,[mr(t._redirectPersistence)],"redirectUser"),this.redirectUser=await this.redirectPersistenceManager.getCurrentUser()}return this.redirectPersistenceManager}async _redirectUserForId(e){var t,r;return this._isInitialized&&await this.queue(async()=>{}),((t=this._currentUser)===null||t===void 0?void 0:t._redirectEventId)===e?this._currentUser:((r=this.redirectUser)===null||r===void 0?void 0:r._redirectEventId)===e?this.redirectUser:null}async _persistUserIfCurrent(e){if(e===this.currentUser)return this.queue(async()=>this.directlySetCurrentUser(e))}_notifyListenersIfCurrent(e){e===this.currentUser&&this.notifyAuthListeners()}_key(){return`${this.config.authDomain}:${this.config.apiKey}:${this.name}`}_startProactiveRefresh(){this.isProactiveRefreshEnabled=!0,this.currentUser&&this._currentUser._startProactiveRefresh()}_stopProactiveRefresh(){this.isProactiveRefreshEnabled=!1,this.currentUser&&this._currentUser._stopProactiveRefresh()}get _currentUser(){return this.currentUser}notifyAuthListeners(){var e,t;if(!this._isInitialized)return;this.idTokenSubscription.next(this.currentUser);const r=(t=(e=this.currentUser)===null||e===void 0?void 0:e.uid)!==null&&t!==void 0?t:null;this.lastNotifiedUid!==r&&(this.lastNotifiedUid=r,this.authStateSubscription.next(this.currentUser))}registerStateListener(e,t,r,i){if(this._deleted)return()=>{};const s=typeof t=="function"?t:t.next.bind(t);let a=!1;const c=this._isInitialized?Promise.resolve():this._initializationPromise;if(le(c,this,"internal-error"),c.then(()=>{a||s(this.currentUser)}),typeof t=="function"){const u=e.addObserver(t,r,i);return()=>{a=!0,u()}}else{const u=e.addObserver(t);return()=>{a=!0,u()}}}async directlySetCurrentUser(e){this.currentUser&&this.currentUser!==e&&this._currentUser._stopProactiveRefresh(),e&&this.isProactiveRefreshEnabled&&e._startProactiveRefresh(),this.currentUser=e,e?await this.assertedPersistence.setCurrentUser(e):await this.assertedPersistence.removeCurrentUser()}queue(e){return this.operations=this.operations.then(e,e),this.operations}get assertedPersistence(){return le(this.persistenceManager,this,"internal-error"),this.persistenceManager}_logFramework(e){!e||this.frameworks.includes(e)||(this.frameworks.push(e),this.frameworks.sort(),this.clientVersion=Gp(this.config.clientPlatform,this._getFrameworks()))}_getFrameworks(){return this.frameworks}async _getAdditionalHeaders(){var e;const t={"X-Client-Version":this.clientVersion};this.app.options.appId&&(t["X-Firebase-gmpid"]=this.app.options.appId);const r=await((e=this.heartbeatServiceProvider.getImmediate({optional:!0}))===null||e===void 0?void 0:e.getHeartbeatsHeader());r&&(t["X-Firebase-Client"]=r);const i=await this._getAppCheckToken();return i&&(t["X-Firebase-AppCheck"]=i),t}async _getAppCheckToken(){var e;if(Ln(this.app)&&this.app.settings.appCheckToken)return this.app.settings.appCheckToken;const t=await((e=this.appCheckServiceProvider.getImmediate({optional:!0}))===null||e===void 0?void 0:e.getToken());return t!=null&&t.error&&$v(`Error while retrieving App Check token: ${t.error}`),t==null?void 0:t.token}}function uc(n){return Ot(n)}class gd{constructor(e){this.auth=e,this.observer=null,this.addObserver=P_(t=>this.observer=t)}get next(){return le(this.observer,this.auth,"internal-error"),this.observer.next.bind(this.observer)}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */let lu={async loadJS(){throw new Error("Unable to load external scripts")},recaptchaV2Script:"",recaptchaEnterpriseScript:"",gapiScript:""};function f0(n){lu=n}function p0(n){return lu.loadJS(n)}function m0(){return lu.gapiScript}function g0(n){return`__${n}${Math.floor(Math.random()*1e6)}`}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function y0(n,e){const t=tu(n,"auth");if(t.isInitialized()){const i=t.getImmediate(),s=t.getOptions();if(vi(s,e??{}))return i;sr(i,"already-initialized")}return t.initialize({options:e})}function _0(n,e){const t=(e==null?void 0:e.persistence)||[],r=(Array.isArray(t)?t:[t]).map(mr);e!=null&&e.errorMap&&n._updateErrorMap(e.errorMap),n._initializeWithPersistence(r,e==null?void 0:e.popupRedirectResolver)}function v0(n,e,t){const r=uc(n);le(/^https?:\/\//.test(e),r,"invalid-emulator-scheme");const i=!1,s=Kp(e),{host:a,port:c}=E0(e),u=c===null?"":`:${c}`,d={url:`${s}//${a}${u}/`},f=Object.freeze({host:a,port:c,protocol:s.replace(":",""),options:Object.freeze({disableWarnings:i})});if(!r._canInitEmulator){le(r.config.emulator&&r.emulatorConfig,r,"emulator-config-failed"),le(vi(d,r.config.emulator)&&vi(f,r.emulatorConfig),r,"emulator-config-failed");return}r.config.emulator=d,r.emulatorConfig=f,r.settings.appVerificationDisabledForTesting=!0,ls(a)?(Ap(`${s}//${a}${u}`),bp("Auth",!0)):T0()}function Kp(n){const e=n.indexOf(":");return e<0?"":n.substr(0,e+1)}function E0(n){const e=Kp(n),t=/(\/\/)?([^?#/]+)/.exec(n.substr(e.length));if(!t)return{host:"",port:null};const r=t[2].split("@").pop()||"",i=/^(\[[^\]]+\])(:|$)/.exec(r);if(i){const s=i[1];return{host:s,port:yd(r.substr(s.length+1))}}else{const[s,a]=r.split(":");return{host:s,port:yd(a)}}}function yd(n){if(!n)return null;const e=Number(n);return isNaN(e)?null:e}function T0(){function n(){const e=document.createElement("p"),t=e.style;e.innerText="Running in emulator mode. Do not use with production credentials.",t.position="fixed",t.width="100%",t.backgroundColor="#ffffff",t.border=".1em solid #000000",t.color="#b50000",t.bottom="0px",t.left="0px",t.margin="0px",t.zIndex="10000",t.textAlign="center",e.classList.add("firebase-emulator-warning"),document.body.appendChild(e)}typeof console<"u"&&typeof console.info=="function"&&console.info("WARNING: You are using the Auth Emulator, which is intended for local testing only.  Do not use with production credentials."),typeof window<"u"&&typeof document<"u"&&(document.readyState==="loading"?window.addEventListener("DOMContentLoaded",n):n())}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Qp{constructor(e,t){this.providerId=e,this.signInMethod=t}toJSON(){return pr("not implemented")}_getIdTokenResponse(e){return pr("not implemented")}_linkToIdToken(e,t){return pr("not implemented")}_getReauthenticationResolver(e){return pr("not implemented")}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Qi(n,e){return Yv(n,"POST","/v1/accounts:signInWithIdp",ou(n,e))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const w0="http://localhost";class Ti extends Qp{constructor(){super(...arguments),this.pendingToken=null}static _fromParams(e){const t=new Ti(e.providerId,e.signInMethod);return e.idToken||e.accessToken?(e.idToken&&(t.idToken=e.idToken),e.accessToken&&(t.accessToken=e.accessToken),e.nonce&&!e.pendingToken&&(t.nonce=e.nonce),e.pendingToken&&(t.pendingToken=e.pendingToken)):e.oauthToken&&e.oauthTokenSecret?(t.accessToken=e.oauthToken,t.secret=e.oauthTokenSecret):sr("argument-error"),t}toJSON(){return{idToken:this.idToken,accessToken:this.accessToken,secret:this.secret,nonce:this.nonce,pendingToken:this.pendingToken,providerId:this.providerId,signInMethod:this.signInMethod}}static fromJSON(e){const t=typeof e=="string"?JSON.parse(e):e,{providerId:r,signInMethod:i}=t,s=nu(t,["providerId","signInMethod"]);if(!r||!i)return null;const a=new Ti(r,i);return a.idToken=s.idToken||void 0,a.accessToken=s.accessToken||void 0,a.secret=s.secret,a.nonce=s.nonce,a.pendingToken=s.pendingToken||null,a}_getIdTokenResponse(e){const t=this.buildRequest();return Qi(e,t)}_linkToIdToken(e,t){const r=this.buildRequest();return r.idToken=t,Qi(e,r)}_getReauthenticationResolver(e){const t=this.buildRequest();return t.autoCreate=!1,Qi(e,t)}buildRequest(){const e={requestUri:w0,returnSecureToken:!0};if(this.pendingToken)e.pendingToken=this.pendingToken;else{const t={};this.idToken&&(t.id_token=this.idToken),this.accessToken&&(t.access_token=this.accessToken),this.secret&&(t.oauth_token_secret=this.secret),t.providerId=this.providerId,this.nonce&&!this.pendingToken&&(t.nonce=this.nonce),e.postBody=mo(t)}return e}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class uu{constructor(e){this.providerId=e,this.defaultLanguageCode=null,this.customParameters={}}setDefaultLanguage(e){this.defaultLanguageCode=e}setCustomParameters(e){return this.customParameters=e,this}getCustomParameters(){return this.customParameters}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class yo extends uu{constructor(){super(...arguments),this.scopes=[]}addScope(e){return this.scopes.includes(e)||this.scopes.push(e),this}getScopes(){return[...this.scopes]}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Pr extends yo{constructor(){super("facebook.com")}static credential(e){return Ti._fromParams({providerId:Pr.PROVIDER_ID,signInMethod:Pr.FACEBOOK_SIGN_IN_METHOD,accessToken:e})}static credentialFromResult(e){return Pr.credentialFromTaggedObject(e)}static credentialFromError(e){return Pr.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e||!("oauthAccessToken"in e)||!e.oauthAccessToken)return null;try{return Pr.credential(e.oauthAccessToken)}catch{return null}}}Pr.FACEBOOK_SIGN_IN_METHOD="facebook.com";Pr.PROVIDER_ID="facebook.com";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class dr extends yo{constructor(){super("google.com"),this.addScope("profile")}static credential(e,t){return Ti._fromParams({providerId:dr.PROVIDER_ID,signInMethod:dr.GOOGLE_SIGN_IN_METHOD,idToken:e,accessToken:t})}static credentialFromResult(e){return dr.credentialFromTaggedObject(e)}static credentialFromError(e){return dr.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e)return null;const{oauthIdToken:t,oauthAccessToken:r}=e;if(!t&&!r)return null;try{return dr.credential(t,r)}catch{return null}}}dr.GOOGLE_SIGN_IN_METHOD="google.com";dr.PROVIDER_ID="google.com";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Cr extends yo{constructor(){super("github.com")}static credential(e){return Ti._fromParams({providerId:Cr.PROVIDER_ID,signInMethod:Cr.GITHUB_SIGN_IN_METHOD,accessToken:e})}static credentialFromResult(e){return Cr.credentialFromTaggedObject(e)}static credentialFromError(e){return Cr.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e||!("oauthAccessToken"in e)||!e.oauthAccessToken)return null;try{return Cr.credential(e.oauthAccessToken)}catch{return null}}}Cr.GITHUB_SIGN_IN_METHOD="github.com";Cr.PROVIDER_ID="github.com";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class kr extends yo{constructor(){super("twitter.com")}static credential(e,t){return Ti._fromParams({providerId:kr.PROVIDER_ID,signInMethod:kr.TWITTER_SIGN_IN_METHOD,oauthToken:e,oauthTokenSecret:t})}static credentialFromResult(e){return kr.credentialFromTaggedObject(e)}static credentialFromError(e){return kr.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e)return null;const{oauthAccessToken:t,oauthTokenSecret:r}=e;if(!t||!r)return null;try{return kr.credential(t,r)}catch{return null}}}kr.TWITTER_SIGN_IN_METHOD="twitter.com";kr.PROVIDER_ID="twitter.com";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class ns{constructor(e){this.user=e.user,this.providerId=e.providerId,this._tokenResponse=e._tokenResponse,this.operationType=e.operationType}static async _fromIdTokenResponse(e,t,r,i=!1){const s=await Fn._fromIdTokenResponse(e,r,i),a=_d(r);return new ns({user:s,providerId:a,_tokenResponse:r,operationType:t})}static async _forOperation(e,t,r){await e._updateTokensIfNecessary(r,!0);const i=_d(r);return new ns({user:e,providerId:i,_tokenResponse:r,operationType:t})}}function _d(n){return n.providerId?n.providerId:"phoneNumber"in n?"phone":null}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ba extends wr{constructor(e,t,r,i){var s;super(t.code,t.message),this.operationType=r,this.user=i,Object.setPrototypeOf(this,Ba.prototype),this.customData={appName:e.name,tenantId:(s=e.tenantId)!==null&&s!==void 0?s:void 0,_serverResponse:t.customData._serverResponse,operationType:r}}static _fromErrorAndOperation(e,t,r,i){return new Ba(e,t,r,i)}}function Yp(n,e,t,r){return(e==="reauthenticate"?t._getReauthenticationResolver(n):t._getIdTokenResponse(n)).catch(s=>{throw s.code==="auth/multi-factor-auth-required"?Ba._fromErrorAndOperation(n,s,e,r):s})}async function I0(n,e,t=!1){const r=await so(n,e._linkToIdToken(n.auth,await n.getIdToken()),t);return ns._forOperation(n,"link",r)}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function A0(n,e,t=!1){const{auth:r}=n;if(Ln(r.app))return Promise.reject(di(r));const i="reauthenticate";try{const s=await so(n,Yp(r,i,e,n),t);le(s.idToken,r,"internal-error");const a=au(s.idToken);le(a,r,"internal-error");const{sub:c}=a;return le(n.uid===c,r,"user-mismatch"),ns._forOperation(n,i,s)}catch(s){throw(s==null?void 0:s.code)==="auth/user-not-found"&&sr(r,"user-mismatch"),s}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function b0(n,e,t=!1){if(Ln(n.app))return Promise.reject(di(n));const r="signIn",i=await Yp(n,r,e),s=await ns._fromIdTokenResponse(n,r,i);return t||await n._updateCurrentUser(s.user),s}function S0(n,e,t,r){return Ot(n).onIdTokenChanged(e,t,r)}function R0(n,e,t){return Ot(n).beforeAuthStateChanged(e,t)}function P0(n,e,t,r){return Ot(n).onAuthStateChanged(e,t,r)}function C0(n){return Ot(n).signOut()}const qa="__sak";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Xp{constructor(e,t){this.storageRetriever=e,this.type=t}_isAvailable(){try{return this.storage?(this.storage.setItem(qa,"1"),this.storage.removeItem(qa),Promise.resolve(!0)):Promise.resolve(!1)}catch{return Promise.resolve(!1)}}_set(e,t){return this.storage.setItem(e,JSON.stringify(t)),Promise.resolve()}_get(e){const t=this.storage.getItem(e);return Promise.resolve(t?JSON.parse(t):null)}_remove(e){return this.storage.removeItem(e),Promise.resolve()}get storage(){return this.storageRetriever()}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const k0=1e3,D0=10;class Jp extends Xp{constructor(){super(()=>window.localStorage,"LOCAL"),this.boundEventHandler=(e,t)=>this.onStorageEvent(e,t),this.listeners={},this.localCache={},this.pollTimer=null,this.fallbackToPolling=Wp(),this._shouldAllowMigration=!0}forAllChangedKeys(e){for(const t of Object.keys(this.listeners)){const r=this.storage.getItem(t),i=this.localCache[t];r!==i&&e(t,i,r)}}onStorageEvent(e,t=!1){if(!e.key){this.forAllChangedKeys((a,c,u)=>{this.notifyListeners(a,u)});return}const r=e.key;t?this.detachListener():this.stopPolling();const i=()=>{const a=this.storage.getItem(r);!t&&this.localCache[r]===a||this.notifyListeners(r,a)},s=this.storage.getItem(r);a0()&&s!==e.newValue&&e.newValue!==e.oldValue?setTimeout(i,D0):i()}notifyListeners(e,t){this.localCache[e]=t;const r=this.listeners[e];if(r)for(const i of Array.from(r))i(t&&JSON.parse(t))}startPolling(){this.stopPolling(),this.pollTimer=setInterval(()=>{this.forAllChangedKeys((e,t,r)=>{this.onStorageEvent(new StorageEvent("storage",{key:e,oldValue:t,newValue:r}),!0)})},k0)}stopPolling(){this.pollTimer&&(clearInterval(this.pollTimer),this.pollTimer=null)}attachListener(){window.addEventListener("storage",this.boundEventHandler)}detachListener(){window.removeEventListener("storage",this.boundEventHandler)}_addListener(e,t){Object.keys(this.listeners).length===0&&(this.fallbackToPolling?this.startPolling():this.attachListener()),this.listeners[e]||(this.listeners[e]=new Set,this.localCache[e]=this.storage.getItem(e)),this.listeners[e].add(t)}_removeListener(e,t){this.listeners[e]&&(this.listeners[e].delete(t),this.listeners[e].size===0&&delete this.listeners[e]),Object.keys(this.listeners).length===0&&(this.detachListener(),this.stopPolling())}async _set(e,t){await super._set(e,t),this.localCache[e]=JSON.stringify(t)}async _get(e){const t=await super._get(e);return this.localCache[e]=JSON.stringify(t),t}async _remove(e){await super._remove(e),delete this.localCache[e]}}Jp.type="LOCAL";const x0=Jp;/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Zp extends Xp{constructor(){super(()=>window.sessionStorage,"SESSION")}_addListener(e,t){}_removeListener(e,t){}}Zp.type="SESSION";const em=Zp;/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function N0(n){return Promise.all(n.map(async e=>{try{return{fulfilled:!0,value:await e}}catch(t){return{fulfilled:!1,reason:t}}}))}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class hc{constructor(e){this.eventTarget=e,this.handlersMap={},this.boundEventHandler=this.handleEvent.bind(this)}static _getInstance(e){const t=this.receivers.find(i=>i.isListeningto(e));if(t)return t;const r=new hc(e);return this.receivers.push(r),r}isListeningto(e){return this.eventTarget===e}async handleEvent(e){const t=e,{eventId:r,eventType:i,data:s}=t.data,a=this.handlersMap[i];if(!(a!=null&&a.size))return;t.ports[0].postMessage({status:"ack",eventId:r,eventType:i});const c=Array.from(a).map(async d=>d(t.origin,s)),u=await N0(c);t.ports[0].postMessage({status:"done",eventId:r,eventType:i,response:u})}_subscribe(e,t){Object.keys(this.handlersMap).length===0&&this.eventTarget.addEventListener("message",this.boundEventHandler),this.handlersMap[e]||(this.handlersMap[e]=new Set),this.handlersMap[e].add(t)}_unsubscribe(e,t){this.handlersMap[e]&&t&&this.handlersMap[e].delete(t),(!t||this.handlersMap[e].size===0)&&delete this.handlersMap[e],Object.keys(this.handlersMap).length===0&&this.eventTarget.removeEventListener("message",this.boundEventHandler)}}hc.receivers=[];/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function hu(n="",e=10){let t="";for(let r=0;r<e;r++)t+=Math.floor(Math.random()*10);return n+t}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class M0{constructor(e){this.target=e,this.handlers=new Set}removeMessageHandler(e){e.messageChannel&&(e.messageChannel.port1.removeEventListener("message",e.onMessage),e.messageChannel.port1.close()),this.handlers.delete(e)}async _send(e,t,r=50){const i=typeof MessageChannel<"u"?new MessageChannel:null;if(!i)throw new Error("connection_unavailable");let s,a;return new Promise((c,u)=>{const d=hu("",20);i.port1.start();const f=setTimeout(()=>{u(new Error("unsupported_event"))},r);a={messageChannel:i,onMessage(g){const m=g;if(m.data.eventId===d)switch(m.data.status){case"ack":clearTimeout(f),s=setTimeout(()=>{u(new Error("timeout"))},3e3);break;case"done":clearTimeout(s),c(m.data.response);break;default:clearTimeout(f),clearTimeout(s),u(new Error("invalid_response"));break}}},this.handlers.add(a),i.port1.addEventListener("message",a.onMessage),this.target.postMessage({eventType:e,eventId:d,data:t},[i.port2])}).finally(()=>{a&&this.removeMessageHandler(a)})}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Xn(){return window}function V0(n){Xn().location.href=n}/**
 * @license
 * Copyright 2020 Google LLC.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function tm(){return typeof Xn().WorkerGlobalScope<"u"&&typeof Xn().importScripts=="function"}async function O0(){if(!(navigator!=null&&navigator.serviceWorker))return null;try{return(await navigator.serviceWorker.ready).active}catch{return null}}function L0(){var n;return((n=navigator==null?void 0:navigator.serviceWorker)===null||n===void 0?void 0:n.controller)||null}function F0(){return tm()?self:null}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const nm="firebaseLocalStorageDb",U0=1,$a="firebaseLocalStorage",rm="fbase_key";class _o{constructor(e){this.request=e}toPromise(){return new Promise((e,t)=>{this.request.addEventListener("success",()=>{e(this.request.result)}),this.request.addEventListener("error",()=>{t(this.request.error)})})}}function dc(n,e){return n.transaction([$a],e?"readwrite":"readonly").objectStore($a)}function B0(){const n=indexedDB.deleteDatabase(nm);return new _o(n).toPromise()}function Al(){const n=indexedDB.open(nm,U0);return new Promise((e,t)=>{n.addEventListener("error",()=>{t(n.error)}),n.addEventListener("upgradeneeded",()=>{const r=n.result;try{r.createObjectStore($a,{keyPath:rm})}catch(i){t(i)}}),n.addEventListener("success",async()=>{const r=n.result;r.objectStoreNames.contains($a)?e(r):(r.close(),await B0(),e(await Al()))})})}async function vd(n,e,t){const r=dc(n,!0).put({[rm]:e,value:t});return new _o(r).toPromise()}async function q0(n,e){const t=dc(n,!1).get(e),r=await new _o(t).toPromise();return r===void 0?null:r.value}function Ed(n,e){const t=dc(n,!0).delete(e);return new _o(t).toPromise()}const $0=800,z0=3;class im{constructor(){this.type="LOCAL",this._shouldAllowMigration=!0,this.listeners={},this.localCache={},this.pollTimer=null,this.pendingWrites=0,this.receiver=null,this.sender=null,this.serviceWorkerReceiverAvailable=!1,this.activeServiceWorker=null,this._workerInitializationPromise=this.initializeServiceWorkerMessaging().then(()=>{},()=>{})}async _openDb(){return this.db?this.db:(this.db=await Al(),this.db)}async _withRetries(e){let t=0;for(;;)try{const r=await this._openDb();return await e(r)}catch(r){if(t++>z0)throw r;this.db&&(this.db.close(),this.db=void 0)}}async initializeServiceWorkerMessaging(){return tm()?this.initializeReceiver():this.initializeSender()}async initializeReceiver(){this.receiver=hc._getInstance(F0()),this.receiver._subscribe("keyChanged",async(e,t)=>({keyProcessed:(await this._poll()).includes(t.key)})),this.receiver._subscribe("ping",async(e,t)=>["keyChanged"])}async initializeSender(){var e,t;if(this.activeServiceWorker=await O0(),!this.activeServiceWorker)return;this.sender=new M0(this.activeServiceWorker);const r=await this.sender._send("ping",{},800);r&&!((e=r[0])===null||e===void 0)&&e.fulfilled&&!((t=r[0])===null||t===void 0)&&t.value.includes("keyChanged")&&(this.serviceWorkerReceiverAvailable=!0)}async notifyServiceWorker(e){if(!(!this.sender||!this.activeServiceWorker||L0()!==this.activeServiceWorker))try{await this.sender._send("keyChanged",{key:e},this.serviceWorkerReceiverAvailable?800:50)}catch{}}async _isAvailable(){try{if(!indexedDB)return!1;const e=await Al();return await vd(e,qa,"1"),await Ed(e,qa),!0}catch{}return!1}async _withPendingWrite(e){this.pendingWrites++;try{await e()}finally{this.pendingWrites--}}async _set(e,t){return this._withPendingWrite(async()=>(await this._withRetries(r=>vd(r,e,t)),this.localCache[e]=t,this.notifyServiceWorker(e)))}async _get(e){const t=await this._withRetries(r=>q0(r,e));return this.localCache[e]=t,t}async _remove(e){return this._withPendingWrite(async()=>(await this._withRetries(t=>Ed(t,e)),delete this.localCache[e],this.notifyServiceWorker(e)))}async _poll(){const e=await this._withRetries(i=>{const s=dc(i,!1).getAll();return new _o(s).toPromise()});if(!e)return[];if(this.pendingWrites!==0)return[];const t=[],r=new Set;if(e.length!==0)for(const{fbase_key:i,value:s}of e)r.add(i),JSON.stringify(this.localCache[i])!==JSON.stringify(s)&&(this.notifyListeners(i,s),t.push(i));for(const i of Object.keys(this.localCache))this.localCache[i]&&!r.has(i)&&(this.notifyListeners(i,null),t.push(i));return t}notifyListeners(e,t){this.localCache[e]=t;const r=this.listeners[e];if(r)for(const i of Array.from(r))i(t)}startPolling(){this.stopPolling(),this.pollTimer=setInterval(async()=>this._poll(),$0)}stopPolling(){this.pollTimer&&(clearInterval(this.pollTimer),this.pollTimer=null)}_addListener(e,t){Object.keys(this.listeners).length===0&&this.startPolling(),this.listeners[e]||(this.listeners[e]=new Set,this._get(e)),this.listeners[e].add(t)}_removeListener(e,t){this.listeners[e]&&(this.listeners[e].delete(t),this.listeners[e].size===0&&delete this.listeners[e]),Object.keys(this.listeners).length===0&&this.stopPolling()}}im.type="LOCAL";const j0=im;new go(3e4,6e4);/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function sm(n,e){return e?mr(e):(le(n._popupRedirectResolver,n,"argument-error"),n._popupRedirectResolver)}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class du extends Qp{constructor(e){super("custom","custom"),this.params=e}_getIdTokenResponse(e){return Qi(e,this._buildIdpRequest())}_linkToIdToken(e,t){return Qi(e,this._buildIdpRequest(t))}_getReauthenticationResolver(e){return Qi(e,this._buildIdpRequest())}_buildIdpRequest(e){const t={requestUri:this.params.requestUri,sessionId:this.params.sessionId,postBody:this.params.postBody,tenantId:this.params.tenantId,pendingToken:this.params.pendingToken,returnSecureToken:!0,returnIdpCredential:!0};return e&&(t.idToken=e),t}}function H0(n){return b0(n.auth,new du(n),n.bypassAuthState)}function W0(n){const{auth:e,user:t}=n;return le(t,e,"internal-error"),A0(t,new du(n),n.bypassAuthState)}async function G0(n){const{auth:e,user:t}=n;return le(t,e,"internal-error"),I0(t,new du(n),n.bypassAuthState)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class om{constructor(e,t,r,i,s=!1){this.auth=e,this.resolver=r,this.user=i,this.bypassAuthState=s,this.pendingPromise=null,this.eventManager=null,this.filter=Array.isArray(t)?t:[t]}execute(){return new Promise(async(e,t)=>{this.pendingPromise={resolve:e,reject:t};try{this.eventManager=await this.resolver._initialize(this.auth),await this.onExecution(),this.eventManager.registerConsumer(this)}catch(r){this.reject(r)}})}async onAuthEvent(e){const{urlResponse:t,sessionId:r,postBody:i,tenantId:s,error:a,type:c}=e;if(a){this.reject(a);return}const u={auth:this.auth,requestUri:t,sessionId:r,tenantId:s||void 0,postBody:i||void 0,user:this.user,bypassAuthState:this.bypassAuthState};try{this.resolve(await this.getIdpTask(c)(u))}catch(d){this.reject(d)}}onError(e){this.reject(e)}getIdpTask(e){switch(e){case"signInViaPopup":case"signInViaRedirect":return H0;case"linkViaPopup":case"linkViaRedirect":return G0;case"reauthViaPopup":case"reauthViaRedirect":return W0;default:sr(this.auth,"internal-error")}}resolve(e){vr(this.pendingPromise,"Pending promise was never set"),this.pendingPromise.resolve(e),this.unregisterAndCleanUp()}reject(e){vr(this.pendingPromise,"Pending promise was never set"),this.pendingPromise.reject(e),this.unregisterAndCleanUp()}unregisterAndCleanUp(){this.eventManager&&this.eventManager.unregisterConsumer(this),this.pendingPromise=null,this.cleanUp()}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const K0=new go(2e3,1e4);async function Q0(n,e,t){if(Ln(n.app))return Promise.reject(qn(n,"operation-not-supported-in-this-environment"));const r=uc(n);zv(n,e,uu);const i=sm(r,t);return new oi(r,"signInViaPopup",e,i).executeNotNull()}class oi extends om{constructor(e,t,r,i,s){super(e,t,i,s),this.provider=r,this.authWindow=null,this.pollId=null,oi.currentPopupAction&&oi.currentPopupAction.cancel(),oi.currentPopupAction=this}async executeNotNull(){const e=await this.execute();return le(e,this.auth,"internal-error"),e}async onExecution(){vr(this.filter.length===1,"Popup operations only handle one event");const e=hu();this.authWindow=await this.resolver._openPopup(this.auth,this.provider,this.filter[0],e),this.authWindow.associatedEvent=e,this.resolver._originValidation(this.auth).catch(t=>{this.reject(t)}),this.resolver._isIframeWebStorageSupported(this.auth,t=>{t||this.reject(qn(this.auth,"web-storage-unsupported"))}),this.pollUserCancellation()}get eventId(){var e;return((e=this.authWindow)===null||e===void 0?void 0:e.associatedEvent)||null}cancel(){this.reject(qn(this.auth,"cancelled-popup-request"))}cleanUp(){this.authWindow&&this.authWindow.close(),this.pollId&&window.clearTimeout(this.pollId),this.authWindow=null,this.pollId=null,oi.currentPopupAction=null}pollUserCancellation(){const e=()=>{var t,r;if(!((r=(t=this.authWindow)===null||t===void 0?void 0:t.window)===null||r===void 0)&&r.closed){this.pollId=window.setTimeout(()=>{this.pollId=null,this.reject(qn(this.auth,"popup-closed-by-user"))},8e3);return}this.pollId=window.setTimeout(e,K0.get())};e()}}oi.currentPopupAction=null;/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Y0="pendingRedirect",ya=new Map;class X0 extends om{constructor(e,t,r=!1){super(e,["signInViaRedirect","linkViaRedirect","reauthViaRedirect","unknown"],t,void 0,r),this.eventId=null}async execute(){let e=ya.get(this.auth._key());if(!e){try{const r=await J0(this.resolver,this.auth)?await super.execute():null;e=()=>Promise.resolve(r)}catch(t){e=()=>Promise.reject(t)}ya.set(this.auth._key(),e)}return this.bypassAuthState||ya.set(this.auth._key(),()=>Promise.resolve(null)),e()}async onAuthEvent(e){if(e.type==="signInViaRedirect")return super.onAuthEvent(e);if(e.type==="unknown"){this.resolve(null);return}if(e.eventId){const t=await this.auth._redirectUserForId(e.eventId);if(t)return this.user=t,super.onAuthEvent(e);this.resolve(null)}}async onExecution(){}cleanUp(){}}async function J0(n,e){const t=tE(e),r=eE(n);if(!await r._isAvailable())return!1;const i=await r._get(t)==="true";return await r._remove(t),i}function Z0(n,e){ya.set(n._key(),e)}function eE(n){return mr(n._redirectPersistence)}function tE(n){return ga(Y0,n.config.apiKey,n.name)}async function nE(n,e,t=!1){if(Ln(n.app))return Promise.reject(di(n));const r=uc(n),i=sm(r,e),a=await new X0(r,i,t).execute();return a&&!t&&(delete a.user._redirectEventId,await r._persistUserIfCurrent(a.user),await r._setRedirectUser(null,e)),a}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const rE=600*1e3;class iE{constructor(e){this.auth=e,this.cachedEventUids=new Set,this.consumers=new Set,this.queuedRedirectEvent=null,this.hasHandledPotentialRedirect=!1,this.lastProcessedEventTime=Date.now()}registerConsumer(e){this.consumers.add(e),this.queuedRedirectEvent&&this.isEventForConsumer(this.queuedRedirectEvent,e)&&(this.sendToConsumer(this.queuedRedirectEvent,e),this.saveEventToCache(this.queuedRedirectEvent),this.queuedRedirectEvent=null)}unregisterConsumer(e){this.consumers.delete(e)}onEvent(e){if(this.hasEventBeenHandled(e))return!1;let t=!1;return this.consumers.forEach(r=>{this.isEventForConsumer(e,r)&&(t=!0,this.sendToConsumer(e,r),this.saveEventToCache(e))}),this.hasHandledPotentialRedirect||!sE(e)||(this.hasHandledPotentialRedirect=!0,t||(this.queuedRedirectEvent=e,t=!0)),t}sendToConsumer(e,t){var r;if(e.error&&!am(e)){const i=((r=e.error.code)===null||r===void 0?void 0:r.split("auth/")[1])||"internal-error";t.onError(qn(this.auth,i))}else t.onAuthEvent(e)}isEventForConsumer(e,t){const r=t.eventId===null||!!e.eventId&&e.eventId===t.eventId;return t.filter.includes(e.type)&&r}hasEventBeenHandled(e){return Date.now()-this.lastProcessedEventTime>=rE&&this.cachedEventUids.clear(),this.cachedEventUids.has(Td(e))}saveEventToCache(e){this.cachedEventUids.add(Td(e)),this.lastProcessedEventTime=Date.now()}}function Td(n){return[n.type,n.eventId,n.sessionId,n.tenantId].filter(e=>e).join("-")}function am({type:n,error:e}){return n==="unknown"&&(e==null?void 0:e.code)==="auth/no-auth-event"}function sE(n){switch(n.type){case"signInViaRedirect":case"linkViaRedirect":case"reauthViaRedirect":return!0;case"unknown":return am(n);default:return!1}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function oE(n,e={}){return hs(n,"GET","/v1/projects",e)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const aE=/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/,cE=/^https?/;async function lE(n){if(n.config.emulator)return;const{authorizedDomains:e}=await oE(n);for(const t of e)try{if(uE(t))return}catch{}sr(n,"unauthorized-domain")}function uE(n){const e=wl(),{protocol:t,hostname:r}=new URL(e);if(n.startsWith("chrome-extension://")){const a=new URL(n);return a.hostname===""&&r===""?t==="chrome-extension:"&&n.replace("chrome-extension://","")===e.replace("chrome-extension://",""):t==="chrome-extension:"&&a.hostname===r}if(!cE.test(t))return!1;if(aE.test(n))return r===n;const i=n.replace(/\./g,"\\.");return new RegExp("^(.+\\."+i+"|"+i+")$","i").test(r)}/**
 * @license
 * Copyright 2020 Google LLC.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const hE=new go(3e4,6e4);function wd(){const n=Xn().___jsl;if(n!=null&&n.H){for(const e of Object.keys(n.H))if(n.H[e].r=n.H[e].r||[],n.H[e].L=n.H[e].L||[],n.H[e].r=[...n.H[e].L],n.CP)for(let t=0;t<n.CP.length;t++)n.CP[t]=null}}function dE(n){return new Promise((e,t)=>{var r,i,s;function a(){wd(),gapi.load("gapi.iframes",{callback:()=>{e(gapi.iframes.getContext())},ontimeout:()=>{wd(),t(qn(n,"network-request-failed"))},timeout:hE.get()})}if(!((i=(r=Xn().gapi)===null||r===void 0?void 0:r.iframes)===null||i===void 0)&&i.Iframe)e(gapi.iframes.getContext());else if(!((s=Xn().gapi)===null||s===void 0)&&s.load)a();else{const c=g0("iframefcb");return Xn()[c]=()=>{gapi.load?a():t(qn(n,"network-request-failed"))},p0(`${m0()}?onload=${c}`).catch(u=>t(u))}}).catch(e=>{throw _a=null,e})}let _a=null;function fE(n){return _a=_a||dE(n),_a}/**
 * @license
 * Copyright 2020 Google LLC.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const pE=new go(5e3,15e3),mE="__/auth/iframe",gE="emulator/auth/iframe",yE={style:{position:"absolute",top:"-100px",width:"1px",height:"1px"},"aria-hidden":"true",tabindex:"-1"},_E=new Map([["identitytoolkit.googleapis.com","p"],["staging-identitytoolkit.sandbox.googleapis.com","s"],["test-identitytoolkit.sandbox.googleapis.com","t"]]);function vE(n){const e=n.config;le(e.authDomain,n,"auth-domain-config-required");const t=e.emulator?su(e,gE):`https://${n.config.authDomain}/${mE}`,r={apiKey:e.apiKey,appName:n.name,v:us},i=_E.get(n.config.apiHost);i&&(r.eid=i);const s=n._getFrameworks();return s.length&&(r.fw=s.join(",")),`${t}?${mo(r).slice(1)}`}async function EE(n){const e=await fE(n),t=Xn().gapi;return le(t,n,"internal-error"),e.open({where:document.body,url:vE(n),messageHandlersFilter:t.iframes.CROSS_ORIGIN_IFRAMES_FILTER,attributes:yE,dontclear:!0},r=>new Promise(async(i,s)=>{await r.restyle({setHideOnLeave:!1});const a=qn(n,"network-request-failed"),c=Xn().setTimeout(()=>{s(a)},pE.get());function u(){Xn().clearTimeout(c),i(r)}r.ping(u).then(u,()=>{s(a)})}))}/**
 * @license
 * Copyright 2020 Google LLC.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const TE={location:"yes",resizable:"yes",statusbar:"yes",toolbar:"no"},wE=500,IE=600,AE="_blank",bE="http://localhost";class Id{constructor(e){this.window=e,this.associatedEvent=null}close(){if(this.window)try{this.window.close()}catch{}}}function SE(n,e,t,r=wE,i=IE){const s=Math.max((window.screen.availHeight-i)/2,0).toString(),a=Math.max((window.screen.availWidth-r)/2,0).toString();let c="";const u=Object.assign(Object.assign({},TE),{width:r.toString(),height:i.toString(),top:s,left:a}),d=rn().toLowerCase();t&&(c=qp(d)?AE:t),Up(d)&&(e=e||bE,u.scrollbars="yes");const f=Object.entries(u).reduce((m,[E,R])=>`${m}${E}=${R},`,"");if(o0(d)&&c!=="_self")return RE(e||"",c),new Id(null);const g=window.open(e||"",c,f);le(g,n,"popup-blocked");try{g.focus()}catch{}return new Id(g)}function RE(n,e){const t=document.createElement("a");t.href=n,t.target=e;const r=document.createEvent("MouseEvent");r.initMouseEvent("click",!0,!0,window,1,0,0,0,0,!1,!1,!1,!1,1,null),t.dispatchEvent(r)}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const PE="__/auth/handler",CE="emulator/auth/handler",kE=encodeURIComponent("fac");async function Ad(n,e,t,r,i,s){le(n.config.authDomain,n,"auth-domain-config-required"),le(n.config.apiKey,n,"invalid-api-key");const a={apiKey:n.config.apiKey,appName:n.name,authType:t,redirectUrl:r,v:us,eventId:i};if(e instanceof uu){e.setDefaultLanguage(n.languageCode),a.providerId=e.providerId||"",R_(e.getCustomParameters())||(a.customParameters=JSON.stringify(e.getCustomParameters()));for(const[f,g]of Object.entries({}))a[f]=g}if(e instanceof yo){const f=e.getScopes().filter(g=>g!=="");f.length>0&&(a.scopes=f.join(","))}n.tenantId&&(a.tid=n.tenantId);const c=a;for(const f of Object.keys(c))c[f]===void 0&&delete c[f];const u=await n._getAppCheckToken(),d=u?`#${kE}=${encodeURIComponent(u)}`:"";return`${DE(n)}?${mo(c).slice(1)}${d}`}function DE({config:n}){return n.emulator?su(n,CE):`https://${n.authDomain}/${PE}`}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const el="webStorageSupport";class xE{constructor(){this.eventManagers={},this.iframes={},this.originValidationPromises={},this._redirectPersistence=em,this._completeRedirectFn=nE,this._overrideRedirectResult=Z0}async _openPopup(e,t,r,i){var s;vr((s=this.eventManagers[e._key()])===null||s===void 0?void 0:s.manager,"_initialize() not called before _openPopup()");const a=await Ad(e,t,r,wl(),i);return SE(e,a,hu())}async _openRedirect(e,t,r,i){await this._originValidation(e);const s=await Ad(e,t,r,wl(),i);return V0(s),new Promise(()=>{})}_initialize(e){const t=e._key();if(this.eventManagers[t]){const{manager:i,promise:s}=this.eventManagers[t];return i?Promise.resolve(i):(vr(s,"If manager is not set, promise should be"),s)}const r=this.initAndGetManager(e);return this.eventManagers[t]={promise:r},r.catch(()=>{delete this.eventManagers[t]}),r}async initAndGetManager(e){const t=await EE(e),r=new iE(e);return t.register("authEvent",i=>(le(i==null?void 0:i.authEvent,e,"invalid-auth-event"),{status:r.onEvent(i.authEvent)?"ACK":"ERROR"}),gapi.iframes.CROSS_ORIGIN_IFRAMES_FILTER),this.eventManagers[e._key()]={manager:r},this.iframes[e._key()]=t,r}_isIframeWebStorageSupported(e,t){this.iframes[e._key()].send(el,{type:el},i=>{var s;const a=(s=i==null?void 0:i[0])===null||s===void 0?void 0:s[el];a!==void 0&&t(!!a),sr(e,"internal-error")},gapi.iframes.CROSS_ORIGIN_IFRAMES_FILTER)}_originValidation(e){const t=e._key();return this.originValidationPromises[t]||(this.originValidationPromises[t]=lE(e)),this.originValidationPromises[t]}get _shouldInitProactively(){return Wp()||Bp()||cu()}}const NE=xE;var bd="@firebase/auth",Sd="1.10.8";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class ME{constructor(e){this.auth=e,this.internalListeners=new Map}getUid(){var e;return this.assertAuthConfigured(),((e=this.auth.currentUser)===null||e===void 0?void 0:e.uid)||null}async getToken(e){return this.assertAuthConfigured(),await this.auth._initializationPromise,this.auth.currentUser?{accessToken:await this.auth.currentUser.getIdToken(e)}:null}addAuthTokenListener(e){if(this.assertAuthConfigured(),this.internalListeners.has(e))return;const t=this.auth.onIdTokenChanged(r=>{e((r==null?void 0:r.stsTokenManager.accessToken)||null)});this.internalListeners.set(e,t),this.updateProactiveRefresh()}removeAuthTokenListener(e){this.assertAuthConfigured();const t=this.internalListeners.get(e);t&&(this.internalListeners.delete(e),t(),this.updateProactiveRefresh())}assertAuthConfigured(){le(this.auth._initializationPromise,"dependent-sdk-initialized-before-auth")}updateProactiveRefresh(){this.internalListeners.size>0?this.auth._startProactiveRefresh():this.auth._stopProactiveRefresh()}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function VE(n){switch(n){case"Node":return"node";case"ReactNative":return"rn";case"Worker":return"webworker";case"Cordova":return"cordova";case"WebExtension":return"web-extension";default:return}}function OE(n){ts(new Ei("auth",(e,{options:t})=>{const r=e.getProvider("app").getImmediate(),i=e.getProvider("heartbeat"),s=e.getProvider("app-check-internal"),{apiKey:a,authDomain:c}=r.options;le(a&&!a.includes(":"),"invalid-api-key",{appName:r.name});const u={apiKey:a,authDomain:c,clientPlatform:n,apiHost:"identitytoolkit.googleapis.com",tokenApiHost:"securetoken.googleapis.com",apiScheme:"https",sdkClientVersion:Gp(n)},d=new d0(r,i,s,u);return _0(d,t),d},"PUBLIC").setInstantiationMode("EXPLICIT").setInstanceCreatedCallback((e,t,r)=>{e.getProvider("auth-internal").initialize()})),ts(new Ei("auth-internal",e=>{const t=uc(e.getProvider("auth").getImmediate());return(r=>new ME(r))(t)},"PRIVATE").setInstantiationMode("EXPLICIT")),Ur(bd,Sd,VE(n)),Ur(bd,Sd,"esm2017")}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const LE=300,FE=Ip("authIdTokenMaxAge")||LE;let Rd=null;const UE=n=>async e=>{const t=e&&await e.getIdTokenResult(),r=t&&(new Date().getTime()-Date.parse(t.issuedAtTime))/1e3;if(r&&r>FE)return;const i=t==null?void 0:t.token;Rd!==i&&(Rd=i,await fetch(n,{method:i?"POST":"DELETE",headers:i?{Authorization:`Bearer ${i}`}:{}}))};function BE(n=Cp()){const e=tu(n,"auth");if(e.isInitialized())return e.getImmediate();const t=y0(n,{popupRedirectResolver:NE,persistence:[j0,x0,em]}),r=Ip("authTokenSyncURL");if(r&&typeof isSecureContext=="boolean"&&isSecureContext){const s=new URL(r,location.origin);if(location.origin===s.origin){const a=UE(s.toString());R0(t,a,()=>a(t.currentUser)),S0(t,c=>a(c))}}const i=Tp("auth");return i&&v0(t,`http://${i}`),t}function qE(){var n,e;return(e=(n=document.getElementsByTagName("head"))===null||n===void 0?void 0:n[0])!==null&&e!==void 0?e:document}f0({loadJS(n){return new Promise((e,t)=>{const r=document.createElement("script");r.setAttribute("src",n),r.onload=e,r.onerror=i=>{const s=qn("internal-error");s.customData=i,t(s)},r.type="text/javascript",r.charset="UTF-8",qE().appendChild(r)})},gapiScript:"https://apis.google.com/js/api.js",recaptchaV2Script:"https://www.google.com/recaptcha/api.js",recaptchaEnterpriseScript:"https://www.google.com/recaptcha/enterprise.js?render="});OE("Browser");var Pd=typeof globalThis<"u"?globalThis:typeof window<"u"?window:typeof global<"u"?global:typeof self<"u"?self:{};/** @license
Copyright The Closure Library Authors.
SPDX-License-Identifier: Apache-2.0
*/var Br,cm;(function(){var n;/** @license

 Copyright The Closure Library Authors.
 SPDX-License-Identifier: Apache-2.0
*/function e(w,y){function v(){}v.prototype=y.prototype,w.D=y.prototype,w.prototype=new v,w.prototype.constructor=w,w.C=function(_,A,I){for(var T=Array(arguments.length-2),be=2;be<arguments.length;be++)T[be-2]=arguments[be];return y.prototype[A].apply(_,T)}}function t(){this.blockSize=-1}function r(){this.blockSize=-1,this.blockSize=64,this.g=Array(4),this.B=Array(this.blockSize),this.o=this.h=0,this.s()}e(r,t),r.prototype.s=function(){this.g[0]=1732584193,this.g[1]=4023233417,this.g[2]=2562383102,this.g[3]=271733878,this.o=this.h=0};function i(w,y,v){v||(v=0);var _=Array(16);if(typeof y=="string")for(var A=0;16>A;++A)_[A]=y.charCodeAt(v++)|y.charCodeAt(v++)<<8|y.charCodeAt(v++)<<16|y.charCodeAt(v++)<<24;else for(A=0;16>A;++A)_[A]=y[v++]|y[v++]<<8|y[v++]<<16|y[v++]<<24;y=w.g[0],v=w.g[1],A=w.g[2];var I=w.g[3],T=y+(I^v&(A^I))+_[0]+3614090360&4294967295;y=v+(T<<7&4294967295|T>>>25),T=I+(A^y&(v^A))+_[1]+3905402710&4294967295,I=y+(T<<12&4294967295|T>>>20),T=A+(v^I&(y^v))+_[2]+606105819&4294967295,A=I+(T<<17&4294967295|T>>>15),T=v+(y^A&(I^y))+_[3]+3250441966&4294967295,v=A+(T<<22&4294967295|T>>>10),T=y+(I^v&(A^I))+_[4]+4118548399&4294967295,y=v+(T<<7&4294967295|T>>>25),T=I+(A^y&(v^A))+_[5]+1200080426&4294967295,I=y+(T<<12&4294967295|T>>>20),T=A+(v^I&(y^v))+_[6]+2821735955&4294967295,A=I+(T<<17&4294967295|T>>>15),T=v+(y^A&(I^y))+_[7]+4249261313&4294967295,v=A+(T<<22&4294967295|T>>>10),T=y+(I^v&(A^I))+_[8]+1770035416&4294967295,y=v+(T<<7&4294967295|T>>>25),T=I+(A^y&(v^A))+_[9]+2336552879&4294967295,I=y+(T<<12&4294967295|T>>>20),T=A+(v^I&(y^v))+_[10]+4294925233&4294967295,A=I+(T<<17&4294967295|T>>>15),T=v+(y^A&(I^y))+_[11]+2304563134&4294967295,v=A+(T<<22&4294967295|T>>>10),T=y+(I^v&(A^I))+_[12]+1804603682&4294967295,y=v+(T<<7&4294967295|T>>>25),T=I+(A^y&(v^A))+_[13]+4254626195&4294967295,I=y+(T<<12&4294967295|T>>>20),T=A+(v^I&(y^v))+_[14]+2792965006&4294967295,A=I+(T<<17&4294967295|T>>>15),T=v+(y^A&(I^y))+_[15]+1236535329&4294967295,v=A+(T<<22&4294967295|T>>>10),T=y+(A^I&(v^A))+_[1]+4129170786&4294967295,y=v+(T<<5&4294967295|T>>>27),T=I+(v^A&(y^v))+_[6]+3225465664&4294967295,I=y+(T<<9&4294967295|T>>>23),T=A+(y^v&(I^y))+_[11]+643717713&4294967295,A=I+(T<<14&4294967295|T>>>18),T=v+(I^y&(A^I))+_[0]+3921069994&4294967295,v=A+(T<<20&4294967295|T>>>12),T=y+(A^I&(v^A))+_[5]+3593408605&4294967295,y=v+(T<<5&4294967295|T>>>27),T=I+(v^A&(y^v))+_[10]+38016083&4294967295,I=y+(T<<9&4294967295|T>>>23),T=A+(y^v&(I^y))+_[15]+3634488961&4294967295,A=I+(T<<14&4294967295|T>>>18),T=v+(I^y&(A^I))+_[4]+3889429448&4294967295,v=A+(T<<20&4294967295|T>>>12),T=y+(A^I&(v^A))+_[9]+568446438&4294967295,y=v+(T<<5&4294967295|T>>>27),T=I+(v^A&(y^v))+_[14]+3275163606&4294967295,I=y+(T<<9&4294967295|T>>>23),T=A+(y^v&(I^y))+_[3]+4107603335&4294967295,A=I+(T<<14&4294967295|T>>>18),T=v+(I^y&(A^I))+_[8]+1163531501&4294967295,v=A+(T<<20&4294967295|T>>>12),T=y+(A^I&(v^A))+_[13]+2850285829&4294967295,y=v+(T<<5&4294967295|T>>>27),T=I+(v^A&(y^v))+_[2]+4243563512&4294967295,I=y+(T<<9&4294967295|T>>>23),T=A+(y^v&(I^y))+_[7]+1735328473&4294967295,A=I+(T<<14&4294967295|T>>>18),T=v+(I^y&(A^I))+_[12]+2368359562&4294967295,v=A+(T<<20&4294967295|T>>>12),T=y+(v^A^I)+_[5]+4294588738&4294967295,y=v+(T<<4&4294967295|T>>>28),T=I+(y^v^A)+_[8]+2272392833&4294967295,I=y+(T<<11&4294967295|T>>>21),T=A+(I^y^v)+_[11]+1839030562&4294967295,A=I+(T<<16&4294967295|T>>>16),T=v+(A^I^y)+_[14]+4259657740&4294967295,v=A+(T<<23&4294967295|T>>>9),T=y+(v^A^I)+_[1]+2763975236&4294967295,y=v+(T<<4&4294967295|T>>>28),T=I+(y^v^A)+_[4]+1272893353&4294967295,I=y+(T<<11&4294967295|T>>>21),T=A+(I^y^v)+_[7]+4139469664&4294967295,A=I+(T<<16&4294967295|T>>>16),T=v+(A^I^y)+_[10]+3200236656&4294967295,v=A+(T<<23&4294967295|T>>>9),T=y+(v^A^I)+_[13]+681279174&4294967295,y=v+(T<<4&4294967295|T>>>28),T=I+(y^v^A)+_[0]+3936430074&4294967295,I=y+(T<<11&4294967295|T>>>21),T=A+(I^y^v)+_[3]+3572445317&4294967295,A=I+(T<<16&4294967295|T>>>16),T=v+(A^I^y)+_[6]+76029189&4294967295,v=A+(T<<23&4294967295|T>>>9),T=y+(v^A^I)+_[9]+3654602809&4294967295,y=v+(T<<4&4294967295|T>>>28),T=I+(y^v^A)+_[12]+3873151461&4294967295,I=y+(T<<11&4294967295|T>>>21),T=A+(I^y^v)+_[15]+530742520&4294967295,A=I+(T<<16&4294967295|T>>>16),T=v+(A^I^y)+_[2]+3299628645&4294967295,v=A+(T<<23&4294967295|T>>>9),T=y+(A^(v|~I))+_[0]+4096336452&4294967295,y=v+(T<<6&4294967295|T>>>26),T=I+(v^(y|~A))+_[7]+1126891415&4294967295,I=y+(T<<10&4294967295|T>>>22),T=A+(y^(I|~v))+_[14]+2878612391&4294967295,A=I+(T<<15&4294967295|T>>>17),T=v+(I^(A|~y))+_[5]+4237533241&4294967295,v=A+(T<<21&4294967295|T>>>11),T=y+(A^(v|~I))+_[12]+1700485571&4294967295,y=v+(T<<6&4294967295|T>>>26),T=I+(v^(y|~A))+_[3]+2399980690&4294967295,I=y+(T<<10&4294967295|T>>>22),T=A+(y^(I|~v))+_[10]+4293915773&4294967295,A=I+(T<<15&4294967295|T>>>17),T=v+(I^(A|~y))+_[1]+2240044497&4294967295,v=A+(T<<21&4294967295|T>>>11),T=y+(A^(v|~I))+_[8]+1873313359&4294967295,y=v+(T<<6&4294967295|T>>>26),T=I+(v^(y|~A))+_[15]+4264355552&4294967295,I=y+(T<<10&4294967295|T>>>22),T=A+(y^(I|~v))+_[6]+2734768916&4294967295,A=I+(T<<15&4294967295|T>>>17),T=v+(I^(A|~y))+_[13]+1309151649&4294967295,v=A+(T<<21&4294967295|T>>>11),T=y+(A^(v|~I))+_[4]+4149444226&4294967295,y=v+(T<<6&4294967295|T>>>26),T=I+(v^(y|~A))+_[11]+3174756917&4294967295,I=y+(T<<10&4294967295|T>>>22),T=A+(y^(I|~v))+_[2]+718787259&4294967295,A=I+(T<<15&4294967295|T>>>17),T=v+(I^(A|~y))+_[9]+3951481745&4294967295,w.g[0]=w.g[0]+y&4294967295,w.g[1]=w.g[1]+(A+(T<<21&4294967295|T>>>11))&4294967295,w.g[2]=w.g[2]+A&4294967295,w.g[3]=w.g[3]+I&4294967295}r.prototype.u=function(w,y){y===void 0&&(y=w.length);for(var v=y-this.blockSize,_=this.B,A=this.h,I=0;I<y;){if(A==0)for(;I<=v;)i(this,w,I),I+=this.blockSize;if(typeof w=="string"){for(;I<y;)if(_[A++]=w.charCodeAt(I++),A==this.blockSize){i(this,_),A=0;break}}else for(;I<y;)if(_[A++]=w[I++],A==this.blockSize){i(this,_),A=0;break}}this.h=A,this.o+=y},r.prototype.v=function(){var w=Array((56>this.h?this.blockSize:2*this.blockSize)-this.h);w[0]=128;for(var y=1;y<w.length-8;++y)w[y]=0;var v=8*this.o;for(y=w.length-8;y<w.length;++y)w[y]=v&255,v/=256;for(this.u(w),w=Array(16),y=v=0;4>y;++y)for(var _=0;32>_;_+=8)w[v++]=this.g[y]>>>_&255;return w};function s(w,y){var v=c;return Object.prototype.hasOwnProperty.call(v,w)?v[w]:v[w]=y(w)}function a(w,y){this.h=y;for(var v=[],_=!0,A=w.length-1;0<=A;A--){var I=w[A]|0;_&&I==y||(v[A]=I,_=!1)}this.g=v}var c={};function u(w){return-128<=w&&128>w?s(w,function(y){return new a([y|0],0>y?-1:0)}):new a([w|0],0>w?-1:0)}function d(w){if(isNaN(w)||!isFinite(w))return g;if(0>w)return k(d(-w));for(var y=[],v=1,_=0;w>=v;_++)y[_]=w/v|0,v*=4294967296;return new a(y,0)}function f(w,y){if(w.length==0)throw Error("number format error: empty string");if(y=y||10,2>y||36<y)throw Error("radix out of range: "+y);if(w.charAt(0)=="-")return k(f(w.substring(1),y));if(0<=w.indexOf("-"))throw Error('number format error: interior "-" character');for(var v=d(Math.pow(y,8)),_=g,A=0;A<w.length;A+=8){var I=Math.min(8,w.length-A),T=parseInt(w.substring(A,A+I),y);8>I?(I=d(Math.pow(y,I)),_=_.j(I).add(d(T))):(_=_.j(v),_=_.add(d(T)))}return _}var g=u(0),m=u(1),E=u(16777216);n=a.prototype,n.m=function(){if(N(this))return-k(this).m();for(var w=0,y=1,v=0;v<this.g.length;v++){var _=this.i(v);w+=(0<=_?_:4294967296+_)*y,y*=4294967296}return w},n.toString=function(w){if(w=w||10,2>w||36<w)throw Error("radix out of range: "+w);if(R(this))return"0";if(N(this))return"-"+k(this).toString(w);for(var y=d(Math.pow(w,6)),v=this,_="";;){var A=O(v,y).g;v=K(v,A.j(y));var I=((0<v.g.length?v.g[0]:v.h)>>>0).toString(w);if(v=A,R(v))return I+_;for(;6>I.length;)I="0"+I;_=I+_}},n.i=function(w){return 0>w?0:w<this.g.length?this.g[w]:this.h};function R(w){if(w.h!=0)return!1;for(var y=0;y<w.g.length;y++)if(w.g[y]!=0)return!1;return!0}function N(w){return w.h==-1}n.l=function(w){return w=K(this,w),N(w)?-1:R(w)?0:1};function k(w){for(var y=w.g.length,v=[],_=0;_<y;_++)v[_]=~w.g[_];return new a(v,~w.h).add(m)}n.abs=function(){return N(this)?k(this):this},n.add=function(w){for(var y=Math.max(this.g.length,w.g.length),v=[],_=0,A=0;A<=y;A++){var I=_+(this.i(A)&65535)+(w.i(A)&65535),T=(I>>>16)+(this.i(A)>>>16)+(w.i(A)>>>16);_=T>>>16,I&=65535,T&=65535,v[A]=T<<16|I}return new a(v,v[v.length-1]&-2147483648?-1:0)};function K(w,y){return w.add(k(y))}n.j=function(w){if(R(this)||R(w))return g;if(N(this))return N(w)?k(this).j(k(w)):k(k(this).j(w));if(N(w))return k(this.j(k(w)));if(0>this.l(E)&&0>w.l(E))return d(this.m()*w.m());for(var y=this.g.length+w.g.length,v=[],_=0;_<2*y;_++)v[_]=0;for(_=0;_<this.g.length;_++)for(var A=0;A<w.g.length;A++){var I=this.i(_)>>>16,T=this.i(_)&65535,be=w.i(A)>>>16,Ye=w.i(A)&65535;v[2*_+2*A]+=T*Ye,F(v,2*_+2*A),v[2*_+2*A+1]+=I*Ye,F(v,2*_+2*A+1),v[2*_+2*A+1]+=T*be,F(v,2*_+2*A+1),v[2*_+2*A+2]+=I*be,F(v,2*_+2*A+2)}for(_=0;_<y;_++)v[_]=v[2*_+1]<<16|v[2*_];for(_=y;_<2*y;_++)v[_]=0;return new a(v,0)};function F(w,y){for(;(w[y]&65535)!=w[y];)w[y+1]+=w[y]>>>16,w[y]&=65535,y++}function X(w,y){this.g=w,this.h=y}function O(w,y){if(R(y))throw Error("division by zero");if(R(w))return new X(g,g);if(N(w))return y=O(k(w),y),new X(k(y.g),k(y.h));if(N(y))return y=O(w,k(y)),new X(k(y.g),y.h);if(30<w.g.length){if(N(w)||N(y))throw Error("slowDivide_ only works with positive integers.");for(var v=m,_=y;0>=_.l(w);)v=Me(v),_=Me(_);var A=se(v,1),I=se(_,1);for(_=se(_,2),v=se(v,2);!R(_);){var T=I.add(_);0>=T.l(w)&&(A=A.add(v),I=T),_=se(_,1),v=se(v,1)}return y=K(w,A.j(y)),new X(A,y)}for(A=g;0<=w.l(y);){for(v=Math.max(1,Math.floor(w.m()/y.m())),_=Math.ceil(Math.log(v)/Math.LN2),_=48>=_?1:Math.pow(2,_-48),I=d(v),T=I.j(y);N(T)||0<T.l(w);)v-=_,I=d(v),T=I.j(y);R(I)&&(I=m),A=A.add(I),w=K(w,T)}return new X(A,w)}n.A=function(w){return O(this,w).h},n.and=function(w){for(var y=Math.max(this.g.length,w.g.length),v=[],_=0;_<y;_++)v[_]=this.i(_)&w.i(_);return new a(v,this.h&w.h)},n.or=function(w){for(var y=Math.max(this.g.length,w.g.length),v=[],_=0;_<y;_++)v[_]=this.i(_)|w.i(_);return new a(v,this.h|w.h)},n.xor=function(w){for(var y=Math.max(this.g.length,w.g.length),v=[],_=0;_<y;_++)v[_]=this.i(_)^w.i(_);return new a(v,this.h^w.h)};function Me(w){for(var y=w.g.length+1,v=[],_=0;_<y;_++)v[_]=w.i(_)<<1|w.i(_-1)>>>31;return new a(v,w.h)}function se(w,y){var v=y>>5;y%=32;for(var _=w.g.length-v,A=[],I=0;I<_;I++)A[I]=0<y?w.i(I+v)>>>y|w.i(I+v+1)<<32-y:w.i(I+v);return new a(A,w.h)}r.prototype.digest=r.prototype.v,r.prototype.reset=r.prototype.s,r.prototype.update=r.prototype.u,cm=r,a.prototype.add=a.prototype.add,a.prototype.multiply=a.prototype.j,a.prototype.modulo=a.prototype.A,a.prototype.compare=a.prototype.l,a.prototype.toNumber=a.prototype.m,a.prototype.toString=a.prototype.toString,a.prototype.getBits=a.prototype.i,a.fromNumber=d,a.fromString=f,Br=a}).apply(typeof Pd<"u"?Pd:typeof self<"u"?self:typeof window<"u"?window:{});var na=typeof globalThis<"u"?globalThis:typeof window<"u"?window:typeof global<"u"?global:typeof self<"u"?self:{};/** @license
Copyright The Closure Library Authors.
SPDX-License-Identifier: Apache-2.0
*/var lm,Ms,um,va,bl,hm,dm,fm;(function(){var n,e=typeof Object.defineProperties=="function"?Object.defineProperty:function(o,l,h){return o==Array.prototype||o==Object.prototype||(o[l]=h.value),o};function t(o){o=[typeof globalThis=="object"&&globalThis,o,typeof window=="object"&&window,typeof self=="object"&&self,typeof na=="object"&&na];for(var l=0;l<o.length;++l){var h=o[l];if(h&&h.Math==Math)return h}throw Error("Cannot find global object")}var r=t(this);function i(o,l){if(l)e:{var h=r;o=o.split(".");for(var p=0;p<o.length-1;p++){var S=o[p];if(!(S in h))break e;h=h[S]}o=o[o.length-1],p=h[o],l=l(p),l!=p&&l!=null&&e(h,o,{configurable:!0,writable:!0,value:l})}}function s(o,l){o instanceof String&&(o+="");var h=0,p=!1,S={next:function(){if(!p&&h<o.length){var C=h++;return{value:l(C,o[C]),done:!1}}return p=!0,{done:!0,value:void 0}}};return S[Symbol.iterator]=function(){return S},S}i("Array.prototype.values",function(o){return o||function(){return s(this,function(l,h){return h})}});/** @license

 Copyright The Closure Library Authors.
 SPDX-License-Identifier: Apache-2.0
*/var a=a||{},c=this||self;function u(o){var l=typeof o;return l=l!="object"?l:o?Array.isArray(o)?"array":l:"null",l=="array"||l=="object"&&typeof o.length=="number"}function d(o){var l=typeof o;return l=="object"&&o!=null||l=="function"}function f(o,l,h){return o.call.apply(o.bind,arguments)}function g(o,l,h){if(!o)throw Error();if(2<arguments.length){var p=Array.prototype.slice.call(arguments,2);return function(){var S=Array.prototype.slice.call(arguments);return Array.prototype.unshift.apply(S,p),o.apply(l,S)}}return function(){return o.apply(l,arguments)}}function m(o,l,h){return m=Function.prototype.bind&&Function.prototype.bind.toString().indexOf("native code")!=-1?f:g,m.apply(null,arguments)}function E(o,l){var h=Array.prototype.slice.call(arguments,1);return function(){var p=h.slice();return p.push.apply(p,arguments),o.apply(this,p)}}function R(o,l){function h(){}h.prototype=l.prototype,o.aa=l.prototype,o.prototype=new h,o.prototype.constructor=o,o.Qb=function(p,S,C){for(var V=Array(arguments.length-2),Ze=2;Ze<arguments.length;Ze++)V[Ze-2]=arguments[Ze];return l.prototype[S].apply(p,V)}}function N(o){const l=o.length;if(0<l){const h=Array(l);for(let p=0;p<l;p++)h[p]=o[p];return h}return[]}function k(o,l){for(let h=1;h<arguments.length;h++){const p=arguments[h];if(u(p)){const S=o.length||0,C=p.length||0;o.length=S+C;for(let V=0;V<C;V++)o[S+V]=p[V]}else o.push(p)}}class K{constructor(l,h){this.i=l,this.j=h,this.h=0,this.g=null}get(){let l;return 0<this.h?(this.h--,l=this.g,this.g=l.next,l.next=null):l=this.i(),l}}function F(o){return/^[\s\xa0]*$/.test(o)}function X(){var o=c.navigator;return o&&(o=o.userAgent)?o:""}function O(o){return O[" "](o),o}O[" "]=function(){};var Me=X().indexOf("Gecko")!=-1&&!(X().toLowerCase().indexOf("webkit")!=-1&&X().indexOf("Edge")==-1)&&!(X().indexOf("Trident")!=-1||X().indexOf("MSIE")!=-1)&&X().indexOf("Edge")==-1;function se(o,l,h){for(const p in o)l.call(h,o[p],p,o)}function w(o,l){for(const h in o)l.call(void 0,o[h],h,o)}function y(o){const l={};for(const h in o)l[h]=o[h];return l}const v="constructor hasOwnProperty isPrototypeOf propertyIsEnumerable toLocaleString toString valueOf".split(" ");function _(o,l){let h,p;for(let S=1;S<arguments.length;S++){p=arguments[S];for(h in p)o[h]=p[h];for(let C=0;C<v.length;C++)h=v[C],Object.prototype.hasOwnProperty.call(p,h)&&(o[h]=p[h])}}function A(o){var l=1;o=o.split(":");const h=[];for(;0<l&&o.length;)h.push(o.shift()),l--;return o.length&&h.push(o.join(":")),h}function I(o){c.setTimeout(()=>{throw o},0)}function T(){var o=Le;let l=null;return o.g&&(l=o.g,o.g=o.g.next,o.g||(o.h=null),l.next=null),l}class be{constructor(){this.h=this.g=null}add(l,h){const p=Ye.get();p.set(l,h),this.h?this.h.next=p:this.g=p,this.h=p}}var Ye=new K(()=>new Xe,o=>o.reset());class Xe{constructor(){this.next=this.g=this.h=null}set(l,h){this.h=l,this.g=h,this.next=null}reset(){this.next=this.g=this.h=null}}let ue,ke=!1,Le=new be,b=()=>{const o=c.Promise.resolve(void 0);ue=()=>{o.then(nt)}};var nt=()=>{for(var o;o=T();){try{o.h.call(o.g)}catch(h){I(h)}var l=Ye;l.j(o),100>l.h&&(l.h++,o.next=l.g,l.g=o)}ke=!1};function qe(){this.s=this.s,this.C=this.C}qe.prototype.s=!1,qe.prototype.ma=function(){this.s||(this.s=!0,this.N())},qe.prototype.N=function(){if(this.C)for(;this.C.length;)this.C.shift()()};function Se(o,l){this.type=o,this.g=this.target=l,this.defaultPrevented=!1}Se.prototype.h=function(){this.defaultPrevented=!0};var rt=(function(){if(!c.addEventListener||!Object.defineProperty)return!1;var o=!1,l=Object.defineProperty({},"passive",{get:function(){o=!0}});try{const h=()=>{};c.addEventListener("test",h,l),c.removeEventListener("test",h,l)}catch{}return o})();function lt(o,l){if(Se.call(this,o?o.type:""),this.relatedTarget=this.g=this.target=null,this.button=this.screenY=this.screenX=this.clientY=this.clientX=0,this.key="",this.metaKey=this.shiftKey=this.altKey=this.ctrlKey=!1,this.state=null,this.pointerId=0,this.pointerType="",this.i=null,o){var h=this.type=o.type,p=o.changedTouches&&o.changedTouches.length?o.changedTouches[0]:null;if(this.target=o.target||o.srcElement,this.g=l,l=o.relatedTarget){if(Me){e:{try{O(l.nodeName);var S=!0;break e}catch{}S=!1}S||(l=null)}}else h=="mouseover"?l=o.fromElement:h=="mouseout"&&(l=o.toElement);this.relatedTarget=l,p?(this.clientX=p.clientX!==void 0?p.clientX:p.pageX,this.clientY=p.clientY!==void 0?p.clientY:p.pageY,this.screenX=p.screenX||0,this.screenY=p.screenY||0):(this.clientX=o.clientX!==void 0?o.clientX:o.pageX,this.clientY=o.clientY!==void 0?o.clientY:o.pageY,this.screenX=o.screenX||0,this.screenY=o.screenY||0),this.button=o.button,this.key=o.key||"",this.ctrlKey=o.ctrlKey,this.altKey=o.altKey,this.shiftKey=o.shiftKey,this.metaKey=o.metaKey,this.pointerId=o.pointerId||0,this.pointerType=typeof o.pointerType=="string"?o.pointerType:z[o.pointerType]||"",this.state=o.state,this.i=o,o.defaultPrevented&&lt.aa.h.call(this)}}R(lt,Se);var z={2:"touch",3:"pen",4:"mouse"};lt.prototype.h=function(){lt.aa.h.call(this);var o=this.i;o.preventDefault?o.preventDefault():o.returnValue=!1};var U="closure_listenable_"+(1e6*Math.random()|0),L=0;function q(o,l,h,p,S){this.listener=o,this.proxy=null,this.src=l,this.type=h,this.capture=!!p,this.ha=S,this.key=++L,this.da=this.fa=!1}function Y(o){o.da=!0,o.listener=null,o.proxy=null,o.src=null,o.ha=null}function J(o){this.src=o,this.g={},this.h=0}J.prototype.add=function(o,l,h,p,S){var C=o.toString();o=this.g[C],o||(o=this.g[C]=[],this.h++);var V=oe(o,l,p,S);return-1<V?(l=o[V],h||(l.fa=!1)):(l=new q(l,this.src,C,!!p,S),l.fa=h,o.push(l)),l};function ge(o,l){var h=l.type;if(h in o.g){var p=o.g[h],S=Array.prototype.indexOf.call(p,l,void 0),C;(C=0<=S)&&Array.prototype.splice.call(p,S,1),C&&(Y(l),o.g[h].length==0&&(delete o.g[h],o.h--))}}function oe(o,l,h,p){for(var S=0;S<o.length;++S){var C=o[S];if(!C.da&&C.listener==l&&C.capture==!!h&&C.ha==p)return S}return-1}var Ae="closure_lm_"+(1e6*Math.random()|0),$e={};function ze(o,l,h,p,S){if(Array.isArray(l)){for(var C=0;C<l.length;C++)ze(o,l[C],h,p,S);return null}return h=je(h),o&&o[U]?o.K(l,h,d(p)?!!p.capture:!1,S):P(o,l,h,!1,p,S)}function P(o,l,h,p,S,C){if(!l)throw Error("Invalid event type");var V=d(S)?!!S.capture:!!S,Ze=Lt(o);if(Ze||(o[Ae]=Ze=new J(o)),h=Ze.add(l,h,p,V,C),h.proxy)return h;if(p=vt(),h.proxy=p,p.src=o,p.listener=h,o.addEventListener)rt||(S=V),S===void 0&&(S=!1),o.addEventListener(l.toString(),p,S);else if(o.attachEvent)o.attachEvent(Fe(l.toString()),p);else if(o.addListener&&o.removeListener)o.addListener(p);else throw Error("addEventListener and attachEvent are unavailable.");return h}function vt(){function o(h){return l.call(o.src,o.listener,h)}const l=Je;return o}function ut(o,l,h,p,S){if(Array.isArray(l))for(var C=0;C<l.length;C++)ut(o,l[C],h,p,S);else p=d(p)?!!p.capture:!!p,h=je(h),o&&o[U]?(o=o.i,l=String(l).toString(),l in o.g&&(C=o.g[l],h=oe(C,h,p,S),-1<h&&(Y(C[h]),Array.prototype.splice.call(C,h,1),C.length==0&&(delete o.g[l],o.h--)))):o&&(o=Lt(o))&&(l=o.g[l.toString()],o=-1,l&&(o=oe(l,h,p,S)),(h=-1<o?l[o]:null)&&Wt(h))}function Wt(o){if(typeof o!="number"&&o&&!o.da){var l=o.src;if(l&&l[U])ge(l.i,o);else{var h=o.type,p=o.proxy;l.removeEventListener?l.removeEventListener(h,p,o.capture):l.detachEvent?l.detachEvent(Fe(h),p):l.addListener&&l.removeListener&&l.removeListener(p),(h=Lt(l))?(ge(h,o),h.h==0&&(h.src=null,l[Ae]=null)):Y(o)}}}function Fe(o){return o in $e?$e[o]:$e[o]="on"+o}function Je(o,l){if(o.da)o=!0;else{l=new lt(l,this);var h=o.listener,p=o.ha||o.src;o.fa&&Wt(o),o=h.call(p,l)}return o}function Lt(o){return o=o[Ae],o instanceof J?o:null}var Ft="__closure_events_fn_"+(1e9*Math.random()>>>0);function je(o){return typeof o=="function"?o:(o[Ft]||(o[Ft]=function(l){return o.handleEvent(l)}),o[Ft])}function He(){qe.call(this),this.i=new J(this),this.M=this,this.F=null}R(He,qe),He.prototype[U]=!0,He.prototype.removeEventListener=function(o,l,h,p){ut(this,o,l,h,p)};function ye(o,l){var h,p=o.F;if(p)for(h=[];p;p=p.F)h.push(p);if(o=o.M,p=l.type||l,typeof l=="string")l=new Se(l,o);else if(l instanceof Se)l.target=l.target||o;else{var S=l;l=new Se(p,o),_(l,S)}if(S=!0,h)for(var C=h.length-1;0<=C;C--){var V=l.g=h[C];S=Et(V,p,!0,l)&&S}if(V=l.g=o,S=Et(V,p,!0,l)&&S,S=Et(V,p,!1,l)&&S,h)for(C=0;C<h.length;C++)V=l.g=h[C],S=Et(V,p,!1,l)&&S}He.prototype.N=function(){if(He.aa.N.call(this),this.i){var o=this.i,l;for(l in o.g){for(var h=o.g[l],p=0;p<h.length;p++)Y(h[p]);delete o.g[l],o.h--}}this.F=null},He.prototype.K=function(o,l,h,p){return this.i.add(String(o),l,!1,h,p)},He.prototype.L=function(o,l,h,p){return this.i.add(String(o),l,!0,h,p)};function Et(o,l,h,p){if(l=o.i.g[String(l)],!l)return!0;l=l.concat();for(var S=!0,C=0;C<l.length;++C){var V=l[C];if(V&&!V.da&&V.capture==h){var Ze=V.listener,qt=V.ha||V.src;V.fa&&ge(o.i,V),S=Ze.call(qt,p)!==!1&&S}}return S&&!p.defaultPrevented}function St(o,l,h){if(typeof o=="function")h&&(o=m(o,h));else if(o&&typeof o.handleEvent=="function")o=m(o.handleEvent,o);else throw Error("Invalid listener argument");return 2147483647<Number(l)?-1:c.setTimeout(o,l||0)}function Gt(o){o.g=St(()=>{o.g=null,o.i&&(o.i=!1,Gt(o))},o.l);const l=o.h;o.h=null,o.m.apply(null,l)}class sn extends qe{constructor(l,h){super(),this.m=l,this.l=h,this.h=null,this.i=!1,this.g=null}j(l){this.h=arguments,this.g?this.i=!0:Gt(this)}N(){super.N(),this.g&&(c.clearTimeout(this.g),this.g=null,this.i=!1,this.h=null)}}function De(o){qe.call(this),this.h=o,this.g={}}R(De,qe);var zn=[];function ht(o){se(o.g,function(l,h){this.g.hasOwnProperty(h)&&Wt(l)},o),o.g={}}De.prototype.N=function(){De.aa.N.call(this),ht(this)},De.prototype.handleEvent=function(){throw Error("EventHandler.handleEvent not implemented")};var En=c.JSON.stringify,jn=c.JSON.parse,Ut=class{stringify(o){return c.JSON.stringify(o,void 0)}parse(o){return c.JSON.parse(o,void 0)}};function pn(){}pn.prototype.h=null;function ce(o){return o.h||(o.h=o.i())}function on(){}var Z={OPEN:"a",kb:"b",Ja:"c",wb:"d"};function G(){Se.call(this,"d")}R(G,Se);function _e(){Se.call(this,"c")}R(_e,Se);var We={},Kt=null;function Tt(){return Kt=Kt||new He}We.La="serverreachability";function Bt(o){Se.call(this,We.La,o)}R(Bt,Se);function ee(o){const l=Tt();ye(l,new Bt(l))}We.STAT_EVENT="statevent";function te(o,l){Se.call(this,We.STAT_EVENT,o),this.stat=l}R(te,Se);function ie(o){const l=Tt();ye(l,new te(l,o))}We.Ma="timingevent";function M(o,l){Se.call(this,We.Ma,o),this.size=l}R(M,Se);function Q(o,l){if(typeof o!="function")throw Error("Fn must not be null and must be a function");return c.setTimeout(function(){o()},l)}function B(){this.g=!0}B.prototype.xa=function(){this.g=!1};function H(o,l,h,p,S,C){o.info(function(){if(o.g)if(C)for(var V="",Ze=C.split("&"),qt=0;qt<Ze.length;qt++){var Oe=Ze[qt].split("=");if(1<Oe.length){var Qt=Oe[0];Oe=Oe[1];var Yt=Qt.split("_");V=2<=Yt.length&&Yt[1]=="type"?V+(Qt+"="+Oe+"&"):V+(Qt+"=redacted&")}}else V=null;else V=C;return"XMLHTTP REQ ("+p+") [attempt "+S+"]: "+l+`
`+h+`
`+V})}function he(o,l,h,p,S,C,V){o.info(function(){return"XMLHTTP RESP ("+p+") [ attempt "+S+"]: "+l+`
`+h+`
`+C+" "+V})}function ne(o,l,h,p){o.info(function(){return"XMLHTTP TEXT ("+l+"): "+pt(o,h)+(p?" "+p:"")})}function Ve(o,l){o.info(function(){return"TIMEOUT: "+l})}B.prototype.info=function(){};function pt(o,l){if(!o.g)return l;if(!l)return null;try{var h=JSON.parse(l);if(h){for(o=0;o<h.length;o++)if(Array.isArray(h[o])){var p=h[o];if(!(2>p.length)){var S=p[1];if(Array.isArray(S)&&!(1>S.length)){var C=S[0];if(C!="noop"&&C!="stop"&&C!="close")for(var V=1;V<S.length;V++)S[V]=""}}}}return En(h)}catch{return l}}var Ge={NO_ERROR:0,gb:1,tb:2,sb:3,nb:4,rb:5,ub:6,Ia:7,TIMEOUT:8,xb:9},Ke={lb:"complete",Hb:"success",Ja:"error",Ia:"abort",zb:"ready",Ab:"readystatechange",TIMEOUT:"timeout",vb:"incrementaldata",yb:"progress",ob:"downloadprogress",Pb:"uploadprogress"},xe;function Rt(){}R(Rt,pn),Rt.prototype.g=function(){return new XMLHttpRequest},Rt.prototype.i=function(){return{}},xe=new Rt;function Ce(o,l,h,p){this.j=o,this.i=l,this.l=h,this.R=p||1,this.U=new De(this),this.I=45e3,this.H=null,this.o=!1,this.m=this.A=this.v=this.L=this.F=this.S=this.B=null,this.D=[],this.g=null,this.C=0,this.s=this.u=null,this.X=-1,this.J=!1,this.O=0,this.M=null,this.W=this.K=this.T=this.P=!1,this.h=new xt}function xt(){this.i=null,this.g="",this.h=!1}var an={},ot={};function at(o,l,h){o.L=1,o.v=xo(lr(l)),o.m=h,o.P=!0,Pt(o,null)}function Pt(o,l){o.F=Date.now(),mt(o),o.A=lr(o.v);var h=o.A,p=o.R;Array.isArray(p)||(p=[String(p)]),ah(h.i,"t",p),o.C=0,h=o.j.J,o.h=new xt,o.g=bh(o.j,h?l:null,!o.m),0<o.O&&(o.M=new sn(m(o.Y,o,o.g),o.O)),l=o.U,h=o.g,p=o.ca;var S="readystatechange";Array.isArray(S)||(S&&(zn[0]=S.toString()),S=zn);for(var C=0;C<S.length;C++){var V=ze(h,S[C],p||l.handleEvent,!1,l.h||l);if(!V)break;l.g[V.key]=V}l=o.H?y(o.H):{},o.m?(o.u||(o.u="POST"),l["Content-Type"]="application/x-www-form-urlencoded",o.g.ea(o.A,o.u,o.m,l)):(o.u="GET",o.g.ea(o.A,o.u,null,l)),ee(),H(o.i,o.u,o.A,o.l,o.R,o.m)}Ce.prototype.ca=function(o){o=o.target;const l=this.M;l&&ur(o)==3?l.j():this.Y(o)},Ce.prototype.Y=function(o){try{if(o==this.g)e:{const Yt=ur(this.g);var l=this.g.Ba();const ki=this.g.Z();if(!(3>Yt)&&(Yt!=3||this.g&&(this.h.h||this.g.oa()||ph(this.g)))){this.J||Yt!=4||l==7||(l==8||0>=ki?ee(3):ee(2)),mn(this);var h=this.g.Z();this.X=h;t:if(Hn(this)){var p=ph(this.g);o="";var S=p.length,C=ur(this.g)==4;if(!this.h.i){if(typeof TextDecoder>"u"){Wn(this),ar(this);var V="";break t}this.h.i=new c.TextDecoder}for(l=0;l<S;l++)this.h.h=!0,o+=this.h.i.decode(p[l],{stream:!(C&&l==S-1)});p.length=0,this.h.g+=o,this.C=0,V=this.h.g}else V=this.g.oa();if(this.o=h==200,he(this.i,this.u,this.A,this.l,this.R,Yt,h),this.o){if(this.T&&!this.K){t:{if(this.g){var Ze,qt=this.g;if((Ze=qt.g?qt.g.getResponseHeader("X-HTTP-Initial-Response"):null)&&!F(Ze)){var Oe=Ze;break t}}Oe=null}if(h=Oe)ne(this.i,this.l,h,"Initial handshake response via X-HTTP-Initial-Response"),this.K=!0,cr(this,h);else{this.o=!1,this.s=3,ie(12),Wn(this),ar(this);break e}}if(this.P){h=!0;let Vn;for(;!this.J&&this.C<V.length;)if(Vn=Ri(this,V),Vn==ot){Yt==4&&(this.s=4,ie(14),h=!1),ne(this.i,this.l,null,"[Incomplete Response]");break}else if(Vn==an){this.s=4,ie(15),ne(this.i,this.l,V,"[Invalid Chunk]"),h=!1;break}else ne(this.i,this.l,Vn,null),cr(this,Vn);if(Hn(this)&&this.C!=0&&(this.h.g=this.h.g.slice(this.C),this.C=0),Yt!=4||V.length!=0||this.h.h||(this.s=1,ie(16),h=!1),this.o=this.o&&h,!h)ne(this.i,this.l,V,"[Invalid Chunked Response]"),Wn(this),ar(this);else if(0<V.length&&!this.W){this.W=!0;var Qt=this.j;Qt.g==this&&Qt.ba&&!Qt.M&&(Qt.j.info("Great, no buffering proxy detected. Bytes received: "+V.length),Uc(Qt),Qt.M=!0,ie(11))}}else ne(this.i,this.l,V,null),cr(this,V);Yt==4&&Wn(this),this.o&&!this.J&&(Yt==4?Th(this.j,this):(this.o=!1,mt(this)))}else my(this.g),h==400&&0<V.indexOf("Unknown SID")?(this.s=3,ie(12)):(this.s=0,ie(13)),Wn(this),ar(this)}}}catch{}finally{}};function Hn(o){return o.g?o.u=="GET"&&o.L!=2&&o.j.Ca:!1}function Ri(o,l){var h=o.C,p=l.indexOf(`
`,h);return p==-1?ot:(h=Number(l.substring(h,p)),isNaN(h)?an:(p+=1,p+h>l.length?ot:(l=l.slice(p,p+h),o.C=p+h,l)))}Ce.prototype.cancel=function(){this.J=!0,Wn(this)};function mt(o){o.S=Date.now()+o.I,dt(o,o.I)}function dt(o,l){if(o.B!=null)throw Error("WatchDog timer not null");o.B=Q(m(o.ba,o),l)}function mn(o){o.B&&(c.clearTimeout(o.B),o.B=null)}Ce.prototype.ba=function(){this.B=null;const o=Date.now();0<=o-this.S?(Ve(this.i,this.A),this.L!=2&&(ee(),ie(17)),Wn(this),this.s=2,ar(this)):dt(this,this.S-o)};function ar(o){o.j.G==0||o.J||Th(o.j,o)}function Wn(o){mn(o);var l=o.M;l&&typeof l.ma=="function"&&l.ma(),o.M=null,ht(o.U),o.g&&(l=o.g,o.g=null,l.abort(),l.ma())}function cr(o,l){try{var h=o.j;if(h.G!=0&&(h.g==o||Mc(h.h,o))){if(!o.K&&Mc(h.h,o)&&h.G==3){try{var p=h.Da.g.parse(l)}catch{p=null}if(Array.isArray(p)&&p.length==3){var S=p;if(S[0]==0){e:if(!h.u){if(h.g)if(h.g.F+3e3<o.F)Fo(h),Oo(h);else break e;Fc(h),ie(18)}}else h.za=S[1],0<h.za-h.T&&37500>S[2]&&h.F&&h.v==0&&!h.C&&(h.C=Q(m(h.Za,h),6e3));if(1>=Mn(h.h)&&h.ca){try{h.ca()}catch{}h.ca=void 0}}else ti(h,11)}else if((o.K||h.g==o)&&Fo(h),!F(l))for(S=h.Da.g.parse(l),l=0;l<S.length;l++){let Oe=S[l];if(h.T=Oe[0],Oe=Oe[1],h.G==2)if(Oe[0]=="c"){h.K=Oe[1],h.ia=Oe[2];const Qt=Oe[3];Qt!=null&&(h.la=Qt,h.j.info("VER="+h.la));const Yt=Oe[4];Yt!=null&&(h.Aa=Yt,h.j.info("SVER="+h.Aa));const ki=Oe[5];ki!=null&&typeof ki=="number"&&0<ki&&(p=1.5*ki,h.L=p,h.j.info("backChannelRequestTimeoutMs_="+p)),p=h;const Vn=o.g;if(Vn){const Bo=Vn.g?Vn.g.getResponseHeader("X-Client-Wire-Protocol"):null;if(Bo){var C=p.h;C.g||Bo.indexOf("spdy")==-1&&Bo.indexOf("quic")==-1&&Bo.indexOf("h2")==-1||(C.j=C.l,C.g=new Set,C.h&&(Vc(C,C.h),C.h=null))}if(p.D){const Bc=Vn.g?Vn.g.getResponseHeader("X-HTTP-Session-Id"):null;Bc&&(p.ya=Bc,it(p.I,p.D,Bc))}}h.G=3,h.l&&h.l.ua(),h.ba&&(h.R=Date.now()-o.F,h.j.info("Handshake RTT: "+h.R+"ms")),p=h;var V=o;if(p.qa=Ah(p,p.J?p.ia:null,p.W),V.K){Zu(p.h,V);var Ze=V,qt=p.L;qt&&(Ze.I=qt),Ze.B&&(mn(Ze),mt(Ze)),p.g=V}else vh(p);0<h.i.length&&Lo(h)}else Oe[0]!="stop"&&Oe[0]!="close"||ti(h,7);else h.G==3&&(Oe[0]=="stop"||Oe[0]=="close"?Oe[0]=="stop"?ti(h,7):Lc(h):Oe[0]!="noop"&&h.l&&h.l.ta(Oe),h.v=0)}}ee(4)}catch{}}var Rn=class{constructor(o,l){this.g=o,this.map=l}};function Ir(o){this.l=o||10,c.PerformanceNavigationTiming?(o=c.performance.getEntriesByType("navigation"),o=0<o.length&&(o[0].nextHopProtocol=="hq"||o[0].nextHopProtocol=="h2")):o=!!(c.chrome&&c.chrome.loadTimes&&c.chrome.loadTimes()&&c.chrome.loadTimes().wasFetchedViaSpdy),this.j=o?this.l:1,this.g=null,1<this.j&&(this.g=new Set),this.h=null,this.i=[]}function Zr(o){return o.h?!0:o.g?o.g.size>=o.j:!1}function Mn(o){return o.h?1:o.g?o.g.size:0}function Mc(o,l){return o.h?o.h==l:o.g?o.g.has(l):!1}function Vc(o,l){o.g?o.g.add(l):o.h=l}function Zu(o,l){o.h&&o.h==l?o.h=null:o.g&&o.g.has(l)&&o.g.delete(l)}Ir.prototype.cancel=function(){if(this.i=eh(this),this.h)this.h.cancel(),this.h=null;else if(this.g&&this.g.size!==0){for(const o of this.g.values())o.cancel();this.g.clear()}};function eh(o){if(o.h!=null)return o.i.concat(o.h.D);if(o.g!=null&&o.g.size!==0){let l=o.i;for(const h of o.g.values())l=l.concat(h.D);return l}return N(o.i)}function ey(o){if(o.V&&typeof o.V=="function")return o.V();if(typeof Map<"u"&&o instanceof Map||typeof Set<"u"&&o instanceof Set)return Array.from(o.values());if(typeof o=="string")return o.split("");if(u(o)){for(var l=[],h=o.length,p=0;p<h;p++)l.push(o[p]);return l}l=[],h=0;for(p in o)l[h++]=o[p];return l}function ty(o){if(o.na&&typeof o.na=="function")return o.na();if(!o.V||typeof o.V!="function"){if(typeof Map<"u"&&o instanceof Map)return Array.from(o.keys());if(!(typeof Set<"u"&&o instanceof Set)){if(u(o)||typeof o=="string"){var l=[];o=o.length;for(var h=0;h<o;h++)l.push(h);return l}l=[],h=0;for(const p in o)l[h++]=p;return l}}}function th(o,l){if(o.forEach&&typeof o.forEach=="function")o.forEach(l,void 0);else if(u(o)||typeof o=="string")Array.prototype.forEach.call(o,l,void 0);else for(var h=ty(o),p=ey(o),S=p.length,C=0;C<S;C++)l.call(void 0,p[C],h&&h[C],o)}var nh=RegExp("^(?:([^:/?#.]+):)?(?://(?:([^\\\\/?#]*)@)?([^\\\\/?#]*?)(?::([0-9]+))?(?=[\\\\/?#]|$))?([^?#]+)?(?:\\?([^#]*))?(?:#([\\s\\S]*))?$");function ny(o,l){if(o){o=o.split("&");for(var h=0;h<o.length;h++){var p=o[h].indexOf("="),S=null;if(0<=p){var C=o[h].substring(0,p);S=o[h].substring(p+1)}else C=o[h];l(C,S?decodeURIComponent(S.replace(/\+/g," ")):"")}}}function ei(o){if(this.g=this.o=this.j="",this.s=null,this.m=this.l="",this.h=!1,o instanceof ei){this.h=o.h,ko(this,o.j),this.o=o.o,this.g=o.g,Do(this,o.s),this.l=o.l;var l=o.i,h=new vs;h.i=l.i,l.g&&(h.g=new Map(l.g),h.h=l.h),rh(this,h),this.m=o.m}else o&&(l=String(o).match(nh))?(this.h=!1,ko(this,l[1]||"",!0),this.o=ys(l[2]||""),this.g=ys(l[3]||"",!0),Do(this,l[4]),this.l=ys(l[5]||"",!0),rh(this,l[6]||"",!0),this.m=ys(l[7]||"")):(this.h=!1,this.i=new vs(null,this.h))}ei.prototype.toString=function(){var o=[],l=this.j;l&&o.push(_s(l,ih,!0),":");var h=this.g;return(h||l=="file")&&(o.push("//"),(l=this.o)&&o.push(_s(l,ih,!0),"@"),o.push(encodeURIComponent(String(h)).replace(/%25([0-9a-fA-F]{2})/g,"%$1")),h=this.s,h!=null&&o.push(":",String(h))),(h=this.l)&&(this.g&&h.charAt(0)!="/"&&o.push("/"),o.push(_s(h,h.charAt(0)=="/"?sy:iy,!0))),(h=this.i.toString())&&o.push("?",h),(h=this.m)&&o.push("#",_s(h,ay)),o.join("")};function lr(o){return new ei(o)}function ko(o,l,h){o.j=h?ys(l,!0):l,o.j&&(o.j=o.j.replace(/:$/,""))}function Do(o,l){if(l){if(l=Number(l),isNaN(l)||0>l)throw Error("Bad port number "+l);o.s=l}else o.s=null}function rh(o,l,h){l instanceof vs?(o.i=l,cy(o.i,o.h)):(h||(l=_s(l,oy)),o.i=new vs(l,o.h))}function it(o,l,h){o.i.set(l,h)}function xo(o){return it(o,"zx",Math.floor(2147483648*Math.random()).toString(36)+Math.abs(Math.floor(2147483648*Math.random())^Date.now()).toString(36)),o}function ys(o,l){return o?l?decodeURI(o.replace(/%25/g,"%2525")):decodeURIComponent(o):""}function _s(o,l,h){return typeof o=="string"?(o=encodeURI(o).replace(l,ry),h&&(o=o.replace(/%25([0-9a-fA-F]{2})/g,"%$1")),o):null}function ry(o){return o=o.charCodeAt(0),"%"+(o>>4&15).toString(16)+(o&15).toString(16)}var ih=/[#\/\?@]/g,iy=/[#\?:]/g,sy=/[#\?]/g,oy=/[#\?@]/g,ay=/#/g;function vs(o,l){this.h=this.g=null,this.i=o||null,this.j=!!l}function Ar(o){o.g||(o.g=new Map,o.h=0,o.i&&ny(o.i,function(l,h){o.add(decodeURIComponent(l.replace(/\+/g," ")),h)}))}n=vs.prototype,n.add=function(o,l){Ar(this),this.i=null,o=Pi(this,o);var h=this.g.get(o);return h||this.g.set(o,h=[]),h.push(l),this.h+=1,this};function sh(o,l){Ar(o),l=Pi(o,l),o.g.has(l)&&(o.i=null,o.h-=o.g.get(l).length,o.g.delete(l))}function oh(o,l){return Ar(o),l=Pi(o,l),o.g.has(l)}n.forEach=function(o,l){Ar(this),this.g.forEach(function(h,p){h.forEach(function(S){o.call(l,S,p,this)},this)},this)},n.na=function(){Ar(this);const o=Array.from(this.g.values()),l=Array.from(this.g.keys()),h=[];for(let p=0;p<l.length;p++){const S=o[p];for(let C=0;C<S.length;C++)h.push(l[p])}return h},n.V=function(o){Ar(this);let l=[];if(typeof o=="string")oh(this,o)&&(l=l.concat(this.g.get(Pi(this,o))));else{o=Array.from(this.g.values());for(let h=0;h<o.length;h++)l=l.concat(o[h])}return l},n.set=function(o,l){return Ar(this),this.i=null,o=Pi(this,o),oh(this,o)&&(this.h-=this.g.get(o).length),this.g.set(o,[l]),this.h+=1,this},n.get=function(o,l){return o?(o=this.V(o),0<o.length?String(o[0]):l):l};function ah(o,l,h){sh(o,l),0<h.length&&(o.i=null,o.g.set(Pi(o,l),N(h)),o.h+=h.length)}n.toString=function(){if(this.i)return this.i;if(!this.g)return"";const o=[],l=Array.from(this.g.keys());for(var h=0;h<l.length;h++){var p=l[h];const C=encodeURIComponent(String(p)),V=this.V(p);for(p=0;p<V.length;p++){var S=C;V[p]!==""&&(S+="="+encodeURIComponent(String(V[p]))),o.push(S)}}return this.i=o.join("&")};function Pi(o,l){return l=String(l),o.j&&(l=l.toLowerCase()),l}function cy(o,l){l&&!o.j&&(Ar(o),o.i=null,o.g.forEach(function(h,p){var S=p.toLowerCase();p!=S&&(sh(this,p),ah(this,S,h))},o)),o.j=l}function ly(o,l){const h=new B;if(c.Image){const p=new Image;p.onload=E(br,h,"TestLoadImage: loaded",!0,l,p),p.onerror=E(br,h,"TestLoadImage: error",!1,l,p),p.onabort=E(br,h,"TestLoadImage: abort",!1,l,p),p.ontimeout=E(br,h,"TestLoadImage: timeout",!1,l,p),c.setTimeout(function(){p.ontimeout&&p.ontimeout()},1e4),p.src=o}else l(!1)}function uy(o,l){const h=new B,p=new AbortController,S=setTimeout(()=>{p.abort(),br(h,"TestPingServer: timeout",!1,l)},1e4);fetch(o,{signal:p.signal}).then(C=>{clearTimeout(S),C.ok?br(h,"TestPingServer: ok",!0,l):br(h,"TestPingServer: server error",!1,l)}).catch(()=>{clearTimeout(S),br(h,"TestPingServer: error",!1,l)})}function br(o,l,h,p,S){try{S&&(S.onload=null,S.onerror=null,S.onabort=null,S.ontimeout=null),p(h)}catch{}}function hy(){this.g=new Ut}function dy(o,l,h){const p=h||"";try{th(o,function(S,C){let V=S;d(S)&&(V=En(S)),l.push(p+C+"="+encodeURIComponent(V))})}catch(S){throw l.push(p+"type="+encodeURIComponent("_badmap")),S}}function No(o){this.l=o.Ub||null,this.j=o.eb||!1}R(No,pn),No.prototype.g=function(){return new Mo(this.l,this.j)},No.prototype.i=(function(o){return function(){return o}})({});function Mo(o,l){He.call(this),this.D=o,this.o=l,this.m=void 0,this.status=this.readyState=0,this.responseType=this.responseText=this.response=this.statusText="",this.onreadystatechange=null,this.u=new Headers,this.h=null,this.B="GET",this.A="",this.g=!1,this.v=this.j=this.l=null}R(Mo,He),n=Mo.prototype,n.open=function(o,l){if(this.readyState!=0)throw this.abort(),Error("Error reopening a connection");this.B=o,this.A=l,this.readyState=1,Ts(this)},n.send=function(o){if(this.readyState!=1)throw this.abort(),Error("need to call open() first. ");this.g=!0;const l={headers:this.u,method:this.B,credentials:this.m,cache:void 0};o&&(l.body=o),(this.D||c).fetch(new Request(this.A,l)).then(this.Sa.bind(this),this.ga.bind(this))},n.abort=function(){this.response=this.responseText="",this.u=new Headers,this.status=0,this.j&&this.j.cancel("Request was aborted.").catch(()=>{}),1<=this.readyState&&this.g&&this.readyState!=4&&(this.g=!1,Es(this)),this.readyState=0},n.Sa=function(o){if(this.g&&(this.l=o,this.h||(this.status=this.l.status,this.statusText=this.l.statusText,this.h=o.headers,this.readyState=2,Ts(this)),this.g&&(this.readyState=3,Ts(this),this.g)))if(this.responseType==="arraybuffer")o.arrayBuffer().then(this.Qa.bind(this),this.ga.bind(this));else if(typeof c.ReadableStream<"u"&&"body"in o){if(this.j=o.body.getReader(),this.o){if(this.responseType)throw Error('responseType must be empty for "streamBinaryChunks" mode responses.');this.response=[]}else this.response=this.responseText="",this.v=new TextDecoder;ch(this)}else o.text().then(this.Ra.bind(this),this.ga.bind(this))};function ch(o){o.j.read().then(o.Pa.bind(o)).catch(o.ga.bind(o))}n.Pa=function(o){if(this.g){if(this.o&&o.value)this.response.push(o.value);else if(!this.o){var l=o.value?o.value:new Uint8Array(0);(l=this.v.decode(l,{stream:!o.done}))&&(this.response=this.responseText+=l)}o.done?Es(this):Ts(this),this.readyState==3&&ch(this)}},n.Ra=function(o){this.g&&(this.response=this.responseText=o,Es(this))},n.Qa=function(o){this.g&&(this.response=o,Es(this))},n.ga=function(){this.g&&Es(this)};function Es(o){o.readyState=4,o.l=null,o.j=null,o.v=null,Ts(o)}n.setRequestHeader=function(o,l){this.u.append(o,l)},n.getResponseHeader=function(o){return this.h&&this.h.get(o.toLowerCase())||""},n.getAllResponseHeaders=function(){if(!this.h)return"";const o=[],l=this.h.entries();for(var h=l.next();!h.done;)h=h.value,o.push(h[0]+": "+h[1]),h=l.next();return o.join(`\r
`)};function Ts(o){o.onreadystatechange&&o.onreadystatechange.call(o)}Object.defineProperty(Mo.prototype,"withCredentials",{get:function(){return this.m==="include"},set:function(o){this.m=o?"include":"same-origin"}});function lh(o){let l="";return se(o,function(h,p){l+=p,l+=":",l+=h,l+=`\r
`}),l}function Oc(o,l,h){e:{for(p in h){var p=!1;break e}p=!0}p||(h=lh(h),typeof o=="string"?h!=null&&encodeURIComponent(String(h)):it(o,l,h))}function ft(o){He.call(this),this.headers=new Map,this.o=o||null,this.h=!1,this.v=this.g=null,this.D="",this.m=0,this.l="",this.j=this.B=this.u=this.A=!1,this.I=null,this.H="",this.J=!1}R(ft,He);var fy=/^https?$/i,py=["POST","PUT"];n=ft.prototype,n.Ha=function(o){this.J=o},n.ea=function(o,l,h,p){if(this.g)throw Error("[goog.net.XhrIo] Object is active with another request="+this.D+"; newUri="+o);l=l?l.toUpperCase():"GET",this.D=o,this.l="",this.m=0,this.A=!1,this.h=!0,this.g=this.o?this.o.g():xe.g(),this.v=this.o?ce(this.o):ce(xe),this.g.onreadystatechange=m(this.Ea,this);try{this.B=!0,this.g.open(l,String(o),!0),this.B=!1}catch(C){uh(this,C);return}if(o=h||"",h=new Map(this.headers),p)if(Object.getPrototypeOf(p)===Object.prototype)for(var S in p)h.set(S,p[S]);else if(typeof p.keys=="function"&&typeof p.get=="function")for(const C of p.keys())h.set(C,p.get(C));else throw Error("Unknown input type for opt_headers: "+String(p));p=Array.from(h.keys()).find(C=>C.toLowerCase()=="content-type"),S=c.FormData&&o instanceof c.FormData,!(0<=Array.prototype.indexOf.call(py,l,void 0))||p||S||h.set("Content-Type","application/x-www-form-urlencoded;charset=utf-8");for(const[C,V]of h)this.g.setRequestHeader(C,V);this.H&&(this.g.responseType=this.H),"withCredentials"in this.g&&this.g.withCredentials!==this.J&&(this.g.withCredentials=this.J);try{fh(this),this.u=!0,this.g.send(o),this.u=!1}catch(C){uh(this,C)}};function uh(o,l){o.h=!1,o.g&&(o.j=!0,o.g.abort(),o.j=!1),o.l=l,o.m=5,hh(o),Vo(o)}function hh(o){o.A||(o.A=!0,ye(o,"complete"),ye(o,"error"))}n.abort=function(o){this.g&&this.h&&(this.h=!1,this.j=!0,this.g.abort(),this.j=!1,this.m=o||7,ye(this,"complete"),ye(this,"abort"),Vo(this))},n.N=function(){this.g&&(this.h&&(this.h=!1,this.j=!0,this.g.abort(),this.j=!1),Vo(this,!0)),ft.aa.N.call(this)},n.Ea=function(){this.s||(this.B||this.u||this.j?dh(this):this.bb())},n.bb=function(){dh(this)};function dh(o){if(o.h&&typeof a<"u"&&(!o.v[1]||ur(o)!=4||o.Z()!=2)){if(o.u&&ur(o)==4)St(o.Ea,0,o);else if(ye(o,"readystatechange"),ur(o)==4){o.h=!1;try{const V=o.Z();e:switch(V){case 200:case 201:case 202:case 204:case 206:case 304:case 1223:var l=!0;break e;default:l=!1}var h;if(!(h=l)){var p;if(p=V===0){var S=String(o.D).match(nh)[1]||null;!S&&c.self&&c.self.location&&(S=c.self.location.protocol.slice(0,-1)),p=!fy.test(S?S.toLowerCase():"")}h=p}if(h)ye(o,"complete"),ye(o,"success");else{o.m=6;try{var C=2<ur(o)?o.g.statusText:""}catch{C=""}o.l=C+" ["+o.Z()+"]",hh(o)}}finally{Vo(o)}}}}function Vo(o,l){if(o.g){fh(o);const h=o.g,p=o.v[0]?()=>{}:null;o.g=null,o.v=null,l||ye(o,"ready");try{h.onreadystatechange=p}catch{}}}function fh(o){o.I&&(c.clearTimeout(o.I),o.I=null)}n.isActive=function(){return!!this.g};function ur(o){return o.g?o.g.readyState:0}n.Z=function(){try{return 2<ur(this)?this.g.status:-1}catch{return-1}},n.oa=function(){try{return this.g?this.g.responseText:""}catch{return""}},n.Oa=function(o){if(this.g){var l=this.g.responseText;return o&&l.indexOf(o)==0&&(l=l.substring(o.length)),jn(l)}};function ph(o){try{if(!o.g)return null;if("response"in o.g)return o.g.response;switch(o.H){case"":case"text":return o.g.responseText;case"arraybuffer":if("mozResponseArrayBuffer"in o.g)return o.g.mozResponseArrayBuffer}return null}catch{return null}}function my(o){const l={};o=(o.g&&2<=ur(o)&&o.g.getAllResponseHeaders()||"").split(`\r
`);for(let p=0;p<o.length;p++){if(F(o[p]))continue;var h=A(o[p]);const S=h[0];if(h=h[1],typeof h!="string")continue;h=h.trim();const C=l[S]||[];l[S]=C,C.push(h)}w(l,function(p){return p.join(", ")})}n.Ba=function(){return this.m},n.Ka=function(){return typeof this.l=="string"?this.l:String(this.l)};function ws(o,l,h){return h&&h.internalChannelParams&&h.internalChannelParams[o]||l}function mh(o){this.Aa=0,this.i=[],this.j=new B,this.ia=this.qa=this.I=this.W=this.g=this.ya=this.D=this.H=this.m=this.S=this.o=null,this.Ya=this.U=0,this.Va=ws("failFast",!1,o),this.F=this.C=this.u=this.s=this.l=null,this.X=!0,this.za=this.T=-1,this.Y=this.v=this.B=0,this.Ta=ws("baseRetryDelayMs",5e3,o),this.cb=ws("retryDelaySeedMs",1e4,o),this.Wa=ws("forwardChannelMaxRetries",2,o),this.wa=ws("forwardChannelRequestTimeoutMs",2e4,o),this.pa=o&&o.xmlHttpFactory||void 0,this.Xa=o&&o.Tb||void 0,this.Ca=o&&o.useFetchStreams||!1,this.L=void 0,this.J=o&&o.supportsCrossDomainXhr||!1,this.K="",this.h=new Ir(o&&o.concurrentRequestLimit),this.Da=new hy,this.P=o&&o.fastHandshake||!1,this.O=o&&o.encodeInitMessageHeaders||!1,this.P&&this.O&&(this.O=!1),this.Ua=o&&o.Rb||!1,o&&o.xa&&this.j.xa(),o&&o.forceLongPolling&&(this.X=!1),this.ba=!this.P&&this.X&&o&&o.detectBufferingProxy||!1,this.ja=void 0,o&&o.longPollingTimeout&&0<o.longPollingTimeout&&(this.ja=o.longPollingTimeout),this.ca=void 0,this.R=0,this.M=!1,this.ka=this.A=null}n=mh.prototype,n.la=8,n.G=1,n.connect=function(o,l,h,p){ie(0),this.W=o,this.H=l||{},h&&p!==void 0&&(this.H.OSID=h,this.H.OAID=p),this.F=this.X,this.I=Ah(this,null,this.W),Lo(this)};function Lc(o){if(gh(o),o.G==3){var l=o.U++,h=lr(o.I);if(it(h,"SID",o.K),it(h,"RID",l),it(h,"TYPE","terminate"),Is(o,h),l=new Ce(o,o.j,l),l.L=2,l.v=xo(lr(h)),h=!1,c.navigator&&c.navigator.sendBeacon)try{h=c.navigator.sendBeacon(l.v.toString(),"")}catch{}!h&&c.Image&&(new Image().src=l.v,h=!0),h||(l.g=bh(l.j,null),l.g.ea(l.v)),l.F=Date.now(),mt(l)}Ih(o)}function Oo(o){o.g&&(Uc(o),o.g.cancel(),o.g=null)}function gh(o){Oo(o),o.u&&(c.clearTimeout(o.u),o.u=null),Fo(o),o.h.cancel(),o.s&&(typeof o.s=="number"&&c.clearTimeout(o.s),o.s=null)}function Lo(o){if(!Zr(o.h)&&!o.s){o.s=!0;var l=o.Ga;ue||b(),ke||(ue(),ke=!0),Le.add(l,o),o.B=0}}function gy(o,l){return Mn(o.h)>=o.h.j-(o.s?1:0)?!1:o.s?(o.i=l.D.concat(o.i),!0):o.G==1||o.G==2||o.B>=(o.Va?0:o.Wa)?!1:(o.s=Q(m(o.Ga,o,l),wh(o,o.B)),o.B++,!0)}n.Ga=function(o){if(this.s)if(this.s=null,this.G==1){if(!o){this.U=Math.floor(1e5*Math.random()),o=this.U++;const S=new Ce(this,this.j,o);let C=this.o;if(this.S&&(C?(C=y(C),_(C,this.S)):C=this.S),this.m!==null||this.O||(S.H=C,C=null),this.P)e:{for(var l=0,h=0;h<this.i.length;h++){t:{var p=this.i[h];if("__data__"in p.map&&(p=p.map.__data__,typeof p=="string")){p=p.length;break t}p=void 0}if(p===void 0)break;if(l+=p,4096<l){l=h;break e}if(l===4096||h===this.i.length-1){l=h+1;break e}}l=1e3}else l=1e3;l=_h(this,S,l),h=lr(this.I),it(h,"RID",o),it(h,"CVER",22),this.D&&it(h,"X-HTTP-Session-Id",this.D),Is(this,h),C&&(this.O?l="headers="+encodeURIComponent(String(lh(C)))+"&"+l:this.m&&Oc(h,this.m,C)),Vc(this.h,S),this.Ua&&it(h,"TYPE","init"),this.P?(it(h,"$req",l),it(h,"SID","null"),S.T=!0,at(S,h,null)):at(S,h,l),this.G=2}}else this.G==3&&(o?yh(this,o):this.i.length==0||Zr(this.h)||yh(this))};function yh(o,l){var h;l?h=l.l:h=o.U++;const p=lr(o.I);it(p,"SID",o.K),it(p,"RID",h),it(p,"AID",o.T),Is(o,p),o.m&&o.o&&Oc(p,o.m,o.o),h=new Ce(o,o.j,h,o.B+1),o.m===null&&(h.H=o.o),l&&(o.i=l.D.concat(o.i)),l=_h(o,h,1e3),h.I=Math.round(.5*o.wa)+Math.round(.5*o.wa*Math.random()),Vc(o.h,h),at(h,p,l)}function Is(o,l){o.H&&se(o.H,function(h,p){it(l,p,h)}),o.l&&th({},function(h,p){it(l,p,h)})}function _h(o,l,h){h=Math.min(o.i.length,h);var p=o.l?m(o.l.Na,o.l,o):null;e:{var S=o.i;let C=-1;for(;;){const V=["count="+h];C==-1?0<h?(C=S[0].g,V.push("ofs="+C)):C=0:V.push("ofs="+C);let Ze=!0;for(let qt=0;qt<h;qt++){let Oe=S[qt].g;const Qt=S[qt].map;if(Oe-=C,0>Oe)C=Math.max(0,S[qt].g-100),Ze=!1;else try{dy(Qt,V,"req"+Oe+"_")}catch{p&&p(Qt)}}if(Ze){p=V.join("&");break e}}}return o=o.i.splice(0,h),l.D=o,p}function vh(o){if(!o.g&&!o.u){o.Y=1;var l=o.Fa;ue||b(),ke||(ue(),ke=!0),Le.add(l,o),o.v=0}}function Fc(o){return o.g||o.u||3<=o.v?!1:(o.Y++,o.u=Q(m(o.Fa,o),wh(o,o.v)),o.v++,!0)}n.Fa=function(){if(this.u=null,Eh(this),this.ba&&!(this.M||this.g==null||0>=this.R)){var o=2*this.R;this.j.info("BP detection timer enabled: "+o),this.A=Q(m(this.ab,this),o)}},n.ab=function(){this.A&&(this.A=null,this.j.info("BP detection timeout reached."),this.j.info("Buffering proxy detected and switch to long-polling!"),this.F=!1,this.M=!0,ie(10),Oo(this),Eh(this))};function Uc(o){o.A!=null&&(c.clearTimeout(o.A),o.A=null)}function Eh(o){o.g=new Ce(o,o.j,"rpc",o.Y),o.m===null&&(o.g.H=o.o),o.g.O=0;var l=lr(o.qa);it(l,"RID","rpc"),it(l,"SID",o.K),it(l,"AID",o.T),it(l,"CI",o.F?"0":"1"),!o.F&&o.ja&&it(l,"TO",o.ja),it(l,"TYPE","xmlhttp"),Is(o,l),o.m&&o.o&&Oc(l,o.m,o.o),o.L&&(o.g.I=o.L);var h=o.g;o=o.ia,h.L=1,h.v=xo(lr(l)),h.m=null,h.P=!0,Pt(h,o)}n.Za=function(){this.C!=null&&(this.C=null,Oo(this),Fc(this),ie(19))};function Fo(o){o.C!=null&&(c.clearTimeout(o.C),o.C=null)}function Th(o,l){var h=null;if(o.g==l){Fo(o),Uc(o),o.g=null;var p=2}else if(Mc(o.h,l))h=l.D,Zu(o.h,l),p=1;else return;if(o.G!=0){if(l.o)if(p==1){h=l.m?l.m.length:0,l=Date.now()-l.F;var S=o.B;p=Tt(),ye(p,new M(p,h)),Lo(o)}else vh(o);else if(S=l.s,S==3||S==0&&0<l.X||!(p==1&&gy(o,l)||p==2&&Fc(o)))switch(h&&0<h.length&&(l=o.h,l.i=l.i.concat(h)),S){case 1:ti(o,5);break;case 4:ti(o,10);break;case 3:ti(o,6);break;default:ti(o,2)}}}function wh(o,l){let h=o.Ta+Math.floor(Math.random()*o.cb);return o.isActive()||(h*=2),h*l}function ti(o,l){if(o.j.info("Error code "+l),l==2){var h=m(o.fb,o),p=o.Xa;const S=!p;p=new ei(p||"//www.google.com/images/cleardot.gif"),c.location&&c.location.protocol=="http"||ko(p,"https"),xo(p),S?ly(p.toString(),h):uy(p.toString(),h)}else ie(2);o.G=0,o.l&&o.l.sa(l),Ih(o),gh(o)}n.fb=function(o){o?(this.j.info("Successfully pinged google.com"),ie(2)):(this.j.info("Failed to ping google.com"),ie(1))};function Ih(o){if(o.G=0,o.ka=[],o.l){const l=eh(o.h);(l.length!=0||o.i.length!=0)&&(k(o.ka,l),k(o.ka,o.i),o.h.i.length=0,N(o.i),o.i.length=0),o.l.ra()}}function Ah(o,l,h){var p=h instanceof ei?lr(h):new ei(h);if(p.g!="")l&&(p.g=l+"."+p.g),Do(p,p.s);else{var S=c.location;p=S.protocol,l=l?l+"."+S.hostname:S.hostname,S=+S.port;var C=new ei(null);p&&ko(C,p),l&&(C.g=l),S&&Do(C,S),h&&(C.l=h),p=C}return h=o.D,l=o.ya,h&&l&&it(p,h,l),it(p,"VER",o.la),Is(o,p),p}function bh(o,l,h){if(l&&!o.J)throw Error("Can't create secondary domain capable XhrIo object.");return l=o.Ca&&!o.pa?new ft(new No({eb:h})):new ft(o.pa),l.Ha(o.J),l}n.isActive=function(){return!!this.l&&this.l.isActive(this)};function Sh(){}n=Sh.prototype,n.ua=function(){},n.ta=function(){},n.sa=function(){},n.ra=function(){},n.isActive=function(){return!0},n.Na=function(){};function Uo(){}Uo.prototype.g=function(o,l){return new Tn(o,l)};function Tn(o,l){He.call(this),this.g=new mh(l),this.l=o,this.h=l&&l.messageUrlParams||null,o=l&&l.messageHeaders||null,l&&l.clientProtocolHeaderRequired&&(o?o["X-Client-Protocol"]="webchannel":o={"X-Client-Protocol":"webchannel"}),this.g.o=o,o=l&&l.initMessageHeaders||null,l&&l.messageContentType&&(o?o["X-WebChannel-Content-Type"]=l.messageContentType:o={"X-WebChannel-Content-Type":l.messageContentType}),l&&l.va&&(o?o["X-WebChannel-Client-Profile"]=l.va:o={"X-WebChannel-Client-Profile":l.va}),this.g.S=o,(o=l&&l.Sb)&&!F(o)&&(this.g.m=o),this.v=l&&l.supportsCrossDomainXhr||!1,this.u=l&&l.sendRawJson||!1,(l=l&&l.httpSessionIdParam)&&!F(l)&&(this.g.D=l,o=this.h,o!==null&&l in o&&(o=this.h,l in o&&delete o[l])),this.j=new Ci(this)}R(Tn,He),Tn.prototype.m=function(){this.g.l=this.j,this.v&&(this.g.J=!0),this.g.connect(this.l,this.h||void 0)},Tn.prototype.close=function(){Lc(this.g)},Tn.prototype.o=function(o){var l=this.g;if(typeof o=="string"){var h={};h.__data__=o,o=h}else this.u&&(h={},h.__data__=En(o),o=h);l.i.push(new Rn(l.Ya++,o)),l.G==3&&Lo(l)},Tn.prototype.N=function(){this.g.l=null,delete this.j,Lc(this.g),delete this.g,Tn.aa.N.call(this)};function Rh(o){G.call(this),o.__headers__&&(this.headers=o.__headers__,this.statusCode=o.__status__,delete o.__headers__,delete o.__status__);var l=o.__sm__;if(l){e:{for(const h in l){o=h;break e}o=void 0}(this.i=o)&&(o=this.i,l=l!==null&&o in l?l[o]:void 0),this.data=l}else this.data=o}R(Rh,G);function Ph(){_e.call(this),this.status=1}R(Ph,_e);function Ci(o){this.g=o}R(Ci,Sh),Ci.prototype.ua=function(){ye(this.g,"a")},Ci.prototype.ta=function(o){ye(this.g,new Rh(o))},Ci.prototype.sa=function(o){ye(this.g,new Ph)},Ci.prototype.ra=function(){ye(this.g,"b")},Uo.prototype.createWebChannel=Uo.prototype.g,Tn.prototype.send=Tn.prototype.o,Tn.prototype.open=Tn.prototype.m,Tn.prototype.close=Tn.prototype.close,fm=function(){return new Uo},dm=function(){return Tt()},hm=We,bl={mb:0,pb:1,qb:2,Jb:3,Ob:4,Lb:5,Mb:6,Kb:7,Ib:8,Nb:9,PROXY:10,NOPROXY:11,Gb:12,Cb:13,Db:14,Bb:15,Eb:16,Fb:17,ib:18,hb:19,jb:20},Ge.NO_ERROR=0,Ge.TIMEOUT=8,Ge.HTTP_ERROR=6,va=Ge,Ke.COMPLETE="complete",um=Ke,on.EventType=Z,Z.OPEN="a",Z.CLOSE="b",Z.ERROR="c",Z.MESSAGE="d",He.prototype.listen=He.prototype.K,Ms=on,ft.prototype.listenOnce=ft.prototype.L,ft.prototype.getLastError=ft.prototype.Ka,ft.prototype.getLastErrorCode=ft.prototype.Ba,ft.prototype.getStatus=ft.prototype.Z,ft.prototype.getResponseJson=ft.prototype.Oa,ft.prototype.getResponseText=ft.prototype.oa,ft.prototype.send=ft.prototype.ea,ft.prototype.setWithCredentials=ft.prototype.Ha,lm=ft}).apply(typeof na<"u"?na:typeof self<"u"?self:typeof window<"u"?window:{});const Cd="@firebase/firestore",kd="4.8.0";/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class en{constructor(e){this.uid=e}isAuthenticated(){return this.uid!=null}toKey(){return this.isAuthenticated()?"uid:"+this.uid:"anonymous-user"}isEqual(e){return e.uid===this.uid}}en.UNAUTHENTICATED=new en(null),en.GOOGLE_CREDENTIALS=new en("google-credentials-uid"),en.FIRST_PARTY=new en("first-party-uid"),en.MOCK_USER=new en("mock-user");/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */let ds="11.10.0";/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const wi=new Zl("@firebase/firestore");function Oi(){return wi.logLevel}function $(n,...e){if(wi.logLevel<=Re.DEBUG){const t=e.map(fu);wi.debug(`Firestore (${ds}): ${n}`,...t)}}function Er(n,...e){if(wi.logLevel<=Re.ERROR){const t=e.map(fu);wi.error(`Firestore (${ds}): ${n}`,...t)}}function jr(n,...e){if(wi.logLevel<=Re.WARN){const t=e.map(fu);wi.warn(`Firestore (${ds}): ${n}`,...t)}}function fu(n){if(typeof n=="string")return n;try{/**
* @license
* Copyright 2020 Google LLC
*
* Licensed under the Apache License, Version 2.0 (the "License");
* you may not use this file except in compliance with the License.
* You may obtain a copy of the License at
*
*   http://www.apache.org/licenses/LICENSE-2.0
*
* Unless required by applicable law or agreed to in writing, software
* distributed under the License is distributed on an "AS IS" BASIS,
* WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
* See the License for the specific language governing permissions and
* limitations under the License.
*/return(function(t){return JSON.stringify(t)})(n)}catch{return n}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function ae(n,e,t){let r="Unexpected state";typeof e=="string"?r=e:t=e,pm(n,r,t)}function pm(n,e,t){let r=`FIRESTORE (${ds}) INTERNAL ASSERTION FAILED: ${e} (ID: ${n.toString(16)})`;if(t!==void 0)try{r+=" CONTEXT: "+JSON.stringify(t)}catch{r+=" CONTEXT: "+t}throw Er(r),new Error(r)}function Be(n,e,t,r){let i="Unexpected state";typeof t=="string"?i=t:r=t,n||pm(e,i,r)}function pe(n,e){return n}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const D={OK:"ok",CANCELLED:"cancelled",UNKNOWN:"unknown",INVALID_ARGUMENT:"invalid-argument",DEADLINE_EXCEEDED:"deadline-exceeded",NOT_FOUND:"not-found",ALREADY_EXISTS:"already-exists",PERMISSION_DENIED:"permission-denied",UNAUTHENTICATED:"unauthenticated",RESOURCE_EXHAUSTED:"resource-exhausted",FAILED_PRECONDITION:"failed-precondition",ABORTED:"aborted",OUT_OF_RANGE:"out-of-range",UNIMPLEMENTED:"unimplemented",INTERNAL:"internal",UNAVAILABLE:"unavailable",DATA_LOSS:"data-loss"};class j extends wr{constructor(e,t){super(e,t),this.code=e,this.message=t,this.toString=()=>`${this.name}: [code=${this.code}]: ${this.message}`}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class fi{constructor(){this.promise=new Promise(((e,t)=>{this.resolve=e,this.reject=t}))}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class mm{constructor(e,t){this.user=t,this.type="OAuth",this.headers=new Map,this.headers.set("Authorization",`Bearer ${e}`)}}class $E{getToken(){return Promise.resolve(null)}invalidateToken(){}start(e,t){e.enqueueRetryable((()=>t(en.UNAUTHENTICATED)))}shutdown(){}}class zE{constructor(e){this.token=e,this.changeListener=null}getToken(){return Promise.resolve(this.token)}invalidateToken(){}start(e,t){this.changeListener=t,e.enqueueRetryable((()=>t(this.token.user)))}shutdown(){this.changeListener=null}}class jE{constructor(e){this.t=e,this.currentUser=en.UNAUTHENTICATED,this.i=0,this.forceRefresh=!1,this.auth=null}start(e,t){Be(this.o===void 0,42304);let r=this.i;const i=u=>this.i!==r?(r=this.i,t(u)):Promise.resolve();let s=new fi;this.o=()=>{this.i++,this.currentUser=this.u(),s.resolve(),s=new fi,e.enqueueRetryable((()=>i(this.currentUser)))};const a=()=>{const u=s;e.enqueueRetryable((async()=>{await u.promise,await i(this.currentUser)}))},c=u=>{$("FirebaseAuthCredentialsProvider","Auth detected"),this.auth=u,this.o&&(this.auth.addAuthTokenListener(this.o),a())};this.t.onInit((u=>c(u))),setTimeout((()=>{if(!this.auth){const u=this.t.getImmediate({optional:!0});u?c(u):($("FirebaseAuthCredentialsProvider","Auth not yet detected"),s.resolve(),s=new fi)}}),0),a()}getToken(){const e=this.i,t=this.forceRefresh;return this.forceRefresh=!1,this.auth?this.auth.getToken(t).then((r=>this.i!==e?($("FirebaseAuthCredentialsProvider","getToken aborted due to token change."),this.getToken()):r?(Be(typeof r.accessToken=="string",31837,{l:r}),new mm(r.accessToken,this.currentUser)):null)):Promise.resolve(null)}invalidateToken(){this.forceRefresh=!0}shutdown(){this.auth&&this.o&&this.auth.removeAuthTokenListener(this.o),this.o=void 0}u(){const e=this.auth&&this.auth.getUid();return Be(e===null||typeof e=="string",2055,{h:e}),new en(e)}}class HE{constructor(e,t,r){this.P=e,this.T=t,this.I=r,this.type="FirstParty",this.user=en.FIRST_PARTY,this.A=new Map}R(){return this.I?this.I():null}get headers(){this.A.set("X-Goog-AuthUser",this.P);const e=this.R();return e&&this.A.set("Authorization",e),this.T&&this.A.set("X-Goog-Iam-Authorization-Token",this.T),this.A}}class WE{constructor(e,t,r){this.P=e,this.T=t,this.I=r}getToken(){return Promise.resolve(new HE(this.P,this.T,this.I))}start(e,t){e.enqueueRetryable((()=>t(en.FIRST_PARTY)))}shutdown(){}invalidateToken(){}}class Dd{constructor(e){this.value=e,this.type="AppCheck",this.headers=new Map,e&&e.length>0&&this.headers.set("x-firebase-appcheck",this.value)}}class GE{constructor(e,t){this.V=t,this.forceRefresh=!1,this.appCheck=null,this.m=null,this.p=null,Ln(e)&&e.settings.appCheckToken&&(this.p=e.settings.appCheckToken)}start(e,t){Be(this.o===void 0,3512);const r=s=>{s.error!=null&&$("FirebaseAppCheckTokenProvider",`Error getting App Check token; using placeholder token instead. Error: ${s.error.message}`);const a=s.token!==this.m;return this.m=s.token,$("FirebaseAppCheckTokenProvider",`Received ${a?"new":"existing"} token.`),a?t(s.token):Promise.resolve()};this.o=s=>{e.enqueueRetryable((()=>r(s)))};const i=s=>{$("FirebaseAppCheckTokenProvider","AppCheck detected"),this.appCheck=s,this.o&&this.appCheck.addTokenListener(this.o)};this.V.onInit((s=>i(s))),setTimeout((()=>{if(!this.appCheck){const s=this.V.getImmediate({optional:!0});s?i(s):$("FirebaseAppCheckTokenProvider","AppCheck not yet detected")}}),0)}getToken(){if(this.p)return Promise.resolve(new Dd(this.p));const e=this.forceRefresh;return this.forceRefresh=!1,this.appCheck?this.appCheck.getToken(e).then((t=>t?(Be(typeof t.token=="string",44558,{tokenResult:t}),this.m=t.token,new Dd(t.token)):null)):Promise.resolve(null)}invalidateToken(){this.forceRefresh=!0}shutdown(){this.appCheck&&this.o&&this.appCheck.removeTokenListener(this.o),this.o=void 0}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function KE(n){const e=typeof self<"u"&&(self.crypto||self.msCrypto),t=new Uint8Array(n);if(e&&typeof e.getRandomValues=="function")e.getRandomValues(t);else for(let r=0;r<n;r++)t[r]=Math.floor(256*Math.random());return t}/**
 * @license
 * Copyright 2023 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function gm(){return new TextEncoder}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class pu{static newId(){const e="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",t=62*Math.floor(4.129032258064516);let r="";for(;r.length<20;){const i=KE(40);for(let s=0;s<i.length;++s)r.length<20&&i[s]<t&&(r+=e.charAt(i[s]%62))}return r}}function Ie(n,e){return n<e?-1:n>e?1:0}function Sl(n,e){let t=0;for(;t<n.length&&t<e.length;){const r=n.codePointAt(t),i=e.codePointAt(t);if(r!==i){if(r<128&&i<128)return Ie(r,i);{const s=gm(),a=QE(s.encode(xd(n,t)),s.encode(xd(e,t)));return a!==0?a:Ie(r,i)}}t+=r>65535?2:1}return Ie(n.length,e.length)}function xd(n,e){return n.codePointAt(e)>65535?n.substring(e,e+2):n.substring(e,e+1)}function QE(n,e){for(let t=0;t<n.length&&t<e.length;++t)if(n[t]!==e[t])return Ie(n[t],e[t]);return Ie(n.length,e.length)}function rs(n,e,t){return n.length===e.length&&n.every(((r,i)=>t(r,e[i])))}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Nd="__name__";class Kn{constructor(e,t,r){t===void 0?t=0:t>e.length&&ae(637,{offset:t,range:e.length}),r===void 0?r=e.length-t:r>e.length-t&&ae(1746,{length:r,range:e.length-t}),this.segments=e,this.offset=t,this.len=r}get length(){return this.len}isEqual(e){return Kn.comparator(this,e)===0}child(e){const t=this.segments.slice(this.offset,this.limit());return e instanceof Kn?e.forEach((r=>{t.push(r)})):t.push(e),this.construct(t)}limit(){return this.offset+this.length}popFirst(e){return e=e===void 0?1:e,this.construct(this.segments,this.offset+e,this.length-e)}popLast(){return this.construct(this.segments,this.offset,this.length-1)}firstSegment(){return this.segments[this.offset]}lastSegment(){return this.get(this.length-1)}get(e){return this.segments[this.offset+e]}isEmpty(){return this.length===0}isPrefixOf(e){if(e.length<this.length)return!1;for(let t=0;t<this.length;t++)if(this.get(t)!==e.get(t))return!1;return!0}isImmediateParentOf(e){if(this.length+1!==e.length)return!1;for(let t=0;t<this.length;t++)if(this.get(t)!==e.get(t))return!1;return!0}forEach(e){for(let t=this.offset,r=this.limit();t<r;t++)e(this.segments[t])}toArray(){return this.segments.slice(this.offset,this.limit())}static comparator(e,t){const r=Math.min(e.length,t.length);for(let i=0;i<r;i++){const s=Kn.compareSegments(e.get(i),t.get(i));if(s!==0)return s}return Ie(e.length,t.length)}static compareSegments(e,t){const r=Kn.isNumericId(e),i=Kn.isNumericId(t);return r&&!i?-1:!r&&i?1:r&&i?Kn.extractNumericId(e).compare(Kn.extractNumericId(t)):Sl(e,t)}static isNumericId(e){return e.startsWith("__id")&&e.endsWith("__")}static extractNumericId(e){return Br.fromString(e.substring(4,e.length-2))}}class tt extends Kn{construct(e,t,r){return new tt(e,t,r)}canonicalString(){return this.toArray().join("/")}toString(){return this.canonicalString()}toUriEncodedString(){return this.toArray().map(encodeURIComponent).join("/")}static fromString(...e){const t=[];for(const r of e){if(r.indexOf("//")>=0)throw new j(D.INVALID_ARGUMENT,`Invalid segment (${r}). Paths must not contain // in them.`);t.push(...r.split("/").filter((i=>i.length>0)))}return new tt(t)}static emptyPath(){return new tt([])}}const YE=/^[_a-zA-Z][_a-zA-Z0-9]*$/;class zt extends Kn{construct(e,t,r){return new zt(e,t,r)}static isValidIdentifier(e){return YE.test(e)}canonicalString(){return this.toArray().map((e=>(e=e.replace(/\\/g,"\\\\").replace(/`/g,"\\`"),zt.isValidIdentifier(e)||(e="`"+e+"`"),e))).join(".")}toString(){return this.canonicalString()}isKeyField(){return this.length===1&&this.get(0)===Nd}static keyField(){return new zt([Nd])}static fromServerFormat(e){const t=[];let r="",i=0;const s=()=>{if(r.length===0)throw new j(D.INVALID_ARGUMENT,`Invalid field path (${e}). Paths must not be empty, begin with '.', end with '.', or contain '..'`);t.push(r),r=""};let a=!1;for(;i<e.length;){const c=e[i];if(c==="\\"){if(i+1===e.length)throw new j(D.INVALID_ARGUMENT,"Path has trailing escape character: "+e);const u=e[i+1];if(u!=="\\"&&u!=="."&&u!=="`")throw new j(D.INVALID_ARGUMENT,"Path has invalid escape sequence: "+e);r+=u,i+=2}else c==="`"?(a=!a,i++):c!=="."||a?(r+=c,i++):(s(),i++)}if(s(),a)throw new j(D.INVALID_ARGUMENT,"Unterminated ` in path: "+e);return new zt(t)}static emptyPath(){return new zt([])}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class re{constructor(e){this.path=e}static fromPath(e){return new re(tt.fromString(e))}static fromName(e){return new re(tt.fromString(e).popFirst(5))}static empty(){return new re(tt.emptyPath())}get collectionGroup(){return this.path.popLast().lastSegment()}hasCollectionId(e){return this.path.length>=2&&this.path.get(this.path.length-2)===e}getCollectionGroup(){return this.path.get(this.path.length-2)}getCollectionPath(){return this.path.popLast()}isEqual(e){return e!==null&&tt.comparator(this.path,e.path)===0}toString(){return this.path.toString()}static comparator(e,t){return tt.comparator(e.path,t.path)}static isDocumentKey(e){return e.length%2==0}static fromSegments(e){return new re(new tt(e.slice()))}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function ym(n,e,t){if(!t)throw new j(D.INVALID_ARGUMENT,`Function ${n}() cannot be called with an empty ${e}.`)}function XE(n,e,t,r){if(e===!0&&r===!0)throw new j(D.INVALID_ARGUMENT,`${n} and ${t} cannot be used together.`)}function Md(n){if(!re.isDocumentKey(n))throw new j(D.INVALID_ARGUMENT,`Invalid document reference. Document references must have an even number of segments, but ${n} has ${n.length}.`)}function Vd(n){if(re.isDocumentKey(n))throw new j(D.INVALID_ARGUMENT,`Invalid collection reference. Collection references must have an odd number of segments, but ${n} has ${n.length}.`)}function _m(n){return typeof n=="object"&&n!==null&&(Object.getPrototypeOf(n)===Object.prototype||Object.getPrototypeOf(n)===null)}function fc(n){if(n===void 0)return"undefined";if(n===null)return"null";if(typeof n=="string")return n.length>20&&(n=`${n.substring(0,20)}...`),JSON.stringify(n);if(typeof n=="number"||typeof n=="boolean")return""+n;if(typeof n=="object"){if(n instanceof Array)return"an array";{const e=(function(r){return r.constructor?r.constructor.name:null})(n);return e?`a custom ${e} object`:"an object"}}return typeof n=="function"?"a function":ae(12329,{type:typeof n})}function Jn(n,e){if("_delegate"in n&&(n=n._delegate),!(n instanceof e)){if(e.name===n.constructor.name)throw new j(D.INVALID_ARGUMENT,"Type does not match the expected instance. Did you pass a reference from a different Firestore SDK?");{const t=fc(n);throw new j(D.INVALID_ARGUMENT,`Expected type '${e.name}', but it was: ${t}`)}}return n}/**
 * @license
 * Copyright 2025 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function bt(n,e){const t={typeString:n};return e&&(t.value=e),t}function vo(n,e){if(!_m(n))throw new j(D.INVALID_ARGUMENT,"JSON must be an object");let t;for(const r in e)if(e[r]){const i=e[r].typeString,s="value"in e[r]?{value:e[r].value}:void 0;if(!(r in n)){t=`JSON missing required field: '${r}'`;break}const a=n[r];if(i&&typeof a!==i){t=`JSON field '${r}' must be a ${i}.`;break}if(s!==void 0&&a!==s.value){t=`Expected '${r}' field to equal '${s.value}'`;break}}if(t)throw new j(D.INVALID_ARGUMENT,t);return!0}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Od=-62135596800,Ld=1e6;class st{static now(){return st.fromMillis(Date.now())}static fromDate(e){return st.fromMillis(e.getTime())}static fromMillis(e){const t=Math.floor(e/1e3),r=Math.floor((e-1e3*t)*Ld);return new st(t,r)}constructor(e,t){if(this.seconds=e,this.nanoseconds=t,t<0)throw new j(D.INVALID_ARGUMENT,"Timestamp nanoseconds out of range: "+t);if(t>=1e9)throw new j(D.INVALID_ARGUMENT,"Timestamp nanoseconds out of range: "+t);if(e<Od)throw new j(D.INVALID_ARGUMENT,"Timestamp seconds out of range: "+e);if(e>=253402300800)throw new j(D.INVALID_ARGUMENT,"Timestamp seconds out of range: "+e)}toDate(){return new Date(this.toMillis())}toMillis(){return 1e3*this.seconds+this.nanoseconds/Ld}_compareTo(e){return this.seconds===e.seconds?Ie(this.nanoseconds,e.nanoseconds):Ie(this.seconds,e.seconds)}isEqual(e){return e.seconds===this.seconds&&e.nanoseconds===this.nanoseconds}toString(){return"Timestamp(seconds="+this.seconds+", nanoseconds="+this.nanoseconds+")"}toJSON(){return{type:st._jsonSchemaVersion,seconds:this.seconds,nanoseconds:this.nanoseconds}}static fromJSON(e){if(vo(e,st._jsonSchema))return new st(e.seconds,e.nanoseconds)}valueOf(){const e=this.seconds-Od;return String(e).padStart(12,"0")+"."+String(this.nanoseconds).padStart(9,"0")}}st._jsonSchemaVersion="firestore/timestamp/1.0",st._jsonSchema={type:bt("string",st._jsonSchemaVersion),seconds:bt("number"),nanoseconds:bt("number")};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class de{static fromTimestamp(e){return new de(e)}static min(){return new de(new st(0,0))}static max(){return new de(new st(253402300799,999999999))}constructor(e){this.timestamp=e}compareTo(e){return this.timestamp._compareTo(e.timestamp)}isEqual(e){return this.timestamp.isEqual(e.timestamp)}toMicroseconds(){return 1e6*this.timestamp.seconds+this.timestamp.nanoseconds/1e3}toString(){return"SnapshotVersion("+this.timestamp.toString()+")"}toTimestamp(){return this.timestamp}}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const oo=-1;function JE(n,e){const t=n.toTimestamp().seconds,r=n.toTimestamp().nanoseconds+1,i=de.fromTimestamp(r===1e9?new st(t+1,0):new st(t,r));return new Hr(i,re.empty(),e)}function ZE(n){return new Hr(n.readTime,n.key,oo)}class Hr{constructor(e,t,r){this.readTime=e,this.documentKey=t,this.largestBatchId=r}static min(){return new Hr(de.min(),re.empty(),oo)}static max(){return new Hr(de.max(),re.empty(),oo)}}function eT(n,e){let t=n.readTime.compareTo(e.readTime);return t!==0?t:(t=re.comparator(n.documentKey,e.documentKey),t!==0?t:Ie(n.largestBatchId,e.largestBatchId))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const tT="The current tab is not in the required state to perform this operation. It might be necessary to refresh the browser tab.";class nT{constructor(){this.onCommittedListeners=[]}addOnCommittedListener(e){this.onCommittedListeners.push(e)}raiseOnCommittedEvent(){this.onCommittedListeners.forEach((e=>e()))}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function fs(n){if(n.code!==D.FAILED_PRECONDITION||n.message!==tT)throw n;$("LocalStore","Unexpectedly lost primary lease")}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class x{constructor(e){this.nextCallback=null,this.catchCallback=null,this.result=void 0,this.error=void 0,this.isDone=!1,this.callbackAttached=!1,e((t=>{this.isDone=!0,this.result=t,this.nextCallback&&this.nextCallback(t)}),(t=>{this.isDone=!0,this.error=t,this.catchCallback&&this.catchCallback(t)}))}catch(e){return this.next(void 0,e)}next(e,t){return this.callbackAttached&&ae(59440),this.callbackAttached=!0,this.isDone?this.error?this.wrapFailure(t,this.error):this.wrapSuccess(e,this.result):new x(((r,i)=>{this.nextCallback=s=>{this.wrapSuccess(e,s).next(r,i)},this.catchCallback=s=>{this.wrapFailure(t,s).next(r,i)}}))}toPromise(){return new Promise(((e,t)=>{this.next(e,t)}))}wrapUserFunction(e){try{const t=e();return t instanceof x?t:x.resolve(t)}catch(t){return x.reject(t)}}wrapSuccess(e,t){return e?this.wrapUserFunction((()=>e(t))):x.resolve(t)}wrapFailure(e,t){return e?this.wrapUserFunction((()=>e(t))):x.reject(t)}static resolve(e){return new x(((t,r)=>{t(e)}))}static reject(e){return new x(((t,r)=>{r(e)}))}static waitFor(e){return new x(((t,r)=>{let i=0,s=0,a=!1;e.forEach((c=>{++i,c.next((()=>{++s,a&&s===i&&t()}),(u=>r(u)))})),a=!0,s===i&&t()}))}static or(e){let t=x.resolve(!1);for(const r of e)t=t.next((i=>i?x.resolve(i):r()));return t}static forEach(e,t){const r=[];return e.forEach(((i,s)=>{r.push(t.call(this,i,s))})),this.waitFor(r)}static mapArray(e,t){return new x(((r,i)=>{const s=e.length,a=new Array(s);let c=0;for(let u=0;u<s;u++){const d=u;t(e[d]).next((f=>{a[d]=f,++c,c===s&&r(a)}),(f=>i(f)))}}))}static doWhile(e,t){return new x(((r,i)=>{const s=()=>{e()===!0?t().next((()=>{s()}),i):r()};s()}))}}function rT(n){const e=n.match(/Android ([\d.]+)/i),t=e?e[1].split(".").slice(0,2).join("."):"-1";return Number(t)}function ps(n){return n.name==="IndexedDbTransactionError"}/**
 * @license
 * Copyright 2018 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class pc{constructor(e,t){this.previousValue=e,t&&(t.sequenceNumberHandler=r=>this._e(r),this.ae=r=>t.writeSequenceNumber(r))}_e(e){return this.previousValue=Math.max(e,this.previousValue),this.previousValue}next(){const e=++this.previousValue;return this.ae&&this.ae(e),e}}pc.ue=-1;/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const mu=-1;function mc(n){return n==null}function za(n){return n===0&&1/n==-1/0}function iT(n){return typeof n=="number"&&Number.isInteger(n)&&!za(n)&&n<=Number.MAX_SAFE_INTEGER&&n>=Number.MIN_SAFE_INTEGER}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const vm="";function sT(n){let e="";for(let t=0;t<n.length;t++)e.length>0&&(e=Fd(e)),e=oT(n.get(t),e);return Fd(e)}function oT(n,e){let t=e;const r=n.length;for(let i=0;i<r;i++){const s=n.charAt(i);switch(s){case"\0":t+="";break;case vm:t+="";break;default:t+=s}}return t}function Fd(n){return n+vm+""}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Ud(n){let e=0;for(const t in n)Object.prototype.hasOwnProperty.call(n,t)&&e++;return e}function Xr(n,e){for(const t in n)Object.prototype.hasOwnProperty.call(n,t)&&e(t,n[t])}function Em(n){for(const e in n)if(Object.prototype.hasOwnProperty.call(n,e))return!1;return!0}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class ct{constructor(e,t){this.comparator=e,this.root=t||$t.EMPTY}insert(e,t){return new ct(this.comparator,this.root.insert(e,t,this.comparator).copy(null,null,$t.BLACK,null,null))}remove(e){return new ct(this.comparator,this.root.remove(e,this.comparator).copy(null,null,$t.BLACK,null,null))}get(e){let t=this.root;for(;!t.isEmpty();){const r=this.comparator(e,t.key);if(r===0)return t.value;r<0?t=t.left:r>0&&(t=t.right)}return null}indexOf(e){let t=0,r=this.root;for(;!r.isEmpty();){const i=this.comparator(e,r.key);if(i===0)return t+r.left.size;i<0?r=r.left:(t+=r.left.size+1,r=r.right)}return-1}isEmpty(){return this.root.isEmpty()}get size(){return this.root.size}minKey(){return this.root.minKey()}maxKey(){return this.root.maxKey()}inorderTraversal(e){return this.root.inorderTraversal(e)}forEach(e){this.inorderTraversal(((t,r)=>(e(t,r),!1)))}toString(){const e=[];return this.inorderTraversal(((t,r)=>(e.push(`${t}:${r}`),!1))),`{${e.join(", ")}}`}reverseTraversal(e){return this.root.reverseTraversal(e)}getIterator(){return new ra(this.root,null,this.comparator,!1)}getIteratorFrom(e){return new ra(this.root,e,this.comparator,!1)}getReverseIterator(){return new ra(this.root,null,this.comparator,!0)}getReverseIteratorFrom(e){return new ra(this.root,e,this.comparator,!0)}}class ra{constructor(e,t,r,i){this.isReverse=i,this.nodeStack=[];let s=1;for(;!e.isEmpty();)if(s=t?r(e.key,t):1,t&&i&&(s*=-1),s<0)e=this.isReverse?e.left:e.right;else{if(s===0){this.nodeStack.push(e);break}this.nodeStack.push(e),e=this.isReverse?e.right:e.left}}getNext(){let e=this.nodeStack.pop();const t={key:e.key,value:e.value};if(this.isReverse)for(e=e.left;!e.isEmpty();)this.nodeStack.push(e),e=e.right;else for(e=e.right;!e.isEmpty();)this.nodeStack.push(e),e=e.left;return t}hasNext(){return this.nodeStack.length>0}peek(){if(this.nodeStack.length===0)return null;const e=this.nodeStack[this.nodeStack.length-1];return{key:e.key,value:e.value}}}class $t{constructor(e,t,r,i,s){this.key=e,this.value=t,this.color=r??$t.RED,this.left=i??$t.EMPTY,this.right=s??$t.EMPTY,this.size=this.left.size+1+this.right.size}copy(e,t,r,i,s){return new $t(e??this.key,t??this.value,r??this.color,i??this.left,s??this.right)}isEmpty(){return!1}inorderTraversal(e){return this.left.inorderTraversal(e)||e(this.key,this.value)||this.right.inorderTraversal(e)}reverseTraversal(e){return this.right.reverseTraversal(e)||e(this.key,this.value)||this.left.reverseTraversal(e)}min(){return this.left.isEmpty()?this:this.left.min()}minKey(){return this.min().key}maxKey(){return this.right.isEmpty()?this.key:this.right.maxKey()}insert(e,t,r){let i=this;const s=r(e,i.key);return i=s<0?i.copy(null,null,null,i.left.insert(e,t,r),null):s===0?i.copy(null,t,null,null,null):i.copy(null,null,null,null,i.right.insert(e,t,r)),i.fixUp()}removeMin(){if(this.left.isEmpty())return $t.EMPTY;let e=this;return e.left.isRed()||e.left.left.isRed()||(e=e.moveRedLeft()),e=e.copy(null,null,null,e.left.removeMin(),null),e.fixUp()}remove(e,t){let r,i=this;if(t(e,i.key)<0)i.left.isEmpty()||i.left.isRed()||i.left.left.isRed()||(i=i.moveRedLeft()),i=i.copy(null,null,null,i.left.remove(e,t),null);else{if(i.left.isRed()&&(i=i.rotateRight()),i.right.isEmpty()||i.right.isRed()||i.right.left.isRed()||(i=i.moveRedRight()),t(e,i.key)===0){if(i.right.isEmpty())return $t.EMPTY;r=i.right.min(),i=i.copy(r.key,r.value,null,null,i.right.removeMin())}i=i.copy(null,null,null,null,i.right.remove(e,t))}return i.fixUp()}isRed(){return this.color}fixUp(){let e=this;return e.right.isRed()&&!e.left.isRed()&&(e=e.rotateLeft()),e.left.isRed()&&e.left.left.isRed()&&(e=e.rotateRight()),e.left.isRed()&&e.right.isRed()&&(e=e.colorFlip()),e}moveRedLeft(){let e=this.colorFlip();return e.right.left.isRed()&&(e=e.copy(null,null,null,null,e.right.rotateRight()),e=e.rotateLeft(),e=e.colorFlip()),e}moveRedRight(){let e=this.colorFlip();return e.left.left.isRed()&&(e=e.rotateRight(),e=e.colorFlip()),e}rotateLeft(){const e=this.copy(null,null,$t.RED,null,this.right.left);return this.right.copy(null,null,this.color,e,null)}rotateRight(){const e=this.copy(null,null,$t.RED,this.left.right,null);return this.left.copy(null,null,this.color,null,e)}colorFlip(){const e=this.left.copy(null,null,!this.left.color,null,null),t=this.right.copy(null,null,!this.right.color,null,null);return this.copy(null,null,!this.color,e,t)}checkMaxDepth(){const e=this.check();return Math.pow(2,e)<=this.size+1}check(){if(this.isRed()&&this.left.isRed())throw ae(43730,{key:this.key,value:this.value});if(this.right.isRed())throw ae(14113,{key:this.key,value:this.value});const e=this.left.check();if(e!==this.right.check())throw ae(27949);return e+(this.isRed()?0:1)}}$t.EMPTY=null,$t.RED=!0,$t.BLACK=!1;$t.EMPTY=new class{constructor(){this.size=0}get key(){throw ae(57766)}get value(){throw ae(16141)}get color(){throw ae(16727)}get left(){throw ae(29726)}get right(){throw ae(36894)}copy(e,t,r,i,s){return this}insert(e,t,r){return new $t(e,t)}remove(e,t){return this}isEmpty(){return!0}inorderTraversal(e){return!1}reverseTraversal(e){return!1}minKey(){return null}maxKey(){return null}isRed(){return!1}checkMaxDepth(){return!0}check(){return 0}};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Dt{constructor(e){this.comparator=e,this.data=new ct(this.comparator)}has(e){return this.data.get(e)!==null}first(){return this.data.minKey()}last(){return this.data.maxKey()}get size(){return this.data.size}indexOf(e){return this.data.indexOf(e)}forEach(e){this.data.inorderTraversal(((t,r)=>(e(t),!1)))}forEachInRange(e,t){const r=this.data.getIteratorFrom(e[0]);for(;r.hasNext();){const i=r.getNext();if(this.comparator(i.key,e[1])>=0)return;t(i.key)}}forEachWhile(e,t){let r;for(r=t!==void 0?this.data.getIteratorFrom(t):this.data.getIterator();r.hasNext();)if(!e(r.getNext().key))return}firstAfterOrEqual(e){const t=this.data.getIteratorFrom(e);return t.hasNext()?t.getNext().key:null}getIterator(){return new Bd(this.data.getIterator())}getIteratorFrom(e){return new Bd(this.data.getIteratorFrom(e))}add(e){return this.copy(this.data.remove(e).insert(e,!0))}delete(e){return this.has(e)?this.copy(this.data.remove(e)):this}isEmpty(){return this.data.isEmpty()}unionWith(e){let t=this;return t.size<e.size&&(t=e,e=this),e.forEach((r=>{t=t.add(r)})),t}isEqual(e){if(!(e instanceof Dt)||this.size!==e.size)return!1;const t=this.data.getIterator(),r=e.data.getIterator();for(;t.hasNext();){const i=t.getNext().key,s=r.getNext().key;if(this.comparator(i,s)!==0)return!1}return!0}toArray(){const e=[];return this.forEach((t=>{e.push(t)})),e}toString(){const e=[];return this.forEach((t=>e.push(t))),"SortedSet("+e.toString()+")"}copy(e){const t=new Dt(this.comparator);return t.data=e,t}}class Bd{constructor(e){this.iter=e}getNext(){return this.iter.getNext().key}hasNext(){return this.iter.hasNext()}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class bn{constructor(e){this.fields=e,e.sort(zt.comparator)}static empty(){return new bn([])}unionWith(e){let t=new Dt(zt.comparator);for(const r of this.fields)t=t.add(r);for(const r of e)t=t.add(r);return new bn(t.toArray())}covers(e){for(const t of this.fields)if(t.isPrefixOf(e))return!0;return!1}isEqual(e){return rs(this.fields,e.fields,((t,r)=>t.isEqual(r)))}}/**
 * @license
 * Copyright 2023 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Tm extends Error{constructor(){super(...arguments),this.name="Base64DecodeError"}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ht{constructor(e){this.binaryString=e}static fromBase64String(e){const t=(function(i){try{return atob(i)}catch(s){throw typeof DOMException<"u"&&s instanceof DOMException?new Tm("Invalid base64 string: "+s):s}})(e);return new Ht(t)}static fromUint8Array(e){const t=(function(i){let s="";for(let a=0;a<i.length;++a)s+=String.fromCharCode(i[a]);return s})(e);return new Ht(t)}[Symbol.iterator](){let e=0;return{next:()=>e<this.binaryString.length?{value:this.binaryString.charCodeAt(e++),done:!1}:{value:void 0,done:!0}}}toBase64(){return(function(t){return btoa(t)})(this.binaryString)}toUint8Array(){return(function(t){const r=new Uint8Array(t.length);for(let i=0;i<t.length;i++)r[i]=t.charCodeAt(i);return r})(this.binaryString)}approximateByteSize(){return 2*this.binaryString.length}compareTo(e){return Ie(this.binaryString,e.binaryString)}isEqual(e){return this.binaryString===e.binaryString}}Ht.EMPTY_BYTE_STRING=new Ht("");const aT=new RegExp(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.(\d+))?Z$/);function Wr(n){if(Be(!!n,39018),typeof n=="string"){let e=0;const t=aT.exec(n);if(Be(!!t,46558,{timestamp:n}),t[1]){let i=t[1];i=(i+"000000000").substr(0,9),e=Number(i)}const r=new Date(n);return{seconds:Math.floor(r.getTime()/1e3),nanos:e}}return{seconds:gt(n.seconds),nanos:gt(n.nanos)}}function gt(n){return typeof n=="number"?n:typeof n=="string"?Number(n):0}function Gr(n){return typeof n=="string"?Ht.fromBase64String(n):Ht.fromUint8Array(n)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const wm="server_timestamp",Im="__type__",Am="__previous_value__",bm="__local_write_time__";function gu(n){var e,t;return((t=(((e=n==null?void 0:n.mapValue)===null||e===void 0?void 0:e.fields)||{})[Im])===null||t===void 0?void 0:t.stringValue)===wm}function gc(n){const e=n.mapValue.fields[Am];return gu(e)?gc(e):e}function ao(n){const e=Wr(n.mapValue.fields[bm].timestampValue);return new st(e.seconds,e.nanos)}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class cT{constructor(e,t,r,i,s,a,c,u,d,f){this.databaseId=e,this.appId=t,this.persistenceKey=r,this.host=i,this.ssl=s,this.forceLongPolling=a,this.autoDetectLongPolling=c,this.longPollingOptions=u,this.useFetchStreams=d,this.isUsingEmulator=f}}const ja="(default)";class co{constructor(e,t){this.projectId=e,this.database=t||ja}static empty(){return new co("","")}get isDefaultDatabase(){return this.database===ja}isEqual(e){return e instanceof co&&e.projectId===this.projectId&&e.database===this.database}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Sm="__type__",lT="__max__",ia={mapValue:{}},Rm="__vector__",Ha="value";function Kr(n){return"nullValue"in n?0:"booleanValue"in n?1:"integerValue"in n||"doubleValue"in n?2:"timestampValue"in n?3:"stringValue"in n?5:"bytesValue"in n?6:"referenceValue"in n?7:"geoPointValue"in n?8:"arrayValue"in n?9:"mapValue"in n?gu(n)?4:hT(n)?9007199254740991:uT(n)?10:11:ae(28295,{value:n})}function or(n,e){if(n===e)return!0;const t=Kr(n);if(t!==Kr(e))return!1;switch(t){case 0:case 9007199254740991:return!0;case 1:return n.booleanValue===e.booleanValue;case 4:return ao(n).isEqual(ao(e));case 3:return(function(i,s){if(typeof i.timestampValue=="string"&&typeof s.timestampValue=="string"&&i.timestampValue.length===s.timestampValue.length)return i.timestampValue===s.timestampValue;const a=Wr(i.timestampValue),c=Wr(s.timestampValue);return a.seconds===c.seconds&&a.nanos===c.nanos})(n,e);case 5:return n.stringValue===e.stringValue;case 6:return(function(i,s){return Gr(i.bytesValue).isEqual(Gr(s.bytesValue))})(n,e);case 7:return n.referenceValue===e.referenceValue;case 8:return(function(i,s){return gt(i.geoPointValue.latitude)===gt(s.geoPointValue.latitude)&&gt(i.geoPointValue.longitude)===gt(s.geoPointValue.longitude)})(n,e);case 2:return(function(i,s){if("integerValue"in i&&"integerValue"in s)return gt(i.integerValue)===gt(s.integerValue);if("doubleValue"in i&&"doubleValue"in s){const a=gt(i.doubleValue),c=gt(s.doubleValue);return a===c?za(a)===za(c):isNaN(a)&&isNaN(c)}return!1})(n,e);case 9:return rs(n.arrayValue.values||[],e.arrayValue.values||[],or);case 10:case 11:return(function(i,s){const a=i.mapValue.fields||{},c=s.mapValue.fields||{};if(Ud(a)!==Ud(c))return!1;for(const u in a)if(a.hasOwnProperty(u)&&(c[u]===void 0||!or(a[u],c[u])))return!1;return!0})(n,e);default:return ae(52216,{left:n})}}function lo(n,e){return(n.values||[]).find((t=>or(t,e)))!==void 0}function is(n,e){if(n===e)return 0;const t=Kr(n),r=Kr(e);if(t!==r)return Ie(t,r);switch(t){case 0:case 9007199254740991:return 0;case 1:return Ie(n.booleanValue,e.booleanValue);case 2:return(function(s,a){const c=gt(s.integerValue||s.doubleValue),u=gt(a.integerValue||a.doubleValue);return c<u?-1:c>u?1:c===u?0:isNaN(c)?isNaN(u)?0:-1:1})(n,e);case 3:return qd(n.timestampValue,e.timestampValue);case 4:return qd(ao(n),ao(e));case 5:return Sl(n.stringValue,e.stringValue);case 6:return(function(s,a){const c=Gr(s),u=Gr(a);return c.compareTo(u)})(n.bytesValue,e.bytesValue);case 7:return(function(s,a){const c=s.split("/"),u=a.split("/");for(let d=0;d<c.length&&d<u.length;d++){const f=Ie(c[d],u[d]);if(f!==0)return f}return Ie(c.length,u.length)})(n.referenceValue,e.referenceValue);case 8:return(function(s,a){const c=Ie(gt(s.latitude),gt(a.latitude));return c!==0?c:Ie(gt(s.longitude),gt(a.longitude))})(n.geoPointValue,e.geoPointValue);case 9:return $d(n.arrayValue,e.arrayValue);case 10:return(function(s,a){var c,u,d,f;const g=s.fields||{},m=a.fields||{},E=(c=g[Ha])===null||c===void 0?void 0:c.arrayValue,R=(u=m[Ha])===null||u===void 0?void 0:u.arrayValue,N=Ie(((d=E==null?void 0:E.values)===null||d===void 0?void 0:d.length)||0,((f=R==null?void 0:R.values)===null||f===void 0?void 0:f.length)||0);return N!==0?N:$d(E,R)})(n.mapValue,e.mapValue);case 11:return(function(s,a){if(s===ia.mapValue&&a===ia.mapValue)return 0;if(s===ia.mapValue)return 1;if(a===ia.mapValue)return-1;const c=s.fields||{},u=Object.keys(c),d=a.fields||{},f=Object.keys(d);u.sort(),f.sort();for(let g=0;g<u.length&&g<f.length;++g){const m=Sl(u[g],f[g]);if(m!==0)return m;const E=is(c[u[g]],d[f[g]]);if(E!==0)return E}return Ie(u.length,f.length)})(n.mapValue,e.mapValue);default:throw ae(23264,{le:t})}}function qd(n,e){if(typeof n=="string"&&typeof e=="string"&&n.length===e.length)return Ie(n,e);const t=Wr(n),r=Wr(e),i=Ie(t.seconds,r.seconds);return i!==0?i:Ie(t.nanos,r.nanos)}function $d(n,e){const t=n.values||[],r=e.values||[];for(let i=0;i<t.length&&i<r.length;++i){const s=is(t[i],r[i]);if(s)return s}return Ie(t.length,r.length)}function ss(n){return Rl(n)}function Rl(n){return"nullValue"in n?"null":"booleanValue"in n?""+n.booleanValue:"integerValue"in n?""+n.integerValue:"doubleValue"in n?""+n.doubleValue:"timestampValue"in n?(function(t){const r=Wr(t);return`time(${r.seconds},${r.nanos})`})(n.timestampValue):"stringValue"in n?n.stringValue:"bytesValue"in n?(function(t){return Gr(t).toBase64()})(n.bytesValue):"referenceValue"in n?(function(t){return re.fromName(t).toString()})(n.referenceValue):"geoPointValue"in n?(function(t){return`geo(${t.latitude},${t.longitude})`})(n.geoPointValue):"arrayValue"in n?(function(t){let r="[",i=!0;for(const s of t.values||[])i?i=!1:r+=",",r+=Rl(s);return r+"]"})(n.arrayValue):"mapValue"in n?(function(t){const r=Object.keys(t.fields||{}).sort();let i="{",s=!0;for(const a of r)s?s=!1:i+=",",i+=`${a}:${Rl(t.fields[a])}`;return i+"}"})(n.mapValue):ae(61005,{value:n})}function Ea(n){switch(Kr(n)){case 0:case 1:return 4;case 2:return 8;case 3:case 8:return 16;case 4:const e=gc(n);return e?16+Ea(e):16;case 5:return 2*n.stringValue.length;case 6:return Gr(n.bytesValue).approximateByteSize();case 7:return n.referenceValue.length;case 9:return(function(r){return(r.values||[]).reduce(((i,s)=>i+Ea(s)),0)})(n.arrayValue);case 10:case 11:return(function(r){let i=0;return Xr(r.fields,((s,a)=>{i+=s.length+Ea(a)})),i})(n.mapValue);default:throw ae(13486,{value:n})}}function zd(n,e){return{referenceValue:`projects/${n.projectId}/databases/${n.database}/documents/${e.path.canonicalString()}`}}function Pl(n){return!!n&&"integerValue"in n}function yu(n){return!!n&&"arrayValue"in n}function jd(n){return!!n&&"nullValue"in n}function Hd(n){return!!n&&"doubleValue"in n&&isNaN(Number(n.doubleValue))}function Ta(n){return!!n&&"mapValue"in n}function uT(n){var e,t;return((t=(((e=n==null?void 0:n.mapValue)===null||e===void 0?void 0:e.fields)||{})[Sm])===null||t===void 0?void 0:t.stringValue)===Rm}function Qs(n){if(n.geoPointValue)return{geoPointValue:Object.assign({},n.geoPointValue)};if(n.timestampValue&&typeof n.timestampValue=="object")return{timestampValue:Object.assign({},n.timestampValue)};if(n.mapValue){const e={mapValue:{fields:{}}};return Xr(n.mapValue.fields,((t,r)=>e.mapValue.fields[t]=Qs(r))),e}if(n.arrayValue){const e={arrayValue:{values:[]}};for(let t=0;t<(n.arrayValue.values||[]).length;++t)e.arrayValue.values[t]=Qs(n.arrayValue.values[t]);return e}return Object.assign({},n)}function hT(n){return(((n.mapValue||{}).fields||{}).__type__||{}).stringValue===lT}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class vn{constructor(e){this.value=e}static empty(){return new vn({mapValue:{}})}field(e){if(e.isEmpty())return this.value;{let t=this.value;for(let r=0;r<e.length-1;++r)if(t=(t.mapValue.fields||{})[e.get(r)],!Ta(t))return null;return t=(t.mapValue.fields||{})[e.lastSegment()],t||null}}set(e,t){this.getFieldsMap(e.popLast())[e.lastSegment()]=Qs(t)}setAll(e){let t=zt.emptyPath(),r={},i=[];e.forEach(((a,c)=>{if(!t.isImmediateParentOf(c)){const u=this.getFieldsMap(t);this.applyChanges(u,r,i),r={},i=[],t=c.popLast()}a?r[c.lastSegment()]=Qs(a):i.push(c.lastSegment())}));const s=this.getFieldsMap(t);this.applyChanges(s,r,i)}delete(e){const t=this.field(e.popLast());Ta(t)&&t.mapValue.fields&&delete t.mapValue.fields[e.lastSegment()]}isEqual(e){return or(this.value,e.value)}getFieldsMap(e){let t=this.value;t.mapValue.fields||(t.mapValue={fields:{}});for(let r=0;r<e.length;++r){let i=t.mapValue.fields[e.get(r)];Ta(i)&&i.mapValue.fields||(i={mapValue:{fields:{}}},t.mapValue.fields[e.get(r)]=i),t=i}return t.mapValue.fields}applyChanges(e,t,r){Xr(t,((i,s)=>e[i]=s));for(const i of r)delete e[i]}clone(){return new vn(Qs(this.value))}}function Pm(n){const e=[];return Xr(n.fields,((t,r)=>{const i=new zt([t]);if(Ta(r)){const s=Pm(r.mapValue).fields;if(s.length===0)e.push(i);else for(const a of s)e.push(i.child(a))}else e.push(i)})),new bn(e)}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class tn{constructor(e,t,r,i,s,a,c){this.key=e,this.documentType=t,this.version=r,this.readTime=i,this.createTime=s,this.data=a,this.documentState=c}static newInvalidDocument(e){return new tn(e,0,de.min(),de.min(),de.min(),vn.empty(),0)}static newFoundDocument(e,t,r,i){return new tn(e,1,t,de.min(),r,i,0)}static newNoDocument(e,t){return new tn(e,2,t,de.min(),de.min(),vn.empty(),0)}static newUnknownDocument(e,t){return new tn(e,3,t,de.min(),de.min(),vn.empty(),2)}convertToFoundDocument(e,t){return!this.createTime.isEqual(de.min())||this.documentType!==2&&this.documentType!==0||(this.createTime=e),this.version=e,this.documentType=1,this.data=t,this.documentState=0,this}convertToNoDocument(e){return this.version=e,this.documentType=2,this.data=vn.empty(),this.documentState=0,this}convertToUnknownDocument(e){return this.version=e,this.documentType=3,this.data=vn.empty(),this.documentState=2,this}setHasCommittedMutations(){return this.documentState=2,this}setHasLocalMutations(){return this.documentState=1,this.version=de.min(),this}setReadTime(e){return this.readTime=e,this}get hasLocalMutations(){return this.documentState===1}get hasCommittedMutations(){return this.documentState===2}get hasPendingWrites(){return this.hasLocalMutations||this.hasCommittedMutations}isValidDocument(){return this.documentType!==0}isFoundDocument(){return this.documentType===1}isNoDocument(){return this.documentType===2}isUnknownDocument(){return this.documentType===3}isEqual(e){return e instanceof tn&&this.key.isEqual(e.key)&&this.version.isEqual(e.version)&&this.documentType===e.documentType&&this.documentState===e.documentState&&this.data.isEqual(e.data)}mutableCopy(){return new tn(this.key,this.documentType,this.version,this.readTime,this.createTime,this.data.clone(),this.documentState)}toString(){return`Document(${this.key}, ${this.version}, ${JSON.stringify(this.data.value)}, {createTime: ${this.createTime}}), {documentType: ${this.documentType}}), {documentState: ${this.documentState}})`}}/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Wa{constructor(e,t){this.position=e,this.inclusive=t}}function Wd(n,e,t){let r=0;for(let i=0;i<n.position.length;i++){const s=e[i],a=n.position[i];if(s.field.isKeyField()?r=re.comparator(re.fromName(a.referenceValue),t.key):r=is(a,t.data.field(s.field)),s.dir==="desc"&&(r*=-1),r!==0)break}return r}function Gd(n,e){if(n===null)return e===null;if(e===null||n.inclusive!==e.inclusive||n.position.length!==e.position.length)return!1;for(let t=0;t<n.position.length;t++)if(!or(n.position[t],e.position[t]))return!1;return!0}/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ga{constructor(e,t="asc"){this.field=e,this.dir=t}}function dT(n,e){return n.dir===e.dir&&n.field.isEqual(e.field)}/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Cm{}class At extends Cm{constructor(e,t,r){super(),this.field=e,this.op=t,this.value=r}static create(e,t,r){return e.isKeyField()?t==="in"||t==="not-in"?this.createKeyFieldInFilter(e,t,r):new pT(e,t,r):t==="array-contains"?new yT(e,r):t==="in"?new _T(e,r):t==="not-in"?new vT(e,r):t==="array-contains-any"?new ET(e,r):new At(e,t,r)}static createKeyFieldInFilter(e,t,r){return t==="in"?new mT(e,r):new gT(e,r)}matches(e){const t=e.data.field(this.field);return this.op==="!="?t!==null&&t.nullValue===void 0&&this.matchesComparison(is(t,this.value)):t!==null&&Kr(this.value)===Kr(t)&&this.matchesComparison(is(t,this.value))}matchesComparison(e){switch(this.op){case"<":return e<0;case"<=":return e<=0;case"==":return e===0;case"!=":return e!==0;case">":return e>0;case">=":return e>=0;default:return ae(47266,{operator:this.op})}}isInequality(){return["<","<=",">",">=","!=","not-in"].indexOf(this.op)>=0}getFlattenedFilters(){return[this]}getFilters(){return[this]}}class $n extends Cm{constructor(e,t){super(),this.filters=e,this.op=t,this.he=null}static create(e,t){return new $n(e,t)}matches(e){return km(this)?this.filters.find((t=>!t.matches(e)))===void 0:this.filters.find((t=>t.matches(e)))!==void 0}getFlattenedFilters(){return this.he!==null||(this.he=this.filters.reduce(((e,t)=>e.concat(t.getFlattenedFilters())),[])),this.he}getFilters(){return Object.assign([],this.filters)}}function km(n){return n.op==="and"}function Dm(n){return fT(n)&&km(n)}function fT(n){for(const e of n.filters)if(e instanceof $n)return!1;return!0}function Cl(n){if(n instanceof At)return n.field.canonicalString()+n.op.toString()+ss(n.value);if(Dm(n))return n.filters.map((e=>Cl(e))).join(",");{const e=n.filters.map((t=>Cl(t))).join(",");return`${n.op}(${e})`}}function xm(n,e){return n instanceof At?(function(r,i){return i instanceof At&&r.op===i.op&&r.field.isEqual(i.field)&&or(r.value,i.value)})(n,e):n instanceof $n?(function(r,i){return i instanceof $n&&r.op===i.op&&r.filters.length===i.filters.length?r.filters.reduce(((s,a,c)=>s&&xm(a,i.filters[c])),!0):!1})(n,e):void ae(19439)}function Nm(n){return n instanceof At?(function(t){return`${t.field.canonicalString()} ${t.op} ${ss(t.value)}`})(n):n instanceof $n?(function(t){return t.op.toString()+" {"+t.getFilters().map(Nm).join(" ,")+"}"})(n):"Filter"}class pT extends At{constructor(e,t,r){super(e,t,r),this.key=re.fromName(r.referenceValue)}matches(e){const t=re.comparator(e.key,this.key);return this.matchesComparison(t)}}class mT extends At{constructor(e,t){super(e,"in",t),this.keys=Mm("in",t)}matches(e){return this.keys.some((t=>t.isEqual(e.key)))}}class gT extends At{constructor(e,t){super(e,"not-in",t),this.keys=Mm("not-in",t)}matches(e){return!this.keys.some((t=>t.isEqual(e.key)))}}function Mm(n,e){var t;return(((t=e.arrayValue)===null||t===void 0?void 0:t.values)||[]).map((r=>re.fromName(r.referenceValue)))}class yT extends At{constructor(e,t){super(e,"array-contains",t)}matches(e){const t=e.data.field(this.field);return yu(t)&&lo(t.arrayValue,this.value)}}class _T extends At{constructor(e,t){super(e,"in",t)}matches(e){const t=e.data.field(this.field);return t!==null&&lo(this.value.arrayValue,t)}}class vT extends At{constructor(e,t){super(e,"not-in",t)}matches(e){if(lo(this.value.arrayValue,{nullValue:"NULL_VALUE"}))return!1;const t=e.data.field(this.field);return t!==null&&t.nullValue===void 0&&!lo(this.value.arrayValue,t)}}class ET extends At{constructor(e,t){super(e,"array-contains-any",t)}matches(e){const t=e.data.field(this.field);return!(!yu(t)||!t.arrayValue.values)&&t.arrayValue.values.some((r=>lo(this.value.arrayValue,r)))}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class TT{constructor(e,t=null,r=[],i=[],s=null,a=null,c=null){this.path=e,this.collectionGroup=t,this.orderBy=r,this.filters=i,this.limit=s,this.startAt=a,this.endAt=c,this.Pe=null}}function Kd(n,e=null,t=[],r=[],i=null,s=null,a=null){return new TT(n,e,t,r,i,s,a)}function _u(n){const e=pe(n);if(e.Pe===null){let t=e.path.canonicalString();e.collectionGroup!==null&&(t+="|cg:"+e.collectionGroup),t+="|f:",t+=e.filters.map((r=>Cl(r))).join(","),t+="|ob:",t+=e.orderBy.map((r=>(function(s){return s.field.canonicalString()+s.dir})(r))).join(","),mc(e.limit)||(t+="|l:",t+=e.limit),e.startAt&&(t+="|lb:",t+=e.startAt.inclusive?"b:":"a:",t+=e.startAt.position.map((r=>ss(r))).join(",")),e.endAt&&(t+="|ub:",t+=e.endAt.inclusive?"a:":"b:",t+=e.endAt.position.map((r=>ss(r))).join(",")),e.Pe=t}return e.Pe}function vu(n,e){if(n.limit!==e.limit||n.orderBy.length!==e.orderBy.length)return!1;for(let t=0;t<n.orderBy.length;t++)if(!dT(n.orderBy[t],e.orderBy[t]))return!1;if(n.filters.length!==e.filters.length)return!1;for(let t=0;t<n.filters.length;t++)if(!xm(n.filters[t],e.filters[t]))return!1;return n.collectionGroup===e.collectionGroup&&!!n.path.isEqual(e.path)&&!!Gd(n.startAt,e.startAt)&&Gd(n.endAt,e.endAt)}function kl(n){return re.isDocumentKey(n.path)&&n.collectionGroup===null&&n.filters.length===0}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Eo{constructor(e,t=null,r=[],i=[],s=null,a="F",c=null,u=null){this.path=e,this.collectionGroup=t,this.explicitOrderBy=r,this.filters=i,this.limit=s,this.limitType=a,this.startAt=c,this.endAt=u,this.Te=null,this.Ie=null,this.de=null,this.startAt,this.endAt}}function wT(n,e,t,r,i,s,a,c){return new Eo(n,e,t,r,i,s,a,c)}function Eu(n){return new Eo(n)}function Qd(n){return n.filters.length===0&&n.limit===null&&n.startAt==null&&n.endAt==null&&(n.explicitOrderBy.length===0||n.explicitOrderBy.length===1&&n.explicitOrderBy[0].field.isKeyField())}function Vm(n){return n.collectionGroup!==null}function Ys(n){const e=pe(n);if(e.Te===null){e.Te=[];const t=new Set;for(const s of e.explicitOrderBy)e.Te.push(s),t.add(s.field.canonicalString());const r=e.explicitOrderBy.length>0?e.explicitOrderBy[e.explicitOrderBy.length-1].dir:"asc";(function(a){let c=new Dt(zt.comparator);return a.filters.forEach((u=>{u.getFlattenedFilters().forEach((d=>{d.isInequality()&&(c=c.add(d.field))}))})),c})(e).forEach((s=>{t.has(s.canonicalString())||s.isKeyField()||e.Te.push(new Ga(s,r))})),t.has(zt.keyField().canonicalString())||e.Te.push(new Ga(zt.keyField(),r))}return e.Te}function Zn(n){const e=pe(n);return e.Ie||(e.Ie=IT(e,Ys(n))),e.Ie}function IT(n,e){if(n.limitType==="F")return Kd(n.path,n.collectionGroup,e,n.filters,n.limit,n.startAt,n.endAt);{e=e.map((i=>{const s=i.dir==="desc"?"asc":"desc";return new Ga(i.field,s)}));const t=n.endAt?new Wa(n.endAt.position,n.endAt.inclusive):null,r=n.startAt?new Wa(n.startAt.position,n.startAt.inclusive):null;return Kd(n.path,n.collectionGroup,e,n.filters,n.limit,t,r)}}function Dl(n,e){const t=n.filters.concat([e]);return new Eo(n.path,n.collectionGroup,n.explicitOrderBy.slice(),t,n.limit,n.limitType,n.startAt,n.endAt)}function xl(n,e,t){return new Eo(n.path,n.collectionGroup,n.explicitOrderBy.slice(),n.filters.slice(),e,t,n.startAt,n.endAt)}function yc(n,e){return vu(Zn(n),Zn(e))&&n.limitType===e.limitType}function Om(n){return`${_u(Zn(n))}|lt:${n.limitType}`}function Li(n){return`Query(target=${(function(t){let r=t.path.canonicalString();return t.collectionGroup!==null&&(r+=" collectionGroup="+t.collectionGroup),t.filters.length>0&&(r+=`, filters: [${t.filters.map((i=>Nm(i))).join(", ")}]`),mc(t.limit)||(r+=", limit: "+t.limit),t.orderBy.length>0&&(r+=`, orderBy: [${t.orderBy.map((i=>(function(a){return`${a.field.canonicalString()} (${a.dir})`})(i))).join(", ")}]`),t.startAt&&(r+=", startAt: ",r+=t.startAt.inclusive?"b:":"a:",r+=t.startAt.position.map((i=>ss(i))).join(",")),t.endAt&&(r+=", endAt: ",r+=t.endAt.inclusive?"a:":"b:",r+=t.endAt.position.map((i=>ss(i))).join(",")),`Target(${r})`})(Zn(n))}; limitType=${n.limitType})`}function _c(n,e){return e.isFoundDocument()&&(function(r,i){const s=i.key.path;return r.collectionGroup!==null?i.key.hasCollectionId(r.collectionGroup)&&r.path.isPrefixOf(s):re.isDocumentKey(r.path)?r.path.isEqual(s):r.path.isImmediateParentOf(s)})(n,e)&&(function(r,i){for(const s of Ys(r))if(!s.field.isKeyField()&&i.data.field(s.field)===null)return!1;return!0})(n,e)&&(function(r,i){for(const s of r.filters)if(!s.matches(i))return!1;return!0})(n,e)&&(function(r,i){return!(r.startAt&&!(function(a,c,u){const d=Wd(a,c,u);return a.inclusive?d<=0:d<0})(r.startAt,Ys(r),i)||r.endAt&&!(function(a,c,u){const d=Wd(a,c,u);return a.inclusive?d>=0:d>0})(r.endAt,Ys(r),i))})(n,e)}function AT(n){return n.collectionGroup||(n.path.length%2==1?n.path.lastSegment():n.path.get(n.path.length-2))}function Lm(n){return(e,t)=>{let r=!1;for(const i of Ys(n)){const s=bT(i,e,t);if(s!==0)return s;r=r||i.field.isKeyField()}return 0}}function bT(n,e,t){const r=n.field.isKeyField()?re.comparator(e.key,t.key):(function(s,a,c){const u=a.data.field(s),d=c.data.field(s);return u!==null&&d!==null?is(u,d):ae(42886)})(n.field,e,t);switch(n.dir){case"asc":return r;case"desc":return-1*r;default:return ae(19790,{direction:n.dir})}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class bi{constructor(e,t){this.mapKeyFn=e,this.equalsFn=t,this.inner={},this.innerSize=0}get(e){const t=this.mapKeyFn(e),r=this.inner[t];if(r!==void 0){for(const[i,s]of r)if(this.equalsFn(i,e))return s}}has(e){return this.get(e)!==void 0}set(e,t){const r=this.mapKeyFn(e),i=this.inner[r];if(i===void 0)return this.inner[r]=[[e,t]],void this.innerSize++;for(let s=0;s<i.length;s++)if(this.equalsFn(i[s][0],e))return void(i[s]=[e,t]);i.push([e,t]),this.innerSize++}delete(e){const t=this.mapKeyFn(e),r=this.inner[t];if(r===void 0)return!1;for(let i=0;i<r.length;i++)if(this.equalsFn(r[i][0],e))return r.length===1?delete this.inner[t]:r.splice(i,1),this.innerSize--,!0;return!1}forEach(e){Xr(this.inner,((t,r)=>{for(const[i,s]of r)e(i,s)}))}isEmpty(){return Em(this.inner)}size(){return this.innerSize}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const ST=new ct(re.comparator);function Tr(){return ST}const Fm=new ct(re.comparator);function Vs(...n){let e=Fm;for(const t of n)e=e.insert(t.key,t);return e}function Um(n){let e=Fm;return n.forEach(((t,r)=>e=e.insert(t,r.overlayedDocument))),e}function ai(){return Xs()}function Bm(){return Xs()}function Xs(){return new bi((n=>n.toString()),((n,e)=>n.isEqual(e)))}const RT=new ct(re.comparator),PT=new Dt(re.comparator);function Pe(...n){let e=PT;for(const t of n)e=e.add(t);return e}const CT=new Dt(Ie);function kT(){return CT}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Tu(n,e){if(n.useProto3Json){if(isNaN(e))return{doubleValue:"NaN"};if(e===1/0)return{doubleValue:"Infinity"};if(e===-1/0)return{doubleValue:"-Infinity"}}return{doubleValue:za(e)?"-0":e}}function qm(n){return{integerValue:""+n}}function DT(n,e){return iT(e)?qm(e):Tu(n,e)}/**
 * @license
 * Copyright 2018 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class vc{constructor(){this._=void 0}}function xT(n,e,t){return n instanceof uo?(function(i,s){const a={fields:{[Im]:{stringValue:wm},[bm]:{timestampValue:{seconds:i.seconds,nanos:i.nanoseconds}}}};return s&&gu(s)&&(s=gc(s)),s&&(a.fields[Am]=s),{mapValue:a}})(t,e):n instanceof ho?zm(n,e):n instanceof fo?jm(n,e):(function(i,s){const a=$m(i,s),c=Yd(a)+Yd(i.Ee);return Pl(a)&&Pl(i.Ee)?qm(c):Tu(i.serializer,c)})(n,e)}function NT(n,e,t){return n instanceof ho?zm(n,e):n instanceof fo?jm(n,e):t}function $m(n,e){return n instanceof Ka?(function(r){return Pl(r)||(function(s){return!!s&&"doubleValue"in s})(r)})(e)?e:{integerValue:0}:null}class uo extends vc{}class ho extends vc{constructor(e){super(),this.elements=e}}function zm(n,e){const t=Hm(e);for(const r of n.elements)t.some((i=>or(i,r)))||t.push(r);return{arrayValue:{values:t}}}class fo extends vc{constructor(e){super(),this.elements=e}}function jm(n,e){let t=Hm(e);for(const r of n.elements)t=t.filter((i=>!or(i,r)));return{arrayValue:{values:t}}}class Ka extends vc{constructor(e,t){super(),this.serializer=e,this.Ee=t}}function Yd(n){return gt(n.integerValue||n.doubleValue)}function Hm(n){return yu(n)&&n.arrayValue.values?n.arrayValue.values.slice():[]}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class MT{constructor(e,t){this.field=e,this.transform=t}}function VT(n,e){return n.field.isEqual(e.field)&&(function(r,i){return r instanceof ho&&i instanceof ho||r instanceof fo&&i instanceof fo?rs(r.elements,i.elements,or):r instanceof Ka&&i instanceof Ka?or(r.Ee,i.Ee):r instanceof uo&&i instanceof uo})(n.transform,e.transform)}class OT{constructor(e,t){this.version=e,this.transformResults=t}}class xn{constructor(e,t){this.updateTime=e,this.exists=t}static none(){return new xn}static exists(e){return new xn(void 0,e)}static updateTime(e){return new xn(e)}get isNone(){return this.updateTime===void 0&&this.exists===void 0}isEqual(e){return this.exists===e.exists&&(this.updateTime?!!e.updateTime&&this.updateTime.isEqual(e.updateTime):!e.updateTime)}}function wa(n,e){return n.updateTime!==void 0?e.isFoundDocument()&&e.version.isEqual(n.updateTime):n.exists===void 0||n.exists===e.isFoundDocument()}class Ec{}function Wm(n,e){if(!n.hasLocalMutations||e&&e.fields.length===0)return null;if(e===null)return n.isNoDocument()?new wu(n.key,xn.none()):new To(n.key,n.data,xn.none());{const t=n.data,r=vn.empty();let i=new Dt(zt.comparator);for(let s of e.fields)if(!i.has(s)){let a=t.field(s);a===null&&s.length>1&&(s=s.popLast(),a=t.field(s)),a===null?r.delete(s):r.set(s,a),i=i.add(s)}return new Jr(n.key,r,new bn(i.toArray()),xn.none())}}function LT(n,e,t){n instanceof To?(function(i,s,a){const c=i.value.clone(),u=Jd(i.fieldTransforms,s,a.transformResults);c.setAll(u),s.convertToFoundDocument(a.version,c).setHasCommittedMutations()})(n,e,t):n instanceof Jr?(function(i,s,a){if(!wa(i.precondition,s))return void s.convertToUnknownDocument(a.version);const c=Jd(i.fieldTransforms,s,a.transformResults),u=s.data;u.setAll(Gm(i)),u.setAll(c),s.convertToFoundDocument(a.version,u).setHasCommittedMutations()})(n,e,t):(function(i,s,a){s.convertToNoDocument(a.version).setHasCommittedMutations()})(0,e,t)}function Js(n,e,t,r){return n instanceof To?(function(s,a,c,u){if(!wa(s.precondition,a))return c;const d=s.value.clone(),f=Zd(s.fieldTransforms,u,a);return d.setAll(f),a.convertToFoundDocument(a.version,d).setHasLocalMutations(),null})(n,e,t,r):n instanceof Jr?(function(s,a,c,u){if(!wa(s.precondition,a))return c;const d=Zd(s.fieldTransforms,u,a),f=a.data;return f.setAll(Gm(s)),f.setAll(d),a.convertToFoundDocument(a.version,f).setHasLocalMutations(),c===null?null:c.unionWith(s.fieldMask.fields).unionWith(s.fieldTransforms.map((g=>g.field)))})(n,e,t,r):(function(s,a,c){return wa(s.precondition,a)?(a.convertToNoDocument(a.version).setHasLocalMutations(),null):c})(n,e,t)}function FT(n,e){let t=null;for(const r of n.fieldTransforms){const i=e.data.field(r.field),s=$m(r.transform,i||null);s!=null&&(t===null&&(t=vn.empty()),t.set(r.field,s))}return t||null}function Xd(n,e){return n.type===e.type&&!!n.key.isEqual(e.key)&&!!n.precondition.isEqual(e.precondition)&&!!(function(r,i){return r===void 0&&i===void 0||!(!r||!i)&&rs(r,i,((s,a)=>VT(s,a)))})(n.fieldTransforms,e.fieldTransforms)&&(n.type===0?n.value.isEqual(e.value):n.type!==1||n.data.isEqual(e.data)&&n.fieldMask.isEqual(e.fieldMask))}class To extends Ec{constructor(e,t,r,i=[]){super(),this.key=e,this.value=t,this.precondition=r,this.fieldTransforms=i,this.type=0}getFieldMask(){return null}}class Jr extends Ec{constructor(e,t,r,i,s=[]){super(),this.key=e,this.data=t,this.fieldMask=r,this.precondition=i,this.fieldTransforms=s,this.type=1}getFieldMask(){return this.fieldMask}}function Gm(n){const e=new Map;return n.fieldMask.fields.forEach((t=>{if(!t.isEmpty()){const r=n.data.field(t);e.set(t,r)}})),e}function Jd(n,e,t){const r=new Map;Be(n.length===t.length,32656,{Ae:t.length,Re:n.length});for(let i=0;i<t.length;i++){const s=n[i],a=s.transform,c=e.data.field(s.field);r.set(s.field,NT(a,c,t[i]))}return r}function Zd(n,e,t){const r=new Map;for(const i of n){const s=i.transform,a=t.data.field(i.field);r.set(i.field,xT(s,a,e))}return r}class wu extends Ec{constructor(e,t){super(),this.key=e,this.precondition=t,this.type=2,this.fieldTransforms=[]}getFieldMask(){return null}}class UT extends Ec{constructor(e,t){super(),this.key=e,this.precondition=t,this.type=3,this.fieldTransforms=[]}getFieldMask(){return null}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class BT{constructor(e,t,r,i){this.batchId=e,this.localWriteTime=t,this.baseMutations=r,this.mutations=i}applyToRemoteDocument(e,t){const r=t.mutationResults;for(let i=0;i<this.mutations.length;i++){const s=this.mutations[i];s.key.isEqual(e.key)&&LT(s,e,r[i])}}applyToLocalView(e,t){for(const r of this.baseMutations)r.key.isEqual(e.key)&&(t=Js(r,e,t,this.localWriteTime));for(const r of this.mutations)r.key.isEqual(e.key)&&(t=Js(r,e,t,this.localWriteTime));return t}applyToLocalDocumentSet(e,t){const r=Bm();return this.mutations.forEach((i=>{const s=e.get(i.key),a=s.overlayedDocument;let c=this.applyToLocalView(a,s.mutatedFields);c=t.has(i.key)?null:c;const u=Wm(a,c);u!==null&&r.set(i.key,u),a.isValidDocument()||a.convertToNoDocument(de.min())})),r}keys(){return this.mutations.reduce(((e,t)=>e.add(t.key)),Pe())}isEqual(e){return this.batchId===e.batchId&&rs(this.mutations,e.mutations,((t,r)=>Xd(t,r)))&&rs(this.baseMutations,e.baseMutations,((t,r)=>Xd(t,r)))}}class Iu{constructor(e,t,r,i){this.batch=e,this.commitVersion=t,this.mutationResults=r,this.docVersions=i}static from(e,t,r){Be(e.mutations.length===r.length,58842,{Ve:e.mutations.length,me:r.length});let i=(function(){return RT})();const s=e.mutations;for(let a=0;a<s.length;a++)i=i.insert(s[a].key,r[a].version);return new Iu(e,t,r,i)}}/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class qT{constructor(e,t){this.largestBatchId=e,this.mutation=t}getKey(){return this.mutation.key}isEqual(e){return e!==null&&this.mutation===e.mutation}toString(){return`Overlay{
      largestBatchId: ${this.largestBatchId},
      mutation: ${this.mutation.toString()}
    }`}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class $T{constructor(e,t){this.count=e,this.unchangedNames=t}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var wt,Ne;function zT(n){switch(n){case D.OK:return ae(64938);case D.CANCELLED:case D.UNKNOWN:case D.DEADLINE_EXCEEDED:case D.RESOURCE_EXHAUSTED:case D.INTERNAL:case D.UNAVAILABLE:case D.UNAUTHENTICATED:return!1;case D.INVALID_ARGUMENT:case D.NOT_FOUND:case D.ALREADY_EXISTS:case D.PERMISSION_DENIED:case D.FAILED_PRECONDITION:case D.ABORTED:case D.OUT_OF_RANGE:case D.UNIMPLEMENTED:case D.DATA_LOSS:return!0;default:return ae(15467,{code:n})}}function Km(n){if(n===void 0)return Er("GRPC error has no .code"),D.UNKNOWN;switch(n){case wt.OK:return D.OK;case wt.CANCELLED:return D.CANCELLED;case wt.UNKNOWN:return D.UNKNOWN;case wt.DEADLINE_EXCEEDED:return D.DEADLINE_EXCEEDED;case wt.RESOURCE_EXHAUSTED:return D.RESOURCE_EXHAUSTED;case wt.INTERNAL:return D.INTERNAL;case wt.UNAVAILABLE:return D.UNAVAILABLE;case wt.UNAUTHENTICATED:return D.UNAUTHENTICATED;case wt.INVALID_ARGUMENT:return D.INVALID_ARGUMENT;case wt.NOT_FOUND:return D.NOT_FOUND;case wt.ALREADY_EXISTS:return D.ALREADY_EXISTS;case wt.PERMISSION_DENIED:return D.PERMISSION_DENIED;case wt.FAILED_PRECONDITION:return D.FAILED_PRECONDITION;case wt.ABORTED:return D.ABORTED;case wt.OUT_OF_RANGE:return D.OUT_OF_RANGE;case wt.UNIMPLEMENTED:return D.UNIMPLEMENTED;case wt.DATA_LOSS:return D.DATA_LOSS;default:return ae(39323,{code:n})}}(Ne=wt||(wt={}))[Ne.OK=0]="OK",Ne[Ne.CANCELLED=1]="CANCELLED",Ne[Ne.UNKNOWN=2]="UNKNOWN",Ne[Ne.INVALID_ARGUMENT=3]="INVALID_ARGUMENT",Ne[Ne.DEADLINE_EXCEEDED=4]="DEADLINE_EXCEEDED",Ne[Ne.NOT_FOUND=5]="NOT_FOUND",Ne[Ne.ALREADY_EXISTS=6]="ALREADY_EXISTS",Ne[Ne.PERMISSION_DENIED=7]="PERMISSION_DENIED",Ne[Ne.UNAUTHENTICATED=16]="UNAUTHENTICATED",Ne[Ne.RESOURCE_EXHAUSTED=8]="RESOURCE_EXHAUSTED",Ne[Ne.FAILED_PRECONDITION=9]="FAILED_PRECONDITION",Ne[Ne.ABORTED=10]="ABORTED",Ne[Ne.OUT_OF_RANGE=11]="OUT_OF_RANGE",Ne[Ne.UNIMPLEMENTED=12]="UNIMPLEMENTED",Ne[Ne.INTERNAL=13]="INTERNAL",Ne[Ne.UNAVAILABLE=14]="UNAVAILABLE",Ne[Ne.DATA_LOSS=15]="DATA_LOSS";/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const jT=new Br([4294967295,4294967295],0);function ef(n){const e=gm().encode(n),t=new cm;return t.update(e),new Uint8Array(t.digest())}function tf(n){const e=new DataView(n.buffer),t=e.getUint32(0,!0),r=e.getUint32(4,!0),i=e.getUint32(8,!0),s=e.getUint32(12,!0);return[new Br([t,r],0),new Br([i,s],0)]}class Au{constructor(e,t,r){if(this.bitmap=e,this.padding=t,this.hashCount=r,t<0||t>=8)throw new Os(`Invalid padding: ${t}`);if(r<0)throw new Os(`Invalid hash count: ${r}`);if(e.length>0&&this.hashCount===0)throw new Os(`Invalid hash count: ${r}`);if(e.length===0&&t!==0)throw new Os(`Invalid padding when bitmap length is 0: ${t}`);this.fe=8*e.length-t,this.ge=Br.fromNumber(this.fe)}pe(e,t,r){let i=e.add(t.multiply(Br.fromNumber(r)));return i.compare(jT)===1&&(i=new Br([i.getBits(0),i.getBits(1)],0)),i.modulo(this.ge).toNumber()}ye(e){return!!(this.bitmap[Math.floor(e/8)]&1<<e%8)}mightContain(e){if(this.fe===0)return!1;const t=ef(e),[r,i]=tf(t);for(let s=0;s<this.hashCount;s++){const a=this.pe(r,i,s);if(!this.ye(a))return!1}return!0}static create(e,t,r){const i=e%8==0?0:8-e%8,s=new Uint8Array(Math.ceil(e/8)),a=new Au(s,i,t);return r.forEach((c=>a.insert(c))),a}insert(e){if(this.fe===0)return;const t=ef(e),[r,i]=tf(t);for(let s=0;s<this.hashCount;s++){const a=this.pe(r,i,s);this.we(a)}}we(e){const t=Math.floor(e/8),r=e%8;this.bitmap[t]|=1<<r}}class Os extends Error{constructor(){super(...arguments),this.name="BloomFilterError"}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Tc{constructor(e,t,r,i,s){this.snapshotVersion=e,this.targetChanges=t,this.targetMismatches=r,this.documentUpdates=i,this.resolvedLimboDocuments=s}static createSynthesizedRemoteEventForCurrentChange(e,t,r){const i=new Map;return i.set(e,wo.createSynthesizedTargetChangeForCurrentChange(e,t,r)),new Tc(de.min(),i,new ct(Ie),Tr(),Pe())}}class wo{constructor(e,t,r,i,s){this.resumeToken=e,this.current=t,this.addedDocuments=r,this.modifiedDocuments=i,this.removedDocuments=s}static createSynthesizedTargetChangeForCurrentChange(e,t,r){return new wo(r,t,Pe(),Pe(),Pe())}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ia{constructor(e,t,r,i){this.Se=e,this.removedTargetIds=t,this.key=r,this.be=i}}class Qm{constructor(e,t){this.targetId=e,this.De=t}}class Ym{constructor(e,t,r=Ht.EMPTY_BYTE_STRING,i=null){this.state=e,this.targetIds=t,this.resumeToken=r,this.cause=i}}class nf{constructor(){this.ve=0,this.Ce=rf(),this.Fe=Ht.EMPTY_BYTE_STRING,this.Me=!1,this.xe=!0}get current(){return this.Me}get resumeToken(){return this.Fe}get Oe(){return this.ve!==0}get Ne(){return this.xe}Be(e){e.approximateByteSize()>0&&(this.xe=!0,this.Fe=e)}Le(){let e=Pe(),t=Pe(),r=Pe();return this.Ce.forEach(((i,s)=>{switch(s){case 0:e=e.add(i);break;case 2:t=t.add(i);break;case 1:r=r.add(i);break;default:ae(38017,{changeType:s})}})),new wo(this.Fe,this.Me,e,t,r)}ke(){this.xe=!1,this.Ce=rf()}qe(e,t){this.xe=!0,this.Ce=this.Ce.insert(e,t)}Qe(e){this.xe=!0,this.Ce=this.Ce.remove(e)}$e(){this.ve+=1}Ue(){this.ve-=1,Be(this.ve>=0,3241,{ve:this.ve})}Ke(){this.xe=!0,this.Me=!0}}class HT{constructor(e){this.We=e,this.Ge=new Map,this.ze=Tr(),this.je=sa(),this.Je=sa(),this.He=new ct(Ie)}Ye(e){for(const t of e.Se)e.be&&e.be.isFoundDocument()?this.Ze(t,e.be):this.Xe(t,e.key,e.be);for(const t of e.removedTargetIds)this.Xe(t,e.key,e.be)}et(e){this.forEachTarget(e,(t=>{const r=this.tt(t);switch(e.state){case 0:this.nt(t)&&r.Be(e.resumeToken);break;case 1:r.Ue(),r.Oe||r.ke(),r.Be(e.resumeToken);break;case 2:r.Ue(),r.Oe||this.removeTarget(t);break;case 3:this.nt(t)&&(r.Ke(),r.Be(e.resumeToken));break;case 4:this.nt(t)&&(this.rt(t),r.Be(e.resumeToken));break;default:ae(56790,{state:e.state})}}))}forEachTarget(e,t){e.targetIds.length>0?e.targetIds.forEach(t):this.Ge.forEach(((r,i)=>{this.nt(i)&&t(i)}))}it(e){const t=e.targetId,r=e.De.count,i=this.st(t);if(i){const s=i.target;if(kl(s))if(r===0){const a=new re(s.path);this.Xe(t,a,tn.newNoDocument(a,de.min()))}else Be(r===1,20013,{expectedCount:r});else{const a=this.ot(t);if(a!==r){const c=this._t(e),u=c?this.ut(c,e,a):1;if(u!==0){this.rt(t);const d=u===2?"TargetPurposeExistenceFilterMismatchBloom":"TargetPurposeExistenceFilterMismatch";this.He=this.He.insert(t,d)}}}}}_t(e){const t=e.De.unchangedNames;if(!t||!t.bits)return null;const{bits:{bitmap:r="",padding:i=0},hashCount:s=0}=t;let a,c;try{a=Gr(r).toUint8Array()}catch(u){if(u instanceof Tm)return jr("Decoding the base64 bloom filter in existence filter failed ("+u.message+"); ignoring the bloom filter and falling back to full re-query."),null;throw u}try{c=new Au(a,i,s)}catch(u){return jr(u instanceof Os?"BloomFilter error: ":"Applying bloom filter failed: ",u),null}return c.fe===0?null:c}ut(e,t,r){return t.De.count===r-this.ht(e,t.targetId)?0:2}ht(e,t){const r=this.We.getRemoteKeysForTarget(t);let i=0;return r.forEach((s=>{const a=this.We.lt(),c=`projects/${a.projectId}/databases/${a.database}/documents/${s.path.canonicalString()}`;e.mightContain(c)||(this.Xe(t,s,null),i++)})),i}Pt(e){const t=new Map;this.Ge.forEach(((s,a)=>{const c=this.st(a);if(c){if(s.current&&kl(c.target)){const u=new re(c.target.path);this.Tt(u).has(a)||this.It(a,u)||this.Xe(a,u,tn.newNoDocument(u,e))}s.Ne&&(t.set(a,s.Le()),s.ke())}}));let r=Pe();this.Je.forEach(((s,a)=>{let c=!0;a.forEachWhile((u=>{const d=this.st(u);return!d||d.purpose==="TargetPurposeLimboResolution"||(c=!1,!1)})),c&&(r=r.add(s))})),this.ze.forEach(((s,a)=>a.setReadTime(e)));const i=new Tc(e,t,this.He,this.ze,r);return this.ze=Tr(),this.je=sa(),this.Je=sa(),this.He=new ct(Ie),i}Ze(e,t){if(!this.nt(e))return;const r=this.It(e,t.key)?2:0;this.tt(e).qe(t.key,r),this.ze=this.ze.insert(t.key,t),this.je=this.je.insert(t.key,this.Tt(t.key).add(e)),this.Je=this.Je.insert(t.key,this.dt(t.key).add(e))}Xe(e,t,r){if(!this.nt(e))return;const i=this.tt(e);this.It(e,t)?i.qe(t,1):i.Qe(t),this.Je=this.Je.insert(t,this.dt(t).delete(e)),this.Je=this.Je.insert(t,this.dt(t).add(e)),r&&(this.ze=this.ze.insert(t,r))}removeTarget(e){this.Ge.delete(e)}ot(e){const t=this.tt(e).Le();return this.We.getRemoteKeysForTarget(e).size+t.addedDocuments.size-t.removedDocuments.size}$e(e){this.tt(e).$e()}tt(e){let t=this.Ge.get(e);return t||(t=new nf,this.Ge.set(e,t)),t}dt(e){let t=this.Je.get(e);return t||(t=new Dt(Ie),this.Je=this.Je.insert(e,t)),t}Tt(e){let t=this.je.get(e);return t||(t=new Dt(Ie),this.je=this.je.insert(e,t)),t}nt(e){const t=this.st(e)!==null;return t||$("WatchChangeAggregator","Detected inactive target",e),t}st(e){const t=this.Ge.get(e);return t&&t.Oe?null:this.We.Et(e)}rt(e){this.Ge.set(e,new nf),this.We.getRemoteKeysForTarget(e).forEach((t=>{this.Xe(e,t,null)}))}It(e,t){return this.We.getRemoteKeysForTarget(e).has(t)}}function sa(){return new ct(re.comparator)}function rf(){return new ct(re.comparator)}const WT={asc:"ASCENDING",desc:"DESCENDING"},GT={"<":"LESS_THAN","<=":"LESS_THAN_OR_EQUAL",">":"GREATER_THAN",">=":"GREATER_THAN_OR_EQUAL","==":"EQUAL","!=":"NOT_EQUAL","array-contains":"ARRAY_CONTAINS",in:"IN","not-in":"NOT_IN","array-contains-any":"ARRAY_CONTAINS_ANY"},KT={and:"AND",or:"OR"};class QT{constructor(e,t){this.databaseId=e,this.useProto3Json=t}}function Nl(n,e){return n.useProto3Json||mc(e)?e:{value:e}}function Qa(n,e){return n.useProto3Json?`${new Date(1e3*e.seconds).toISOString().replace(/\.\d*/,"").replace("Z","")}.${("000000000"+e.nanoseconds).slice(-9)}Z`:{seconds:""+e.seconds,nanos:e.nanoseconds}}function Xm(n,e){return n.useProto3Json?e.toBase64():e.toUint8Array()}function YT(n,e){return Qa(n,e.toTimestamp())}function er(n){return Be(!!n,49232),de.fromTimestamp((function(t){const r=Wr(t);return new st(r.seconds,r.nanos)})(n))}function bu(n,e){return Ml(n,e).canonicalString()}function Ml(n,e){const t=(function(i){return new tt(["projects",i.projectId,"databases",i.database])})(n).child("documents");return e===void 0?t:t.child(e)}function Jm(n){const e=tt.fromString(n);return Be(rg(e),10190,{key:e.toString()}),e}function Vl(n,e){return bu(n.databaseId,e.path)}function tl(n,e){const t=Jm(e);if(t.get(1)!==n.databaseId.projectId)throw new j(D.INVALID_ARGUMENT,"Tried to deserialize key from different project: "+t.get(1)+" vs "+n.databaseId.projectId);if(t.get(3)!==n.databaseId.database)throw new j(D.INVALID_ARGUMENT,"Tried to deserialize key from different database: "+t.get(3)+" vs "+n.databaseId.database);return new re(eg(t))}function Zm(n,e){return bu(n.databaseId,e)}function XT(n){const e=Jm(n);return e.length===4?tt.emptyPath():eg(e)}function Ol(n){return new tt(["projects",n.databaseId.projectId,"databases",n.databaseId.database]).canonicalString()}function eg(n){return Be(n.length>4&&n.get(4)==="documents",29091,{key:n.toString()}),n.popFirst(5)}function sf(n,e,t){return{name:Vl(n,e),fields:t.value.mapValue.fields}}function JT(n,e){let t;if("targetChange"in e){e.targetChange;const r=(function(d){return d==="NO_CHANGE"?0:d==="ADD"?1:d==="REMOVE"?2:d==="CURRENT"?3:d==="RESET"?4:ae(39313,{state:d})})(e.targetChange.targetChangeType||"NO_CHANGE"),i=e.targetChange.targetIds||[],s=(function(d,f){return d.useProto3Json?(Be(f===void 0||typeof f=="string",58123),Ht.fromBase64String(f||"")):(Be(f===void 0||f instanceof Buffer||f instanceof Uint8Array,16193),Ht.fromUint8Array(f||new Uint8Array))})(n,e.targetChange.resumeToken),a=e.targetChange.cause,c=a&&(function(d){const f=d.code===void 0?D.UNKNOWN:Km(d.code);return new j(f,d.message||"")})(a);t=new Ym(r,i,s,c||null)}else if("documentChange"in e){e.documentChange;const r=e.documentChange;r.document,r.document.name,r.document.updateTime;const i=tl(n,r.document.name),s=er(r.document.updateTime),a=r.document.createTime?er(r.document.createTime):de.min(),c=new vn({mapValue:{fields:r.document.fields}}),u=tn.newFoundDocument(i,s,a,c),d=r.targetIds||[],f=r.removedTargetIds||[];t=new Ia(d,f,u.key,u)}else if("documentDelete"in e){e.documentDelete;const r=e.documentDelete;r.document;const i=tl(n,r.document),s=r.readTime?er(r.readTime):de.min(),a=tn.newNoDocument(i,s),c=r.removedTargetIds||[];t=new Ia([],c,a.key,a)}else if("documentRemove"in e){e.documentRemove;const r=e.documentRemove;r.document;const i=tl(n,r.document),s=r.removedTargetIds||[];t=new Ia([],s,i,null)}else{if(!("filter"in e))return ae(11601,{At:e});{e.filter;const r=e.filter;r.targetId;const{count:i=0,unchangedNames:s}=r,a=new $T(i,s),c=r.targetId;t=new Qm(c,a)}}return t}function ZT(n,e){let t;if(e instanceof To)t={update:sf(n,e.key,e.value)};else if(e instanceof wu)t={delete:Vl(n,e.key)};else if(e instanceof Jr)t={update:sf(n,e.key,e.data),updateMask:cw(e.fieldMask)};else{if(!(e instanceof UT))return ae(16599,{Rt:e.type});t={verify:Vl(n,e.key)}}return e.fieldTransforms.length>0&&(t.updateTransforms=e.fieldTransforms.map((r=>(function(s,a){const c=a.transform;if(c instanceof uo)return{fieldPath:a.field.canonicalString(),setToServerValue:"REQUEST_TIME"};if(c instanceof ho)return{fieldPath:a.field.canonicalString(),appendMissingElements:{values:c.elements}};if(c instanceof fo)return{fieldPath:a.field.canonicalString(),removeAllFromArray:{values:c.elements}};if(c instanceof Ka)return{fieldPath:a.field.canonicalString(),increment:c.Ee};throw ae(20930,{transform:a.transform})})(0,r)))),e.precondition.isNone||(t.currentDocument=(function(i,s){return s.updateTime!==void 0?{updateTime:YT(i,s.updateTime)}:s.exists!==void 0?{exists:s.exists}:ae(27497)})(n,e.precondition)),t}function ew(n,e){return n&&n.length>0?(Be(e!==void 0,14353),n.map((t=>(function(i,s){let a=i.updateTime?er(i.updateTime):er(s);return a.isEqual(de.min())&&(a=er(s)),new OT(a,i.transformResults||[])})(t,e)))):[]}function tw(n,e){return{documents:[Zm(n,e.path)]}}function nw(n,e){const t={structuredQuery:{}},r=e.path;let i;e.collectionGroup!==null?(i=r,t.structuredQuery.from=[{collectionId:e.collectionGroup,allDescendants:!0}]):(i=r.popLast(),t.structuredQuery.from=[{collectionId:r.lastSegment()}]),t.parent=Zm(n,i);const s=(function(d){if(d.length!==0)return ng($n.create(d,"and"))})(e.filters);s&&(t.structuredQuery.where=s);const a=(function(d){if(d.length!==0)return d.map((f=>(function(m){return{field:Fi(m.field),direction:sw(m.dir)}})(f)))})(e.orderBy);a&&(t.structuredQuery.orderBy=a);const c=Nl(n,e.limit);return c!==null&&(t.structuredQuery.limit=c),e.startAt&&(t.structuredQuery.startAt=(function(d){return{before:d.inclusive,values:d.position}})(e.startAt)),e.endAt&&(t.structuredQuery.endAt=(function(d){return{before:!d.inclusive,values:d.position}})(e.endAt)),{Vt:t,parent:i}}function rw(n){let e=XT(n.parent);const t=n.structuredQuery,r=t.from?t.from.length:0;let i=null;if(r>0){Be(r===1,65062);const f=t.from[0];f.allDescendants?i=f.collectionId:e=e.child(f.collectionId)}let s=[];t.where&&(s=(function(g){const m=tg(g);return m instanceof $n&&Dm(m)?m.getFilters():[m]})(t.where));let a=[];t.orderBy&&(a=(function(g){return g.map((m=>(function(R){return new Ga(Ui(R.field),(function(k){switch(k){case"ASCENDING":return"asc";case"DESCENDING":return"desc";default:return}})(R.direction))})(m)))})(t.orderBy));let c=null;t.limit&&(c=(function(g){let m;return m=typeof g=="object"?g.value:g,mc(m)?null:m})(t.limit));let u=null;t.startAt&&(u=(function(g){const m=!!g.before,E=g.values||[];return new Wa(E,m)})(t.startAt));let d=null;return t.endAt&&(d=(function(g){const m=!g.before,E=g.values||[];return new Wa(E,m)})(t.endAt)),wT(e,i,a,s,c,"F",u,d)}function iw(n,e){const t=(function(i){switch(i){case"TargetPurposeListen":return null;case"TargetPurposeExistenceFilterMismatch":return"existence-filter-mismatch";case"TargetPurposeExistenceFilterMismatchBloom":return"existence-filter-mismatch-bloom";case"TargetPurposeLimboResolution":return"limbo-document";default:return ae(28987,{purpose:i})}})(e.purpose);return t==null?null:{"goog-listen-tags":t}}function tg(n){return n.unaryFilter!==void 0?(function(t){switch(t.unaryFilter.op){case"IS_NAN":const r=Ui(t.unaryFilter.field);return At.create(r,"==",{doubleValue:NaN});case"IS_NULL":const i=Ui(t.unaryFilter.field);return At.create(i,"==",{nullValue:"NULL_VALUE"});case"IS_NOT_NAN":const s=Ui(t.unaryFilter.field);return At.create(s,"!=",{doubleValue:NaN});case"IS_NOT_NULL":const a=Ui(t.unaryFilter.field);return At.create(a,"!=",{nullValue:"NULL_VALUE"});case"OPERATOR_UNSPECIFIED":return ae(61313);default:return ae(60726)}})(n):n.fieldFilter!==void 0?(function(t){return At.create(Ui(t.fieldFilter.field),(function(i){switch(i){case"EQUAL":return"==";case"NOT_EQUAL":return"!=";case"GREATER_THAN":return">";case"GREATER_THAN_OR_EQUAL":return">=";case"LESS_THAN":return"<";case"LESS_THAN_OR_EQUAL":return"<=";case"ARRAY_CONTAINS":return"array-contains";case"IN":return"in";case"NOT_IN":return"not-in";case"ARRAY_CONTAINS_ANY":return"array-contains-any";case"OPERATOR_UNSPECIFIED":return ae(58110);default:return ae(50506)}})(t.fieldFilter.op),t.fieldFilter.value)})(n):n.compositeFilter!==void 0?(function(t){return $n.create(t.compositeFilter.filters.map((r=>tg(r))),(function(i){switch(i){case"AND":return"and";case"OR":return"or";default:return ae(1026)}})(t.compositeFilter.op))})(n):ae(30097,{filter:n})}function sw(n){return WT[n]}function ow(n){return GT[n]}function aw(n){return KT[n]}function Fi(n){return{fieldPath:n.canonicalString()}}function Ui(n){return zt.fromServerFormat(n.fieldPath)}function ng(n){return n instanceof At?(function(t){if(t.op==="=="){if(Hd(t.value))return{unaryFilter:{field:Fi(t.field),op:"IS_NAN"}};if(jd(t.value))return{unaryFilter:{field:Fi(t.field),op:"IS_NULL"}}}else if(t.op==="!="){if(Hd(t.value))return{unaryFilter:{field:Fi(t.field),op:"IS_NOT_NAN"}};if(jd(t.value))return{unaryFilter:{field:Fi(t.field),op:"IS_NOT_NULL"}}}return{fieldFilter:{field:Fi(t.field),op:ow(t.op),value:t.value}}})(n):n instanceof $n?(function(t){const r=t.getFilters().map((i=>ng(i)));return r.length===1?r[0]:{compositeFilter:{op:aw(t.op),filters:r}}})(n):ae(54877,{filter:n})}function cw(n){const e=[];return n.fields.forEach((t=>e.push(t.canonicalString()))),{fieldPaths:e}}function rg(n){return n.length>=4&&n.get(0)==="projects"&&n.get(2)==="databases"}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Nr{constructor(e,t,r,i,s=de.min(),a=de.min(),c=Ht.EMPTY_BYTE_STRING,u=null){this.target=e,this.targetId=t,this.purpose=r,this.sequenceNumber=i,this.snapshotVersion=s,this.lastLimboFreeSnapshotVersion=a,this.resumeToken=c,this.expectedCount=u}withSequenceNumber(e){return new Nr(this.target,this.targetId,this.purpose,e,this.snapshotVersion,this.lastLimboFreeSnapshotVersion,this.resumeToken,this.expectedCount)}withResumeToken(e,t){return new Nr(this.target,this.targetId,this.purpose,this.sequenceNumber,t,this.lastLimboFreeSnapshotVersion,e,null)}withExpectedCount(e){return new Nr(this.target,this.targetId,this.purpose,this.sequenceNumber,this.snapshotVersion,this.lastLimboFreeSnapshotVersion,this.resumeToken,e)}withLastLimboFreeSnapshotVersion(e){return new Nr(this.target,this.targetId,this.purpose,this.sequenceNumber,this.snapshotVersion,e,this.resumeToken,this.expectedCount)}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class lw{constructor(e){this.gt=e}}function uw(n){const e=rw({parent:n.parent,structuredQuery:n.structuredQuery});return n.limitType==="LAST"?xl(e,e.limit,"L"):e}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class hw{constructor(){this.Dn=new dw}addToCollectionParentIndex(e,t){return this.Dn.add(t),x.resolve()}getCollectionParents(e,t){return x.resolve(this.Dn.getEntries(t))}addFieldIndex(e,t){return x.resolve()}deleteFieldIndex(e,t){return x.resolve()}deleteAllFieldIndexes(e){return x.resolve()}createTargetIndexes(e,t){return x.resolve()}getDocumentsMatchingTarget(e,t){return x.resolve(null)}getIndexType(e,t){return x.resolve(0)}getFieldIndexes(e,t){return x.resolve([])}getNextCollectionGroupToUpdate(e){return x.resolve(null)}getMinOffset(e,t){return x.resolve(Hr.min())}getMinOffsetFromCollectionGroup(e,t){return x.resolve(Hr.min())}updateCollectionGroup(e,t,r){return x.resolve()}updateIndexEntries(e,t){return x.resolve()}}class dw{constructor(){this.index={}}add(e){const t=e.lastSegment(),r=e.popLast(),i=this.index[t]||new Dt(tt.comparator),s=!i.has(r);return this.index[t]=i.add(r),s}has(e){const t=e.lastSegment(),r=e.popLast(),i=this.index[t];return i&&i.has(r)}getEntries(e){return(this.index[e]||new Dt(tt.comparator)).toArray()}}/**
 * @license
 * Copyright 2018 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const of={didRun:!1,sequenceNumbersCollected:0,targetsRemoved:0,documentsRemoved:0},ig=41943040;class yn{static withCacheSize(e){return new yn(e,yn.DEFAULT_COLLECTION_PERCENTILE,yn.DEFAULT_MAX_SEQUENCE_NUMBERS_TO_COLLECT)}constructor(e,t,r){this.cacheSizeCollectionThreshold=e,this.percentileToCollect=t,this.maximumSequenceNumbersToCollect=r}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */yn.DEFAULT_COLLECTION_PERCENTILE=10,yn.DEFAULT_MAX_SEQUENCE_NUMBERS_TO_COLLECT=1e3,yn.DEFAULT=new yn(ig,yn.DEFAULT_COLLECTION_PERCENTILE,yn.DEFAULT_MAX_SEQUENCE_NUMBERS_TO_COLLECT),yn.DISABLED=new yn(-1,0,0);/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class os{constructor(e){this._r=e}next(){return this._r+=2,this._r}static ar(){return new os(0)}static ur(){return new os(-1)}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const af="LruGarbageCollector",fw=1048576;function cf([n,e],[t,r]){const i=Ie(n,t);return i===0?Ie(e,r):i}class pw{constructor(e){this.Tr=e,this.buffer=new Dt(cf),this.Ir=0}dr(){return++this.Ir}Er(e){const t=[e,this.dr()];if(this.buffer.size<this.Tr)this.buffer=this.buffer.add(t);else{const r=this.buffer.last();cf(t,r)<0&&(this.buffer=this.buffer.delete(r).add(t))}}get maxValue(){return this.buffer.last()[0]}}class mw{constructor(e,t,r){this.garbageCollector=e,this.asyncQueue=t,this.localStore=r,this.Ar=null}start(){this.garbageCollector.params.cacheSizeCollectionThreshold!==-1&&this.Rr(6e4)}stop(){this.Ar&&(this.Ar.cancel(),this.Ar=null)}get started(){return this.Ar!==null}Rr(e){$(af,`Garbage collection scheduled in ${e}ms`),this.Ar=this.asyncQueue.enqueueAfterDelay("lru_garbage_collection",e,(async()=>{this.Ar=null;try{await this.localStore.collectGarbage(this.garbageCollector)}catch(t){ps(t)?$(af,"Ignoring IndexedDB error during garbage collection: ",t):await fs(t)}await this.Rr(3e5)}))}}class gw{constructor(e,t){this.Vr=e,this.params=t}calculateTargetCount(e,t){return this.Vr.mr(e).next((r=>Math.floor(t/100*r)))}nthSequenceNumber(e,t){if(t===0)return x.resolve(pc.ue);const r=new pw(t);return this.Vr.forEachTarget(e,(i=>r.Er(i.sequenceNumber))).next((()=>this.Vr.gr(e,(i=>r.Er(i))))).next((()=>r.maxValue))}removeTargets(e,t,r){return this.Vr.removeTargets(e,t,r)}removeOrphanedDocuments(e,t){return this.Vr.removeOrphanedDocuments(e,t)}collect(e,t){return this.params.cacheSizeCollectionThreshold===-1?($("LruGarbageCollector","Garbage collection skipped; disabled"),x.resolve(of)):this.getCacheSize(e).next((r=>r<this.params.cacheSizeCollectionThreshold?($("LruGarbageCollector",`Garbage collection skipped; Cache size ${r} is lower than threshold ${this.params.cacheSizeCollectionThreshold}`),of):this.pr(e,t)))}getCacheSize(e){return this.Vr.getCacheSize(e)}pr(e,t){let r,i,s,a,c,u,d;const f=Date.now();return this.calculateTargetCount(e,this.params.percentileToCollect).next((g=>(g>this.params.maximumSequenceNumbersToCollect?($("LruGarbageCollector",`Capping sequence numbers to collect down to the maximum of ${this.params.maximumSequenceNumbersToCollect} from ${g}`),i=this.params.maximumSequenceNumbersToCollect):i=g,a=Date.now(),this.nthSequenceNumber(e,i)))).next((g=>(r=g,c=Date.now(),this.removeTargets(e,r,t)))).next((g=>(s=g,u=Date.now(),this.removeOrphanedDocuments(e,r)))).next((g=>(d=Date.now(),Oi()<=Re.DEBUG&&$("LruGarbageCollector",`LRU Garbage Collection
	Counted targets in ${a-f}ms
	Determined least recently used ${i} in `+(c-a)+`ms
	Removed ${s} targets in `+(u-c)+`ms
	Removed ${g} documents in `+(d-u)+`ms
Total Duration: ${d-f}ms`),x.resolve({didRun:!0,sequenceNumbersCollected:i,targetsRemoved:s,documentsRemoved:g}))))}}function yw(n,e){return new gw(n,e)}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class _w{constructor(){this.changes=new bi((e=>e.toString()),((e,t)=>e.isEqual(t))),this.changesApplied=!1}addEntry(e){this.assertNotApplied(),this.changes.set(e.key,e)}removeEntry(e,t){this.assertNotApplied(),this.changes.set(e,tn.newInvalidDocument(e).setReadTime(t))}getEntry(e,t){this.assertNotApplied();const r=this.changes.get(t);return r!==void 0?x.resolve(r):this.getFromCache(e,t)}getEntries(e,t){return this.getAllFromCache(e,t)}apply(e){return this.assertNotApplied(),this.changesApplied=!0,this.applyChanges(e)}assertNotApplied(){}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class vw{constructor(e,t){this.overlayedDocument=e,this.mutatedFields=t}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ew{constructor(e,t,r,i){this.remoteDocumentCache=e,this.mutationQueue=t,this.documentOverlayCache=r,this.indexManager=i}getDocument(e,t){let r=null;return this.documentOverlayCache.getOverlay(e,t).next((i=>(r=i,this.remoteDocumentCache.getEntry(e,t)))).next((i=>(r!==null&&Js(r.mutation,i,bn.empty(),st.now()),i)))}getDocuments(e,t){return this.remoteDocumentCache.getEntries(e,t).next((r=>this.getLocalViewOfDocuments(e,r,Pe()).next((()=>r))))}getLocalViewOfDocuments(e,t,r=Pe()){const i=ai();return this.populateOverlays(e,i,t).next((()=>this.computeViews(e,t,i,r).next((s=>{let a=Vs();return s.forEach(((c,u)=>{a=a.insert(c,u.overlayedDocument)})),a}))))}getOverlayedDocuments(e,t){const r=ai();return this.populateOverlays(e,r,t).next((()=>this.computeViews(e,t,r,Pe())))}populateOverlays(e,t,r){const i=[];return r.forEach((s=>{t.has(s)||i.push(s)})),this.documentOverlayCache.getOverlays(e,i).next((s=>{s.forEach(((a,c)=>{t.set(a,c)}))}))}computeViews(e,t,r,i){let s=Tr();const a=Xs(),c=(function(){return Xs()})();return t.forEach(((u,d)=>{const f=r.get(d.key);i.has(d.key)&&(f===void 0||f.mutation instanceof Jr)?s=s.insert(d.key,d):f!==void 0?(a.set(d.key,f.mutation.getFieldMask()),Js(f.mutation,d,f.mutation.getFieldMask(),st.now())):a.set(d.key,bn.empty())})),this.recalculateAndSaveOverlays(e,s).next((u=>(u.forEach(((d,f)=>a.set(d,f))),t.forEach(((d,f)=>{var g;return c.set(d,new vw(f,(g=a.get(d))!==null&&g!==void 0?g:null))})),c)))}recalculateAndSaveOverlays(e,t){const r=Xs();let i=new ct(((a,c)=>a-c)),s=Pe();return this.mutationQueue.getAllMutationBatchesAffectingDocumentKeys(e,t).next((a=>{for(const c of a)c.keys().forEach((u=>{const d=t.get(u);if(d===null)return;let f=r.get(u)||bn.empty();f=c.applyToLocalView(d,f),r.set(u,f);const g=(i.get(c.batchId)||Pe()).add(u);i=i.insert(c.batchId,g)}))})).next((()=>{const a=[],c=i.getReverseIterator();for(;c.hasNext();){const u=c.getNext(),d=u.key,f=u.value,g=Bm();f.forEach((m=>{if(!s.has(m)){const E=Wm(t.get(m),r.get(m));E!==null&&g.set(m,E),s=s.add(m)}})),a.push(this.documentOverlayCache.saveOverlays(e,d,g))}return x.waitFor(a)})).next((()=>r))}recalculateAndSaveOverlaysForDocumentKeys(e,t){return this.remoteDocumentCache.getEntries(e,t).next((r=>this.recalculateAndSaveOverlays(e,r)))}getDocumentsMatchingQuery(e,t,r,i){return(function(a){return re.isDocumentKey(a.path)&&a.collectionGroup===null&&a.filters.length===0})(t)?this.getDocumentsMatchingDocumentQuery(e,t.path):Vm(t)?this.getDocumentsMatchingCollectionGroupQuery(e,t,r,i):this.getDocumentsMatchingCollectionQuery(e,t,r,i)}getNextDocuments(e,t,r,i){return this.remoteDocumentCache.getAllFromCollectionGroup(e,t,r,i).next((s=>{const a=i-s.size>0?this.documentOverlayCache.getOverlaysForCollectionGroup(e,t,r.largestBatchId,i-s.size):x.resolve(ai());let c=oo,u=s;return a.next((d=>x.forEach(d,((f,g)=>(c<g.largestBatchId&&(c=g.largestBatchId),s.get(f)?x.resolve():this.remoteDocumentCache.getEntry(e,f).next((m=>{u=u.insert(f,m)}))))).next((()=>this.populateOverlays(e,d,s))).next((()=>this.computeViews(e,u,d,Pe()))).next((f=>({batchId:c,changes:Um(f)})))))}))}getDocumentsMatchingDocumentQuery(e,t){return this.getDocument(e,new re(t)).next((r=>{let i=Vs();return r.isFoundDocument()&&(i=i.insert(r.key,r)),i}))}getDocumentsMatchingCollectionGroupQuery(e,t,r,i){const s=t.collectionGroup;let a=Vs();return this.indexManager.getCollectionParents(e,s).next((c=>x.forEach(c,(u=>{const d=(function(g,m){return new Eo(m,null,g.explicitOrderBy.slice(),g.filters.slice(),g.limit,g.limitType,g.startAt,g.endAt)})(t,u.child(s));return this.getDocumentsMatchingCollectionQuery(e,d,r,i).next((f=>{f.forEach(((g,m)=>{a=a.insert(g,m)}))}))})).next((()=>a))))}getDocumentsMatchingCollectionQuery(e,t,r,i){let s;return this.documentOverlayCache.getOverlaysForCollection(e,t.path,r.largestBatchId).next((a=>(s=a,this.remoteDocumentCache.getDocumentsMatchingQuery(e,t,r,s,i)))).next((a=>{s.forEach(((u,d)=>{const f=d.getKey();a.get(f)===null&&(a=a.insert(f,tn.newInvalidDocument(f)))}));let c=Vs();return a.forEach(((u,d)=>{const f=s.get(u);f!==void 0&&Js(f.mutation,d,bn.empty(),st.now()),_c(t,d)&&(c=c.insert(u,d))})),c}))}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Tw{constructor(e){this.serializer=e,this.Br=new Map,this.Lr=new Map}getBundleMetadata(e,t){return x.resolve(this.Br.get(t))}saveBundleMetadata(e,t){return this.Br.set(t.id,(function(i){return{id:i.id,version:i.version,createTime:er(i.createTime)}})(t)),x.resolve()}getNamedQuery(e,t){return x.resolve(this.Lr.get(t))}saveNamedQuery(e,t){return this.Lr.set(t.name,(function(i){return{name:i.name,query:uw(i.bundledQuery),readTime:er(i.readTime)}})(t)),x.resolve()}}/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class ww{constructor(){this.overlays=new ct(re.comparator),this.kr=new Map}getOverlay(e,t){return x.resolve(this.overlays.get(t))}getOverlays(e,t){const r=ai();return x.forEach(t,(i=>this.getOverlay(e,i).next((s=>{s!==null&&r.set(i,s)})))).next((()=>r))}saveOverlays(e,t,r){return r.forEach(((i,s)=>{this.wt(e,t,s)})),x.resolve()}removeOverlaysForBatchId(e,t,r){const i=this.kr.get(r);return i!==void 0&&(i.forEach((s=>this.overlays=this.overlays.remove(s))),this.kr.delete(r)),x.resolve()}getOverlaysForCollection(e,t,r){const i=ai(),s=t.length+1,a=new re(t.child("")),c=this.overlays.getIteratorFrom(a);for(;c.hasNext();){const u=c.getNext().value,d=u.getKey();if(!t.isPrefixOf(d.path))break;d.path.length===s&&u.largestBatchId>r&&i.set(u.getKey(),u)}return x.resolve(i)}getOverlaysForCollectionGroup(e,t,r,i){let s=new ct(((d,f)=>d-f));const a=this.overlays.getIterator();for(;a.hasNext();){const d=a.getNext().value;if(d.getKey().getCollectionGroup()===t&&d.largestBatchId>r){let f=s.get(d.largestBatchId);f===null&&(f=ai(),s=s.insert(d.largestBatchId,f)),f.set(d.getKey(),d)}}const c=ai(),u=s.getIterator();for(;u.hasNext()&&(u.getNext().value.forEach(((d,f)=>c.set(d,f))),!(c.size()>=i)););return x.resolve(c)}wt(e,t,r){const i=this.overlays.get(r.key);if(i!==null){const a=this.kr.get(i.largestBatchId).delete(r.key);this.kr.set(i.largestBatchId,a)}this.overlays=this.overlays.insert(r.key,new qT(t,r));let s=this.kr.get(t);s===void 0&&(s=Pe(),this.kr.set(t,s)),this.kr.set(t,s.add(r.key))}}/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Iw{constructor(){this.sessionToken=Ht.EMPTY_BYTE_STRING}getSessionToken(e){return x.resolve(this.sessionToken)}setSessionToken(e,t){return this.sessionToken=t,x.resolve()}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Su{constructor(){this.qr=new Dt(Vt.Qr),this.$r=new Dt(Vt.Ur)}isEmpty(){return this.qr.isEmpty()}addReference(e,t){const r=new Vt(e,t);this.qr=this.qr.add(r),this.$r=this.$r.add(r)}Kr(e,t){e.forEach((r=>this.addReference(r,t)))}removeReference(e,t){this.Wr(new Vt(e,t))}Gr(e,t){e.forEach((r=>this.removeReference(r,t)))}zr(e){const t=new re(new tt([])),r=new Vt(t,e),i=new Vt(t,e+1),s=[];return this.$r.forEachInRange([r,i],(a=>{this.Wr(a),s.push(a.key)})),s}jr(){this.qr.forEach((e=>this.Wr(e)))}Wr(e){this.qr=this.qr.delete(e),this.$r=this.$r.delete(e)}Jr(e){const t=new re(new tt([])),r=new Vt(t,e),i=new Vt(t,e+1);let s=Pe();return this.$r.forEachInRange([r,i],(a=>{s=s.add(a.key)})),s}containsKey(e){const t=new Vt(e,0),r=this.qr.firstAfterOrEqual(t);return r!==null&&e.isEqual(r.key)}}class Vt{constructor(e,t){this.key=e,this.Hr=t}static Qr(e,t){return re.comparator(e.key,t.key)||Ie(e.Hr,t.Hr)}static Ur(e,t){return Ie(e.Hr,t.Hr)||re.comparator(e.key,t.key)}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Aw{constructor(e,t){this.indexManager=e,this.referenceDelegate=t,this.mutationQueue=[],this.er=1,this.Yr=new Dt(Vt.Qr)}checkEmpty(e){return x.resolve(this.mutationQueue.length===0)}addMutationBatch(e,t,r,i){const s=this.er;this.er++,this.mutationQueue.length>0&&this.mutationQueue[this.mutationQueue.length-1];const a=new BT(s,t,r,i);this.mutationQueue.push(a);for(const c of i)this.Yr=this.Yr.add(new Vt(c.key,s)),this.indexManager.addToCollectionParentIndex(e,c.key.path.popLast());return x.resolve(a)}lookupMutationBatch(e,t){return x.resolve(this.Zr(t))}getNextMutationBatchAfterBatchId(e,t){const r=t+1,i=this.Xr(r),s=i<0?0:i;return x.resolve(this.mutationQueue.length>s?this.mutationQueue[s]:null)}getHighestUnacknowledgedBatchId(){return x.resolve(this.mutationQueue.length===0?mu:this.er-1)}getAllMutationBatches(e){return x.resolve(this.mutationQueue.slice())}getAllMutationBatchesAffectingDocumentKey(e,t){const r=new Vt(t,0),i=new Vt(t,Number.POSITIVE_INFINITY),s=[];return this.Yr.forEachInRange([r,i],(a=>{const c=this.Zr(a.Hr);s.push(c)})),x.resolve(s)}getAllMutationBatchesAffectingDocumentKeys(e,t){let r=new Dt(Ie);return t.forEach((i=>{const s=new Vt(i,0),a=new Vt(i,Number.POSITIVE_INFINITY);this.Yr.forEachInRange([s,a],(c=>{r=r.add(c.Hr)}))})),x.resolve(this.ei(r))}getAllMutationBatchesAffectingQuery(e,t){const r=t.path,i=r.length+1;let s=r;re.isDocumentKey(s)||(s=s.child(""));const a=new Vt(new re(s),0);let c=new Dt(Ie);return this.Yr.forEachWhile((u=>{const d=u.key.path;return!!r.isPrefixOf(d)&&(d.length===i&&(c=c.add(u.Hr)),!0)}),a),x.resolve(this.ei(c))}ei(e){const t=[];return e.forEach((r=>{const i=this.Zr(r);i!==null&&t.push(i)})),t}removeMutationBatch(e,t){Be(this.ti(t.batchId,"removed")===0,55003),this.mutationQueue.shift();let r=this.Yr;return x.forEach(t.mutations,(i=>{const s=new Vt(i.key,t.batchId);return r=r.delete(s),this.referenceDelegate.markPotentiallyOrphaned(e,i.key)})).next((()=>{this.Yr=r}))}rr(e){}containsKey(e,t){const r=new Vt(t,0),i=this.Yr.firstAfterOrEqual(r);return x.resolve(t.isEqual(i&&i.key))}performConsistencyCheck(e){return this.mutationQueue.length,x.resolve()}ti(e,t){return this.Xr(e)}Xr(e){return this.mutationQueue.length===0?0:e-this.mutationQueue[0].batchId}Zr(e){const t=this.Xr(e);return t<0||t>=this.mutationQueue.length?null:this.mutationQueue[t]}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class bw{constructor(e){this.ni=e,this.docs=(function(){return new ct(re.comparator)})(),this.size=0}setIndexManager(e){this.indexManager=e}addEntry(e,t){const r=t.key,i=this.docs.get(r),s=i?i.size:0,a=this.ni(t);return this.docs=this.docs.insert(r,{document:t.mutableCopy(),size:a}),this.size+=a-s,this.indexManager.addToCollectionParentIndex(e,r.path.popLast())}removeEntry(e){const t=this.docs.get(e);t&&(this.docs=this.docs.remove(e),this.size-=t.size)}getEntry(e,t){const r=this.docs.get(t);return x.resolve(r?r.document.mutableCopy():tn.newInvalidDocument(t))}getEntries(e,t){let r=Tr();return t.forEach((i=>{const s=this.docs.get(i);r=r.insert(i,s?s.document.mutableCopy():tn.newInvalidDocument(i))})),x.resolve(r)}getDocumentsMatchingQuery(e,t,r,i){let s=Tr();const a=t.path,c=new re(a.child("__id-9223372036854775808__")),u=this.docs.getIteratorFrom(c);for(;u.hasNext();){const{key:d,value:{document:f}}=u.getNext();if(!a.isPrefixOf(d.path))break;d.path.length>a.length+1||eT(ZE(f),r)<=0||(i.has(f.key)||_c(t,f))&&(s=s.insert(f.key,f.mutableCopy()))}return x.resolve(s)}getAllFromCollectionGroup(e,t,r,i){ae(9500)}ri(e,t){return x.forEach(this.docs,(r=>t(r)))}newChangeBuffer(e){return new Sw(this)}getSize(e){return x.resolve(this.size)}}class Sw extends _w{constructor(e){super(),this.Or=e}applyChanges(e){const t=[];return this.changes.forEach(((r,i)=>{i.isValidDocument()?t.push(this.Or.addEntry(e,i)):this.Or.removeEntry(r)})),x.waitFor(t)}getFromCache(e,t){return this.Or.getEntry(e,t)}getAllFromCache(e,t){return this.Or.getEntries(e,t)}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Rw{constructor(e){this.persistence=e,this.ii=new bi((t=>_u(t)),vu),this.lastRemoteSnapshotVersion=de.min(),this.highestTargetId=0,this.si=0,this.oi=new Su,this.targetCount=0,this._i=os.ar()}forEachTarget(e,t){return this.ii.forEach(((r,i)=>t(i))),x.resolve()}getLastRemoteSnapshotVersion(e){return x.resolve(this.lastRemoteSnapshotVersion)}getHighestSequenceNumber(e){return x.resolve(this.si)}allocateTargetId(e){return this.highestTargetId=this._i.next(),x.resolve(this.highestTargetId)}setTargetsMetadata(e,t,r){return r&&(this.lastRemoteSnapshotVersion=r),t>this.si&&(this.si=t),x.resolve()}hr(e){this.ii.set(e.target,e);const t=e.targetId;t>this.highestTargetId&&(this._i=new os(t),this.highestTargetId=t),e.sequenceNumber>this.si&&(this.si=e.sequenceNumber)}addTargetData(e,t){return this.hr(t),this.targetCount+=1,x.resolve()}updateTargetData(e,t){return this.hr(t),x.resolve()}removeTargetData(e,t){return this.ii.delete(t.target),this.oi.zr(t.targetId),this.targetCount-=1,x.resolve()}removeTargets(e,t,r){let i=0;const s=[];return this.ii.forEach(((a,c)=>{c.sequenceNumber<=t&&r.get(c.targetId)===null&&(this.ii.delete(a),s.push(this.removeMatchingKeysForTargetId(e,c.targetId)),i++)})),x.waitFor(s).next((()=>i))}getTargetCount(e){return x.resolve(this.targetCount)}getTargetData(e,t){const r=this.ii.get(t)||null;return x.resolve(r)}addMatchingKeys(e,t,r){return this.oi.Kr(t,r),x.resolve()}removeMatchingKeys(e,t,r){this.oi.Gr(t,r);const i=this.persistence.referenceDelegate,s=[];return i&&t.forEach((a=>{s.push(i.markPotentiallyOrphaned(e,a))})),x.waitFor(s)}removeMatchingKeysForTargetId(e,t){return this.oi.zr(t),x.resolve()}getMatchingKeysForTargetId(e,t){const r=this.oi.Jr(t);return x.resolve(r)}containsKey(e,t){return x.resolve(this.oi.containsKey(t))}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class sg{constructor(e,t){this.ai={},this.overlays={},this.ui=new pc(0),this.ci=!1,this.ci=!0,this.li=new Iw,this.referenceDelegate=e(this),this.hi=new Rw(this),this.indexManager=new hw,this.remoteDocumentCache=(function(i){return new bw(i)})((r=>this.referenceDelegate.Pi(r))),this.serializer=new lw(t),this.Ti=new Tw(this.serializer)}start(){return Promise.resolve()}shutdown(){return this.ci=!1,Promise.resolve()}get started(){return this.ci}setDatabaseDeletedListener(){}setNetworkEnabled(){}getIndexManager(e){return this.indexManager}getDocumentOverlayCache(e){let t=this.overlays[e.toKey()];return t||(t=new ww,this.overlays[e.toKey()]=t),t}getMutationQueue(e,t){let r=this.ai[e.toKey()];return r||(r=new Aw(t,this.referenceDelegate),this.ai[e.toKey()]=r),r}getGlobalsCache(){return this.li}getTargetCache(){return this.hi}getRemoteDocumentCache(){return this.remoteDocumentCache}getBundleCache(){return this.Ti}runTransaction(e,t,r){$("MemoryPersistence","Starting transaction:",e);const i=new Pw(this.ui.next());return this.referenceDelegate.Ii(),r(i).next((s=>this.referenceDelegate.di(i).next((()=>s)))).toPromise().then((s=>(i.raiseOnCommittedEvent(),s)))}Ei(e,t){return x.or(Object.values(this.ai).map((r=>()=>r.containsKey(e,t))))}}class Pw extends nT{constructor(e){super(),this.currentSequenceNumber=e}}class Ru{constructor(e){this.persistence=e,this.Ai=new Su,this.Ri=null}static Vi(e){return new Ru(e)}get mi(){if(this.Ri)return this.Ri;throw ae(60996)}addReference(e,t,r){return this.Ai.addReference(r,t),this.mi.delete(r.toString()),x.resolve()}removeReference(e,t,r){return this.Ai.removeReference(r,t),this.mi.add(r.toString()),x.resolve()}markPotentiallyOrphaned(e,t){return this.mi.add(t.toString()),x.resolve()}removeTarget(e,t){this.Ai.zr(t.targetId).forEach((i=>this.mi.add(i.toString())));const r=this.persistence.getTargetCache();return r.getMatchingKeysForTargetId(e,t.targetId).next((i=>{i.forEach((s=>this.mi.add(s.toString())))})).next((()=>r.removeTargetData(e,t)))}Ii(){this.Ri=new Set}di(e){const t=this.persistence.getRemoteDocumentCache().newChangeBuffer();return x.forEach(this.mi,(r=>{const i=re.fromPath(r);return this.fi(e,i).next((s=>{s||t.removeEntry(i,de.min())}))})).next((()=>(this.Ri=null,t.apply(e))))}updateLimboDocument(e,t){return this.fi(e,t).next((r=>{r?this.mi.delete(t.toString()):this.mi.add(t.toString())}))}Pi(e){return 0}fi(e,t){return x.or([()=>x.resolve(this.Ai.containsKey(t)),()=>this.persistence.getTargetCache().containsKey(e,t),()=>this.persistence.Ei(e,t)])}}class Ya{constructor(e,t){this.persistence=e,this.gi=new bi((r=>sT(r.path)),((r,i)=>r.isEqual(i))),this.garbageCollector=yw(this,t)}static Vi(e,t){return new Ya(e,t)}Ii(){}di(e){return x.resolve()}forEachTarget(e,t){return this.persistence.getTargetCache().forEachTarget(e,t)}mr(e){const t=this.yr(e);return this.persistence.getTargetCache().getTargetCount(e).next((r=>t.next((i=>r+i))))}yr(e){let t=0;return this.gr(e,(r=>{t++})).next((()=>t))}gr(e,t){return x.forEach(this.gi,((r,i)=>this.Sr(e,r,i).next((s=>s?x.resolve():t(i)))))}removeTargets(e,t,r){return this.persistence.getTargetCache().removeTargets(e,t,r)}removeOrphanedDocuments(e,t){let r=0;const i=this.persistence.getRemoteDocumentCache(),s=i.newChangeBuffer();return i.ri(e,(a=>this.Sr(e,a,t).next((c=>{c||(r++,s.removeEntry(a,de.min()))})))).next((()=>s.apply(e))).next((()=>r))}markPotentiallyOrphaned(e,t){return this.gi.set(t,e.currentSequenceNumber),x.resolve()}removeTarget(e,t){const r=t.withSequenceNumber(e.currentSequenceNumber);return this.persistence.getTargetCache().updateTargetData(e,r)}addReference(e,t,r){return this.gi.set(r,e.currentSequenceNumber),x.resolve()}removeReference(e,t,r){return this.gi.set(r,e.currentSequenceNumber),x.resolve()}updateLimboDocument(e,t){return this.gi.set(t,e.currentSequenceNumber),x.resolve()}Pi(e){let t=e.key.toString().length;return e.isFoundDocument()&&(t+=Ea(e.data.value)),t}Sr(e,t,r){return x.or([()=>this.persistence.Ei(e,t),()=>this.persistence.getTargetCache().containsKey(e,t),()=>{const i=this.gi.get(t);return x.resolve(i!==void 0&&i>r)}])}getCacheSize(e){return this.persistence.getRemoteDocumentCache().getSize(e)}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Pu{constructor(e,t,r,i){this.targetId=e,this.fromCache=t,this.Is=r,this.ds=i}static Es(e,t){let r=Pe(),i=Pe();for(const s of t.docChanges)switch(s.type){case 0:r=r.add(s.doc.key);break;case 1:i=i.add(s.doc.key)}return new Pu(e,t.fromCache,r,i)}}/**
 * @license
 * Copyright 2023 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Cw{constructor(){this._documentReadCount=0}get documentReadCount(){return this._documentReadCount}incrementDocumentReadCount(e){this._documentReadCount+=e}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class kw{constructor(){this.As=!1,this.Rs=!1,this.Vs=100,this.fs=(function(){return T_()?8:rT(rn())>0?6:4})()}initialize(e,t){this.gs=e,this.indexManager=t,this.As=!0}getDocumentsMatchingQuery(e,t,r,i){const s={result:null};return this.ps(e,t).next((a=>{s.result=a})).next((()=>{if(!s.result)return this.ys(e,t,i,r).next((a=>{s.result=a}))})).next((()=>{if(s.result)return;const a=new Cw;return this.ws(e,t,a).next((c=>{if(s.result=c,this.Rs)return this.Ss(e,t,a,c.size)}))})).next((()=>s.result))}Ss(e,t,r,i){return r.documentReadCount<this.Vs?(Oi()<=Re.DEBUG&&$("QueryEngine","SDK will not create cache indexes for query:",Li(t),"since it only creates cache indexes for collection contains","more than or equal to",this.Vs,"documents"),x.resolve()):(Oi()<=Re.DEBUG&&$("QueryEngine","Query:",Li(t),"scans",r.documentReadCount,"local documents and returns",i,"documents as results."),r.documentReadCount>this.fs*i?(Oi()<=Re.DEBUG&&$("QueryEngine","The SDK decides to create cache indexes for query:",Li(t),"as using cache indexes may help improve performance."),this.indexManager.createTargetIndexes(e,Zn(t))):x.resolve())}ps(e,t){if(Qd(t))return x.resolve(null);let r=Zn(t);return this.indexManager.getIndexType(e,r).next((i=>i===0?null:(t.limit!==null&&i===1&&(t=xl(t,null,"F"),r=Zn(t)),this.indexManager.getDocumentsMatchingTarget(e,r).next((s=>{const a=Pe(...s);return this.gs.getDocuments(e,a).next((c=>this.indexManager.getMinOffset(e,r).next((u=>{const d=this.bs(t,c);return this.Ds(t,d,a,u.readTime)?this.ps(e,xl(t,null,"F")):this.vs(e,d,t,u)}))))})))))}ys(e,t,r,i){return Qd(t)||i.isEqual(de.min())?x.resolve(null):this.gs.getDocuments(e,r).next((s=>{const a=this.bs(t,s);return this.Ds(t,a,r,i)?x.resolve(null):(Oi()<=Re.DEBUG&&$("QueryEngine","Re-using previous result from %s to execute query: %s",i.toString(),Li(t)),this.vs(e,a,t,JE(i,oo)).next((c=>c)))}))}bs(e,t){let r=new Dt(Lm(e));return t.forEach(((i,s)=>{_c(e,s)&&(r=r.add(s))})),r}Ds(e,t,r,i){if(e.limit===null)return!1;if(r.size!==t.size)return!0;const s=e.limitType==="F"?t.last():t.first();return!!s&&(s.hasPendingWrites||s.version.compareTo(i)>0)}ws(e,t,r){return Oi()<=Re.DEBUG&&$("QueryEngine","Using full collection scan to execute query:",Li(t)),this.gs.getDocumentsMatchingQuery(e,t,Hr.min(),r)}vs(e,t,r,i){return this.gs.getDocumentsMatchingQuery(e,r,i).next((s=>(t.forEach((a=>{s=s.insert(a.key,a)})),s)))}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Cu="LocalStore",Dw=3e8;class xw{constructor(e,t,r,i){this.persistence=e,this.Cs=t,this.serializer=i,this.Fs=new ct(Ie),this.Ms=new bi((s=>_u(s)),vu),this.xs=new Map,this.Os=e.getRemoteDocumentCache(),this.hi=e.getTargetCache(),this.Ti=e.getBundleCache(),this.Ns(r)}Ns(e){this.documentOverlayCache=this.persistence.getDocumentOverlayCache(e),this.indexManager=this.persistence.getIndexManager(e),this.mutationQueue=this.persistence.getMutationQueue(e,this.indexManager),this.localDocuments=new Ew(this.Os,this.mutationQueue,this.documentOverlayCache,this.indexManager),this.Os.setIndexManager(this.indexManager),this.Cs.initialize(this.localDocuments,this.indexManager)}collectGarbage(e){return this.persistence.runTransaction("Collect garbage","readwrite-primary",(t=>e.collect(t,this.Fs)))}}function Nw(n,e,t,r){return new xw(n,e,t,r)}async function og(n,e){const t=pe(n);return await t.persistence.runTransaction("Handle user change","readonly",(r=>{let i;return t.mutationQueue.getAllMutationBatches(r).next((s=>(i=s,t.Ns(e),t.mutationQueue.getAllMutationBatches(r)))).next((s=>{const a=[],c=[];let u=Pe();for(const d of i){a.push(d.batchId);for(const f of d.mutations)u=u.add(f.key)}for(const d of s){c.push(d.batchId);for(const f of d.mutations)u=u.add(f.key)}return t.localDocuments.getDocuments(r,u).next((d=>({Bs:d,removedBatchIds:a,addedBatchIds:c})))}))}))}function Mw(n,e){const t=pe(n);return t.persistence.runTransaction("Acknowledge batch","readwrite-primary",(r=>{const i=e.batch.keys(),s=t.Os.newChangeBuffer({trackRemovals:!0});return(function(c,u,d,f){const g=d.batch,m=g.keys();let E=x.resolve();return m.forEach((R=>{E=E.next((()=>f.getEntry(u,R))).next((N=>{const k=d.docVersions.get(R);Be(k!==null,48541),N.version.compareTo(k)<0&&(g.applyToRemoteDocument(N,d),N.isValidDocument()&&(N.setReadTime(d.commitVersion),f.addEntry(N)))}))})),E.next((()=>c.mutationQueue.removeMutationBatch(u,g)))})(t,r,e,s).next((()=>s.apply(r))).next((()=>t.mutationQueue.performConsistencyCheck(r))).next((()=>t.documentOverlayCache.removeOverlaysForBatchId(r,i,e.batch.batchId))).next((()=>t.localDocuments.recalculateAndSaveOverlaysForDocumentKeys(r,(function(c){let u=Pe();for(let d=0;d<c.mutationResults.length;++d)c.mutationResults[d].transformResults.length>0&&(u=u.add(c.batch.mutations[d].key));return u})(e)))).next((()=>t.localDocuments.getDocuments(r,i)))}))}function ag(n){const e=pe(n);return e.persistence.runTransaction("Get last remote snapshot version","readonly",(t=>e.hi.getLastRemoteSnapshotVersion(t)))}function Vw(n,e){const t=pe(n),r=e.snapshotVersion;let i=t.Fs;return t.persistence.runTransaction("Apply remote event","readwrite-primary",(s=>{const a=t.Os.newChangeBuffer({trackRemovals:!0});i=t.Fs;const c=[];e.targetChanges.forEach(((f,g)=>{const m=i.get(g);if(!m)return;c.push(t.hi.removeMatchingKeys(s,f.removedDocuments,g).next((()=>t.hi.addMatchingKeys(s,f.addedDocuments,g))));let E=m.withSequenceNumber(s.currentSequenceNumber);e.targetMismatches.get(g)!==null?E=E.withResumeToken(Ht.EMPTY_BYTE_STRING,de.min()).withLastLimboFreeSnapshotVersion(de.min()):f.resumeToken.approximateByteSize()>0&&(E=E.withResumeToken(f.resumeToken,r)),i=i.insert(g,E),(function(N,k,K){return N.resumeToken.approximateByteSize()===0||k.snapshotVersion.toMicroseconds()-N.snapshotVersion.toMicroseconds()>=Dw?!0:K.addedDocuments.size+K.modifiedDocuments.size+K.removedDocuments.size>0})(m,E,f)&&c.push(t.hi.updateTargetData(s,E))}));let u=Tr(),d=Pe();if(e.documentUpdates.forEach((f=>{e.resolvedLimboDocuments.has(f)&&c.push(t.persistence.referenceDelegate.updateLimboDocument(s,f))})),c.push(Ow(s,a,e.documentUpdates).next((f=>{u=f.Ls,d=f.ks}))),!r.isEqual(de.min())){const f=t.hi.getLastRemoteSnapshotVersion(s).next((g=>t.hi.setTargetsMetadata(s,s.currentSequenceNumber,r)));c.push(f)}return x.waitFor(c).next((()=>a.apply(s))).next((()=>t.localDocuments.getLocalViewOfDocuments(s,u,d))).next((()=>u))})).then((s=>(t.Fs=i,s)))}function Ow(n,e,t){let r=Pe(),i=Pe();return t.forEach((s=>r=r.add(s))),e.getEntries(n,r).next((s=>{let a=Tr();return t.forEach(((c,u)=>{const d=s.get(c);u.isFoundDocument()!==d.isFoundDocument()&&(i=i.add(c)),u.isNoDocument()&&u.version.isEqual(de.min())?(e.removeEntry(c,u.readTime),a=a.insert(c,u)):!d.isValidDocument()||u.version.compareTo(d.version)>0||u.version.compareTo(d.version)===0&&d.hasPendingWrites?(e.addEntry(u),a=a.insert(c,u)):$(Cu,"Ignoring outdated watch update for ",c,". Current version:",d.version," Watch version:",u.version)})),{Ls:a,ks:i}}))}function Lw(n,e){const t=pe(n);return t.persistence.runTransaction("Get next mutation batch","readonly",(r=>(e===void 0&&(e=mu),t.mutationQueue.getNextMutationBatchAfterBatchId(r,e))))}function Fw(n,e){const t=pe(n);return t.persistence.runTransaction("Allocate target","readwrite",(r=>{let i;return t.hi.getTargetData(r,e).next((s=>s?(i=s,x.resolve(i)):t.hi.allocateTargetId(r).next((a=>(i=new Nr(e,a,"TargetPurposeListen",r.currentSequenceNumber),t.hi.addTargetData(r,i).next((()=>i)))))))})).then((r=>{const i=t.Fs.get(r.targetId);return(i===null||r.snapshotVersion.compareTo(i.snapshotVersion)>0)&&(t.Fs=t.Fs.insert(r.targetId,r),t.Ms.set(e,r.targetId)),r}))}async function Ll(n,e,t){const r=pe(n),i=r.Fs.get(e),s=t?"readwrite":"readwrite-primary";try{t||await r.persistence.runTransaction("Release target",s,(a=>r.persistence.referenceDelegate.removeTarget(a,i)))}catch(a){if(!ps(a))throw a;$(Cu,`Failed to update sequence numbers for target ${e}: ${a}`)}r.Fs=r.Fs.remove(e),r.Ms.delete(i.target)}function lf(n,e,t){const r=pe(n);let i=de.min(),s=Pe();return r.persistence.runTransaction("Execute query","readwrite",(a=>(function(u,d,f){const g=pe(u),m=g.Ms.get(f);return m!==void 0?x.resolve(g.Fs.get(m)):g.hi.getTargetData(d,f)})(r,a,Zn(e)).next((c=>{if(c)return i=c.lastLimboFreeSnapshotVersion,r.hi.getMatchingKeysForTargetId(a,c.targetId).next((u=>{s=u}))})).next((()=>r.Cs.getDocumentsMatchingQuery(a,e,t?i:de.min(),t?s:Pe()))).next((c=>(Uw(r,AT(e),c),{documents:c,qs:s})))))}function Uw(n,e,t){let r=n.xs.get(e)||de.min();t.forEach(((i,s)=>{s.readTime.compareTo(r)>0&&(r=s.readTime)})),n.xs.set(e,r)}class uf{constructor(){this.activeTargetIds=kT()}Gs(e){this.activeTargetIds=this.activeTargetIds.add(e)}zs(e){this.activeTargetIds=this.activeTargetIds.delete(e)}Ws(){const e={activeTargetIds:this.activeTargetIds.toArray(),updateTimeMs:Date.now()};return JSON.stringify(e)}}class Bw{constructor(){this.Fo=new uf,this.Mo={},this.onlineStateHandler=null,this.sequenceNumberHandler=null}addPendingMutation(e){}updateMutationState(e,t,r){}addLocalQueryTarget(e,t=!0){return t&&this.Fo.Gs(e),this.Mo[e]||"not-current"}updateQueryState(e,t,r){this.Mo[e]=t}removeLocalQueryTarget(e){this.Fo.zs(e)}isLocalQueryTarget(e){return this.Fo.activeTargetIds.has(e)}clearQueryState(e){delete this.Mo[e]}getAllActiveQueryTargets(){return this.Fo.activeTargetIds}isActiveQueryTarget(e){return this.Fo.activeTargetIds.has(e)}start(){return this.Fo=new uf,Promise.resolve()}handleUserChange(e,t,r){}setOnlineState(e){}shutdown(){}writeSequenceNumber(e){}notifyBundleLoaded(e){}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class qw{xo(e){}shutdown(){}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const hf="ConnectivityMonitor";class df{constructor(){this.Oo=()=>this.No(),this.Bo=()=>this.Lo(),this.ko=[],this.qo()}xo(e){this.ko.push(e)}shutdown(){window.removeEventListener("online",this.Oo),window.removeEventListener("offline",this.Bo)}qo(){window.addEventListener("online",this.Oo),window.addEventListener("offline",this.Bo)}No(){$(hf,"Network connectivity changed: AVAILABLE");for(const e of this.ko)e(0)}Lo(){$(hf,"Network connectivity changed: UNAVAILABLE");for(const e of this.ko)e(1)}static C(){return typeof window<"u"&&window.addEventListener!==void 0&&window.removeEventListener!==void 0}}/**
 * @license
 * Copyright 2023 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */let oa=null;function Fl(){return oa===null?oa=(function(){return 268435456+Math.round(2147483648*Math.random())})():oa++,"0x"+oa.toString(16)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const nl="RestConnection",$w={BatchGetDocuments:"batchGet",Commit:"commit",RunQuery:"runQuery",RunAggregationQuery:"runAggregationQuery"};class zw{get Qo(){return!1}constructor(e){this.databaseInfo=e,this.databaseId=e.databaseId;const t=e.ssl?"https":"http",r=encodeURIComponent(this.databaseId.projectId),i=encodeURIComponent(this.databaseId.database);this.$o=t+"://"+e.host,this.Uo=`projects/${r}/databases/${i}`,this.Ko=this.databaseId.database===ja?`project_id=${r}`:`project_id=${r}&database_id=${i}`}Wo(e,t,r,i,s){const a=Fl(),c=this.Go(e,t.toUriEncodedString());$(nl,`Sending RPC '${e}' ${a}:`,c,r);const u={"google-cloud-resource-prefix":this.Uo,"x-goog-request-params":this.Ko};this.zo(u,i,s);const{host:d}=new URL(c),f=ls(d);return this.jo(e,c,u,r,f).then((g=>($(nl,`Received RPC '${e}' ${a}: `,g),g)),(g=>{throw jr(nl,`RPC '${e}' ${a} failed with error: `,g,"url: ",c,"request:",r),g}))}Jo(e,t,r,i,s,a){return this.Wo(e,t,r,i,s)}zo(e,t,r){e["X-Goog-Api-Client"]=(function(){return"gl-js/ fire/"+ds})(),e["Content-Type"]="text/plain",this.databaseInfo.appId&&(e["X-Firebase-GMPID"]=this.databaseInfo.appId),t&&t.headers.forEach(((i,s)=>e[s]=i)),r&&r.headers.forEach(((i,s)=>e[s]=i))}Go(e,t){const r=$w[e];return`${this.$o}/v1/${t}:${r}`}terminate(){}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class jw{constructor(e){this.Ho=e.Ho,this.Yo=e.Yo}Zo(e){this.Xo=e}e_(e){this.t_=e}n_(e){this.r_=e}onMessage(e){this.i_=e}close(){this.Yo()}send(e){this.Ho(e)}s_(){this.Xo()}o_(){this.t_()}__(e){this.r_(e)}a_(e){this.i_(e)}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Xt="WebChannelConnection";class Hw extends zw{constructor(e){super(e),this.u_=[],this.forceLongPolling=e.forceLongPolling,this.autoDetectLongPolling=e.autoDetectLongPolling,this.useFetchStreams=e.useFetchStreams,this.longPollingOptions=e.longPollingOptions}jo(e,t,r,i,s){const a=Fl();return new Promise(((c,u)=>{const d=new lm;d.setWithCredentials(!0),d.listenOnce(um.COMPLETE,(()=>{try{switch(d.getLastErrorCode()){case va.NO_ERROR:const g=d.getResponseJson();$(Xt,`XHR for RPC '${e}' ${a} received:`,JSON.stringify(g)),c(g);break;case va.TIMEOUT:$(Xt,`RPC '${e}' ${a} timed out`),u(new j(D.DEADLINE_EXCEEDED,"Request time out"));break;case va.HTTP_ERROR:const m=d.getStatus();if($(Xt,`RPC '${e}' ${a} failed with status:`,m,"response text:",d.getResponseText()),m>0){let E=d.getResponseJson();Array.isArray(E)&&(E=E[0]);const R=E==null?void 0:E.error;if(R&&R.status&&R.message){const N=(function(K){const F=K.toLowerCase().replace(/_/g,"-");return Object.values(D).indexOf(F)>=0?F:D.UNKNOWN})(R.status);u(new j(N,R.message))}else u(new j(D.UNKNOWN,"Server responded with status "+d.getStatus()))}else u(new j(D.UNAVAILABLE,"Connection failed."));break;default:ae(9055,{c_:e,streamId:a,l_:d.getLastErrorCode(),h_:d.getLastError()})}}finally{$(Xt,`RPC '${e}' ${a} completed.`)}}));const f=JSON.stringify(i);$(Xt,`RPC '${e}' ${a} sending request:`,i),d.send(t,"POST",f,r,15)}))}P_(e,t,r){const i=Fl(),s=[this.$o,"/","google.firestore.v1.Firestore","/",e,"/channel"],a=fm(),c=dm(),u={httpSessionIdParam:"gsessionid",initMessageHeaders:{},messageUrlParams:{database:`projects/${this.databaseId.projectId}/databases/${this.databaseId.database}`},sendRawJson:!0,supportsCrossDomainXhr:!0,internalChannelParams:{forwardChannelRequestTimeoutMs:6e5},forceLongPolling:this.forceLongPolling,detectBufferingProxy:this.autoDetectLongPolling},d=this.longPollingOptions.timeoutSeconds;d!==void 0&&(u.longPollingTimeout=Math.round(1e3*d)),this.useFetchStreams&&(u.useFetchStreams=!0),this.zo(u.initMessageHeaders,t,r),u.encodeInitMessageHeaders=!0;const f=s.join("");$(Xt,`Creating RPC '${e}' stream ${i}: ${f}`,u);const g=a.createWebChannel(f,u);this.T_(g);let m=!1,E=!1;const R=new jw({Ho:k=>{E?$(Xt,`Not sending because RPC '${e}' stream ${i} is closed:`,k):(m||($(Xt,`Opening RPC '${e}' stream ${i} transport.`),g.open(),m=!0),$(Xt,`RPC '${e}' stream ${i} sending:`,k),g.send(k))},Yo:()=>g.close()}),N=(k,K,F)=>{k.listen(K,(X=>{try{F(X)}catch(O){setTimeout((()=>{throw O}),0)}}))};return N(g,Ms.EventType.OPEN,(()=>{E||($(Xt,`RPC '${e}' stream ${i} transport opened.`),R.s_())})),N(g,Ms.EventType.CLOSE,(()=>{E||(E=!0,$(Xt,`RPC '${e}' stream ${i} transport closed`),R.__(),this.I_(g))})),N(g,Ms.EventType.ERROR,(k=>{E||(E=!0,jr(Xt,`RPC '${e}' stream ${i} transport errored. Name:`,k.name,"Message:",k.message),R.__(new j(D.UNAVAILABLE,"The operation could not be completed")))})),N(g,Ms.EventType.MESSAGE,(k=>{var K;if(!E){const F=k.data[0];Be(!!F,16349);const X=F,O=(X==null?void 0:X.error)||((K=X[0])===null||K===void 0?void 0:K.error);if(O){$(Xt,`RPC '${e}' stream ${i} received error:`,O);const Me=O.status;let se=(function(v){const _=wt[v];if(_!==void 0)return Km(_)})(Me),w=O.message;se===void 0&&(se=D.INTERNAL,w="Unknown error status: "+Me+" with message "+O.message),E=!0,R.__(new j(se,w)),g.close()}else $(Xt,`RPC '${e}' stream ${i} received:`,F),R.a_(F)}})),N(c,hm.STAT_EVENT,(k=>{k.stat===bl.PROXY?$(Xt,`RPC '${e}' stream ${i} detected buffering proxy`):k.stat===bl.NOPROXY&&$(Xt,`RPC '${e}' stream ${i} detected no buffering proxy`)})),setTimeout((()=>{R.o_()}),0),R}terminate(){this.u_.forEach((e=>e.close())),this.u_=[]}T_(e){this.u_.push(e)}I_(e){this.u_=this.u_.filter((t=>t===e))}}function rl(){return typeof document<"u"?document:null}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function wc(n){return new QT(n,!0)}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class cg{constructor(e,t,r=1e3,i=1.5,s=6e4){this.Fi=e,this.timerId=t,this.d_=r,this.E_=i,this.A_=s,this.R_=0,this.V_=null,this.m_=Date.now(),this.reset()}reset(){this.R_=0}f_(){this.R_=this.A_}g_(e){this.cancel();const t=Math.floor(this.R_+this.p_()),r=Math.max(0,Date.now()-this.m_),i=Math.max(0,t-r);i>0&&$("ExponentialBackoff",`Backing off for ${i} ms (base delay: ${this.R_} ms, delay with jitter: ${t} ms, last attempt: ${r} ms ago)`),this.V_=this.Fi.enqueueAfterDelay(this.timerId,i,(()=>(this.m_=Date.now(),e()))),this.R_*=this.E_,this.R_<this.d_&&(this.R_=this.d_),this.R_>this.A_&&(this.R_=this.A_)}y_(){this.V_!==null&&(this.V_.skipDelay(),this.V_=null)}cancel(){this.V_!==null&&(this.V_.cancel(),this.V_=null)}p_(){return(Math.random()-.5)*this.R_}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const ff="PersistentStream";class lg{constructor(e,t,r,i,s,a,c,u){this.Fi=e,this.w_=r,this.S_=i,this.connection=s,this.authCredentialsProvider=a,this.appCheckCredentialsProvider=c,this.listener=u,this.state=0,this.b_=0,this.D_=null,this.v_=null,this.stream=null,this.C_=0,this.F_=new cg(e,t)}M_(){return this.state===1||this.state===5||this.x_()}x_(){return this.state===2||this.state===3}start(){this.C_=0,this.state!==4?this.auth():this.O_()}async stop(){this.M_()&&await this.close(0)}N_(){this.state=0,this.F_.reset()}B_(){this.x_()&&this.D_===null&&(this.D_=this.Fi.enqueueAfterDelay(this.w_,6e4,(()=>this.L_())))}k_(e){this.q_(),this.stream.send(e)}async L_(){if(this.x_())return this.close(0)}q_(){this.D_&&(this.D_.cancel(),this.D_=null)}Q_(){this.v_&&(this.v_.cancel(),this.v_=null)}async close(e,t){this.q_(),this.Q_(),this.F_.cancel(),this.b_++,e!==4?this.F_.reset():t&&t.code===D.RESOURCE_EXHAUSTED?(Er(t.toString()),Er("Using maximum backoff delay to prevent overloading the backend."),this.F_.f_()):t&&t.code===D.UNAUTHENTICATED&&this.state!==3&&(this.authCredentialsProvider.invalidateToken(),this.appCheckCredentialsProvider.invalidateToken()),this.stream!==null&&(this.U_(),this.stream.close(),this.stream=null),this.state=e,await this.listener.n_(t)}U_(){}auth(){this.state=1;const e=this.K_(this.b_),t=this.b_;Promise.all([this.authCredentialsProvider.getToken(),this.appCheckCredentialsProvider.getToken()]).then((([r,i])=>{this.b_===t&&this.W_(r,i)}),(r=>{e((()=>{const i=new j(D.UNKNOWN,"Fetching auth token failed: "+r.message);return this.G_(i)}))}))}W_(e,t){const r=this.K_(this.b_);this.stream=this.z_(e,t),this.stream.Zo((()=>{r((()=>this.listener.Zo()))})),this.stream.e_((()=>{r((()=>(this.state=2,this.v_=this.Fi.enqueueAfterDelay(this.S_,1e4,(()=>(this.x_()&&(this.state=3),Promise.resolve()))),this.listener.e_())))})),this.stream.n_((i=>{r((()=>this.G_(i)))})),this.stream.onMessage((i=>{r((()=>++this.C_==1?this.j_(i):this.onNext(i)))}))}O_(){this.state=5,this.F_.g_((async()=>{this.state=0,this.start()}))}G_(e){return $(ff,`close with error: ${e}`),this.stream=null,this.close(4,e)}K_(e){return t=>{this.Fi.enqueueAndForget((()=>this.b_===e?t():($(ff,"stream callback skipped by getCloseGuardedDispatcher."),Promise.resolve())))}}}class Ww extends lg{constructor(e,t,r,i,s,a){super(e,"listen_stream_connection_backoff","listen_stream_idle","health_check_timeout",t,r,i,a),this.serializer=s}z_(e,t){return this.connection.P_("Listen",e,t)}j_(e){return this.onNext(e)}onNext(e){this.F_.reset();const t=JT(this.serializer,e),r=(function(s){if(!("targetChange"in s))return de.min();const a=s.targetChange;return a.targetIds&&a.targetIds.length?de.min():a.readTime?er(a.readTime):de.min()})(e);return this.listener.J_(t,r)}H_(e){const t={};t.database=Ol(this.serializer),t.addTarget=(function(s,a){let c;const u=a.target;if(c=kl(u)?{documents:tw(s,u)}:{query:nw(s,u).Vt},c.targetId=a.targetId,a.resumeToken.approximateByteSize()>0){c.resumeToken=Xm(s,a.resumeToken);const d=Nl(s,a.expectedCount);d!==null&&(c.expectedCount=d)}else if(a.snapshotVersion.compareTo(de.min())>0){c.readTime=Qa(s,a.snapshotVersion.toTimestamp());const d=Nl(s,a.expectedCount);d!==null&&(c.expectedCount=d)}return c})(this.serializer,e);const r=iw(this.serializer,e);r&&(t.labels=r),this.k_(t)}Y_(e){const t={};t.database=Ol(this.serializer),t.removeTarget=e,this.k_(t)}}class Gw extends lg{constructor(e,t,r,i,s,a){super(e,"write_stream_connection_backoff","write_stream_idle","health_check_timeout",t,r,i,a),this.serializer=s}get Z_(){return this.C_>0}start(){this.lastStreamToken=void 0,super.start()}U_(){this.Z_&&this.X_([])}z_(e,t){return this.connection.P_("Write",e,t)}j_(e){return Be(!!e.streamToken,31322),this.lastStreamToken=e.streamToken,Be(!e.writeResults||e.writeResults.length===0,55816),this.listener.ea()}onNext(e){Be(!!e.streamToken,12678),this.lastStreamToken=e.streamToken,this.F_.reset();const t=ew(e.writeResults,e.commitTime),r=er(e.commitTime);return this.listener.ta(r,t)}na(){const e={};e.database=Ol(this.serializer),this.k_(e)}X_(e){const t={streamToken:this.lastStreamToken,writes:e.map((r=>ZT(this.serializer,r)))};this.k_(t)}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Kw{}class Qw extends Kw{constructor(e,t,r,i){super(),this.authCredentials=e,this.appCheckCredentials=t,this.connection=r,this.serializer=i,this.ra=!1}ia(){if(this.ra)throw new j(D.FAILED_PRECONDITION,"The client has already been terminated.")}Wo(e,t,r,i){return this.ia(),Promise.all([this.authCredentials.getToken(),this.appCheckCredentials.getToken()]).then((([s,a])=>this.connection.Wo(e,Ml(t,r),i,s,a))).catch((s=>{throw s.name==="FirebaseError"?(s.code===D.UNAUTHENTICATED&&(this.authCredentials.invalidateToken(),this.appCheckCredentials.invalidateToken()),s):new j(D.UNKNOWN,s.toString())}))}Jo(e,t,r,i,s){return this.ia(),Promise.all([this.authCredentials.getToken(),this.appCheckCredentials.getToken()]).then((([a,c])=>this.connection.Jo(e,Ml(t,r),i,a,c,s))).catch((a=>{throw a.name==="FirebaseError"?(a.code===D.UNAUTHENTICATED&&(this.authCredentials.invalidateToken(),this.appCheckCredentials.invalidateToken()),a):new j(D.UNKNOWN,a.toString())}))}terminate(){this.ra=!0,this.connection.terminate()}}class Yw{constructor(e,t){this.asyncQueue=e,this.onlineStateHandler=t,this.state="Unknown",this.sa=0,this.oa=null,this._a=!0}aa(){this.sa===0&&(this.ua("Unknown"),this.oa=this.asyncQueue.enqueueAfterDelay("online_state_timeout",1e4,(()=>(this.oa=null,this.ca("Backend didn't respond within 10 seconds."),this.ua("Offline"),Promise.resolve()))))}la(e){this.state==="Online"?this.ua("Unknown"):(this.sa++,this.sa>=1&&(this.ha(),this.ca(`Connection failed 1 times. Most recent error: ${e.toString()}`),this.ua("Offline")))}set(e){this.ha(),this.sa=0,e==="Online"&&(this._a=!1),this.ua(e)}ua(e){e!==this.state&&(this.state=e,this.onlineStateHandler(e))}ca(e){const t=`Could not reach Cloud Firestore backend. ${e}
This typically indicates that your device does not have a healthy Internet connection at the moment. The client will operate in offline mode until it is able to successfully connect to the backend.`;this._a?(Er(t),this._a=!1):$("OnlineStateTracker",t)}ha(){this.oa!==null&&(this.oa.cancel(),this.oa=null)}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Ii="RemoteStore";class Xw{constructor(e,t,r,i,s){this.localStore=e,this.datastore=t,this.asyncQueue=r,this.remoteSyncer={},this.Pa=[],this.Ta=new Map,this.Ia=new Set,this.da=[],this.Ea=s,this.Ea.xo((a=>{r.enqueueAndForget((async()=>{Si(this)&&($(Ii,"Restarting streams for network reachability change."),await(async function(u){const d=pe(u);d.Ia.add(4),await Io(d),d.Aa.set("Unknown"),d.Ia.delete(4),await Ic(d)})(this))}))})),this.Aa=new Yw(r,i)}}async function Ic(n){if(Si(n))for(const e of n.da)await e(!0)}async function Io(n){for(const e of n.da)await e(!1)}function ug(n,e){const t=pe(n);t.Ta.has(e.targetId)||(t.Ta.set(e.targetId,e),Nu(t)?xu(t):ms(t).x_()&&Du(t,e))}function ku(n,e){const t=pe(n),r=ms(t);t.Ta.delete(e),r.x_()&&hg(t,e),t.Ta.size===0&&(r.x_()?r.B_():Si(t)&&t.Aa.set("Unknown"))}function Du(n,e){if(n.Ra.$e(e.targetId),e.resumeToken.approximateByteSize()>0||e.snapshotVersion.compareTo(de.min())>0){const t=n.remoteSyncer.getRemoteKeysForTarget(e.targetId).size;e=e.withExpectedCount(t)}ms(n).H_(e)}function hg(n,e){n.Ra.$e(e),ms(n).Y_(e)}function xu(n){n.Ra=new HT({getRemoteKeysForTarget:e=>n.remoteSyncer.getRemoteKeysForTarget(e),Et:e=>n.Ta.get(e)||null,lt:()=>n.datastore.serializer.databaseId}),ms(n).start(),n.Aa.aa()}function Nu(n){return Si(n)&&!ms(n).M_()&&n.Ta.size>0}function Si(n){return pe(n).Ia.size===0}function dg(n){n.Ra=void 0}async function Jw(n){n.Aa.set("Online")}async function Zw(n){n.Ta.forEach(((e,t)=>{Du(n,e)}))}async function eI(n,e){dg(n),Nu(n)?(n.Aa.la(e),xu(n)):n.Aa.set("Unknown")}async function tI(n,e,t){if(n.Aa.set("Online"),e instanceof Ym&&e.state===2&&e.cause)try{await(async function(i,s){const a=s.cause;for(const c of s.targetIds)i.Ta.has(c)&&(await i.remoteSyncer.rejectListen(c,a),i.Ta.delete(c),i.Ra.removeTarget(c))})(n,e)}catch(r){$(Ii,"Failed to remove targets %s: %s ",e.targetIds.join(","),r),await Xa(n,r)}else if(e instanceof Ia?n.Ra.Ye(e):e instanceof Qm?n.Ra.it(e):n.Ra.et(e),!t.isEqual(de.min()))try{const r=await ag(n.localStore);t.compareTo(r)>=0&&await(function(s,a){const c=s.Ra.Pt(a);return c.targetChanges.forEach(((u,d)=>{if(u.resumeToken.approximateByteSize()>0){const f=s.Ta.get(d);f&&s.Ta.set(d,f.withResumeToken(u.resumeToken,a))}})),c.targetMismatches.forEach(((u,d)=>{const f=s.Ta.get(u);if(!f)return;s.Ta.set(u,f.withResumeToken(Ht.EMPTY_BYTE_STRING,f.snapshotVersion)),hg(s,u);const g=new Nr(f.target,u,d,f.sequenceNumber);Du(s,g)})),s.remoteSyncer.applyRemoteEvent(c)})(n,t)}catch(r){$(Ii,"Failed to raise snapshot:",r),await Xa(n,r)}}async function Xa(n,e,t){if(!ps(e))throw e;n.Ia.add(1),await Io(n),n.Aa.set("Offline"),t||(t=()=>ag(n.localStore)),n.asyncQueue.enqueueRetryable((async()=>{$(Ii,"Retrying IndexedDB access"),await t(),n.Ia.delete(1),await Ic(n)}))}function fg(n,e){return e().catch((t=>Xa(n,t,e)))}async function Ac(n){const e=pe(n),t=Qr(e);let r=e.Pa.length>0?e.Pa[e.Pa.length-1].batchId:mu;for(;nI(e);)try{const i=await Lw(e.localStore,r);if(i===null){e.Pa.length===0&&t.B_();break}r=i.batchId,rI(e,i)}catch(i){await Xa(e,i)}pg(e)&&mg(e)}function nI(n){return Si(n)&&n.Pa.length<10}function rI(n,e){n.Pa.push(e);const t=Qr(n);t.x_()&&t.Z_&&t.X_(e.mutations)}function pg(n){return Si(n)&&!Qr(n).M_()&&n.Pa.length>0}function mg(n){Qr(n).start()}async function iI(n){Qr(n).na()}async function sI(n){const e=Qr(n);for(const t of n.Pa)e.X_(t.mutations)}async function oI(n,e,t){const r=n.Pa.shift(),i=Iu.from(r,e,t);await fg(n,(()=>n.remoteSyncer.applySuccessfulWrite(i))),await Ac(n)}async function aI(n,e){e&&Qr(n).Z_&&await(async function(r,i){if((function(a){return zT(a)&&a!==D.ABORTED})(i.code)){const s=r.Pa.shift();Qr(r).N_(),await fg(r,(()=>r.remoteSyncer.rejectFailedWrite(s.batchId,i))),await Ac(r)}})(n,e),pg(n)&&mg(n)}async function pf(n,e){const t=pe(n);t.asyncQueue.verifyOperationInProgress(),$(Ii,"RemoteStore received new credentials");const r=Si(t);t.Ia.add(3),await Io(t),r&&t.Aa.set("Unknown"),await t.remoteSyncer.handleCredentialChange(e),t.Ia.delete(3),await Ic(t)}async function cI(n,e){const t=pe(n);e?(t.Ia.delete(2),await Ic(t)):e||(t.Ia.add(2),await Io(t),t.Aa.set("Unknown"))}function ms(n){return n.Va||(n.Va=(function(t,r,i){const s=pe(t);return s.ia(),new Ww(r,s.connection,s.authCredentials,s.appCheckCredentials,s.serializer,i)})(n.datastore,n.asyncQueue,{Zo:Jw.bind(null,n),e_:Zw.bind(null,n),n_:eI.bind(null,n),J_:tI.bind(null,n)}),n.da.push((async e=>{e?(n.Va.N_(),Nu(n)?xu(n):n.Aa.set("Unknown")):(await n.Va.stop(),dg(n))}))),n.Va}function Qr(n){return n.ma||(n.ma=(function(t,r,i){const s=pe(t);return s.ia(),new Gw(r,s.connection,s.authCredentials,s.appCheckCredentials,s.serializer,i)})(n.datastore,n.asyncQueue,{Zo:()=>Promise.resolve(),e_:iI.bind(null,n),n_:aI.bind(null,n),ea:sI.bind(null,n),ta:oI.bind(null,n)}),n.da.push((async e=>{e?(n.ma.N_(),await Ac(n)):(await n.ma.stop(),n.Pa.length>0&&($(Ii,`Stopping write stream with ${n.Pa.length} pending writes`),n.Pa=[]))}))),n.ma}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Mu{constructor(e,t,r,i,s){this.asyncQueue=e,this.timerId=t,this.targetTimeMs=r,this.op=i,this.removalCallback=s,this.deferred=new fi,this.then=this.deferred.promise.then.bind(this.deferred.promise),this.deferred.promise.catch((a=>{}))}get promise(){return this.deferred.promise}static createAndSchedule(e,t,r,i,s){const a=Date.now()+r,c=new Mu(e,t,a,i,s);return c.start(r),c}start(e){this.timerHandle=setTimeout((()=>this.handleDelayElapsed()),e)}skipDelay(){return this.handleDelayElapsed()}cancel(e){this.timerHandle!==null&&(this.clearTimeout(),this.deferred.reject(new j(D.CANCELLED,"Operation cancelled"+(e?": "+e:""))))}handleDelayElapsed(){this.asyncQueue.enqueueAndForget((()=>this.timerHandle!==null?(this.clearTimeout(),this.op().then((e=>this.deferred.resolve(e)))):Promise.resolve()))}clearTimeout(){this.timerHandle!==null&&(this.removalCallback(this),clearTimeout(this.timerHandle),this.timerHandle=null)}}function Vu(n,e){if(Er("AsyncQueue",`${e}: ${n}`),ps(n))return new j(D.UNAVAILABLE,`${e}: ${n}`);throw n}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Yi{static emptySet(e){return new Yi(e.comparator)}constructor(e){this.comparator=e?(t,r)=>e(t,r)||re.comparator(t.key,r.key):(t,r)=>re.comparator(t.key,r.key),this.keyedMap=Vs(),this.sortedSet=new ct(this.comparator)}has(e){return this.keyedMap.get(e)!=null}get(e){return this.keyedMap.get(e)}first(){return this.sortedSet.minKey()}last(){return this.sortedSet.maxKey()}isEmpty(){return this.sortedSet.isEmpty()}indexOf(e){const t=this.keyedMap.get(e);return t?this.sortedSet.indexOf(t):-1}get size(){return this.sortedSet.size}forEach(e){this.sortedSet.inorderTraversal(((t,r)=>(e(t),!1)))}add(e){const t=this.delete(e.key);return t.copy(t.keyedMap.insert(e.key,e),t.sortedSet.insert(e,null))}delete(e){const t=this.get(e);return t?this.copy(this.keyedMap.remove(e),this.sortedSet.remove(t)):this}isEqual(e){if(!(e instanceof Yi)||this.size!==e.size)return!1;const t=this.sortedSet.getIterator(),r=e.sortedSet.getIterator();for(;t.hasNext();){const i=t.getNext().key,s=r.getNext().key;if(!i.isEqual(s))return!1}return!0}toString(){const e=[];return this.forEach((t=>{e.push(t.toString())})),e.length===0?"DocumentSet ()":`DocumentSet (
  `+e.join(`  
`)+`
)`}copy(e,t){const r=new Yi;return r.comparator=this.comparator,r.keyedMap=e,r.sortedSet=t,r}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class mf{constructor(){this.fa=new ct(re.comparator)}track(e){const t=e.doc.key,r=this.fa.get(t);r?e.type!==0&&r.type===3?this.fa=this.fa.insert(t,e):e.type===3&&r.type!==1?this.fa=this.fa.insert(t,{type:r.type,doc:e.doc}):e.type===2&&r.type===2?this.fa=this.fa.insert(t,{type:2,doc:e.doc}):e.type===2&&r.type===0?this.fa=this.fa.insert(t,{type:0,doc:e.doc}):e.type===1&&r.type===0?this.fa=this.fa.remove(t):e.type===1&&r.type===2?this.fa=this.fa.insert(t,{type:1,doc:r.doc}):e.type===0&&r.type===1?this.fa=this.fa.insert(t,{type:2,doc:e.doc}):ae(63341,{At:e,ga:r}):this.fa=this.fa.insert(t,e)}pa(){const e=[];return this.fa.inorderTraversal(((t,r)=>{e.push(r)})),e}}class as{constructor(e,t,r,i,s,a,c,u,d){this.query=e,this.docs=t,this.oldDocs=r,this.docChanges=i,this.mutatedKeys=s,this.fromCache=a,this.syncStateChanged=c,this.excludesMetadataChanges=u,this.hasCachedResults=d}static fromInitialDocuments(e,t,r,i,s){const a=[];return t.forEach((c=>{a.push({type:0,doc:c})})),new as(e,t,Yi.emptySet(t),a,r,i,!0,!1,s)}get hasPendingWrites(){return!this.mutatedKeys.isEmpty()}isEqual(e){if(!(this.fromCache===e.fromCache&&this.hasCachedResults===e.hasCachedResults&&this.syncStateChanged===e.syncStateChanged&&this.mutatedKeys.isEqual(e.mutatedKeys)&&yc(this.query,e.query)&&this.docs.isEqual(e.docs)&&this.oldDocs.isEqual(e.oldDocs)))return!1;const t=this.docChanges,r=e.docChanges;if(t.length!==r.length)return!1;for(let i=0;i<t.length;i++)if(t[i].type!==r[i].type||!t[i].doc.isEqual(r[i].doc))return!1;return!0}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class lI{constructor(){this.ya=void 0,this.wa=[]}Sa(){return this.wa.some((e=>e.ba()))}}class uI{constructor(){this.queries=gf(),this.onlineState="Unknown",this.Da=new Set}terminate(){(function(t,r){const i=pe(t),s=i.queries;i.queries=gf(),s.forEach(((a,c)=>{for(const u of c.wa)u.onError(r)}))})(this,new j(D.ABORTED,"Firestore shutting down"))}}function gf(){return new bi((n=>Om(n)),yc)}async function hI(n,e){const t=pe(n);let r=3;const i=e.query;let s=t.queries.get(i);s?!s.Sa()&&e.ba()&&(r=2):(s=new lI,r=e.ba()?0:1);try{switch(r){case 0:s.ya=await t.onListen(i,!0);break;case 1:s.ya=await t.onListen(i,!1);break;case 2:await t.onFirstRemoteStoreListen(i)}}catch(a){const c=Vu(a,`Initialization of query '${Li(e.query)}' failed`);return void e.onError(c)}t.queries.set(i,s),s.wa.push(e),e.va(t.onlineState),s.ya&&e.Ca(s.ya)&&Ou(t)}async function dI(n,e){const t=pe(n),r=e.query;let i=3;const s=t.queries.get(r);if(s){const a=s.wa.indexOf(e);a>=0&&(s.wa.splice(a,1),s.wa.length===0?i=e.ba()?0:1:!s.Sa()&&e.ba()&&(i=2))}switch(i){case 0:return t.queries.delete(r),t.onUnlisten(r,!0);case 1:return t.queries.delete(r),t.onUnlisten(r,!1);case 2:return t.onLastRemoteStoreUnlisten(r);default:return}}function fI(n,e){const t=pe(n);let r=!1;for(const i of e){const s=i.query,a=t.queries.get(s);if(a){for(const c of a.wa)c.Ca(i)&&(r=!0);a.ya=i}}r&&Ou(t)}function pI(n,e,t){const r=pe(n),i=r.queries.get(e);if(i)for(const s of i.wa)s.onError(t);r.queries.delete(e)}function Ou(n){n.Da.forEach((e=>{e.next()}))}var Ul,yf;(yf=Ul||(Ul={})).Fa="default",yf.Cache="cache";class mI{constructor(e,t,r){this.query=e,this.Ma=t,this.xa=!1,this.Oa=null,this.onlineState="Unknown",this.options=r||{}}Ca(e){if(!this.options.includeMetadataChanges){const r=[];for(const i of e.docChanges)i.type!==3&&r.push(i);e=new as(e.query,e.docs,e.oldDocs,r,e.mutatedKeys,e.fromCache,e.syncStateChanged,!0,e.hasCachedResults)}let t=!1;return this.xa?this.Na(e)&&(this.Ma.next(e),t=!0):this.Ba(e,this.onlineState)&&(this.La(e),t=!0),this.Oa=e,t}onError(e){this.Ma.error(e)}va(e){this.onlineState=e;let t=!1;return this.Oa&&!this.xa&&this.Ba(this.Oa,e)&&(this.La(this.Oa),t=!0),t}Ba(e,t){if(!e.fromCache||!this.ba())return!0;const r=t!=="Offline";return(!this.options.ka||!r)&&(!e.docs.isEmpty()||e.hasCachedResults||t==="Offline")}Na(e){if(e.docChanges.length>0)return!0;const t=this.Oa&&this.Oa.hasPendingWrites!==e.hasPendingWrites;return!(!e.syncStateChanged&&!t)&&this.options.includeMetadataChanges===!0}La(e){e=as.fromInitialDocuments(e.query,e.docs,e.mutatedKeys,e.fromCache,e.hasCachedResults),this.xa=!0,this.Ma.next(e)}ba(){return this.options.source!==Ul.Cache}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class gg{constructor(e){this.key=e}}class yg{constructor(e){this.key=e}}class gI{constructor(e,t){this.query=e,this.Ha=t,this.Ya=null,this.hasCachedResults=!1,this.current=!1,this.Za=Pe(),this.mutatedKeys=Pe(),this.Xa=Lm(e),this.eu=new Yi(this.Xa)}get tu(){return this.Ha}nu(e,t){const r=t?t.ru:new mf,i=t?t.eu:this.eu;let s=t?t.mutatedKeys:this.mutatedKeys,a=i,c=!1;const u=this.query.limitType==="F"&&i.size===this.query.limit?i.last():null,d=this.query.limitType==="L"&&i.size===this.query.limit?i.first():null;if(e.inorderTraversal(((f,g)=>{const m=i.get(f),E=_c(this.query,g)?g:null,R=!!m&&this.mutatedKeys.has(m.key),N=!!E&&(E.hasLocalMutations||this.mutatedKeys.has(E.key)&&E.hasCommittedMutations);let k=!1;m&&E?m.data.isEqual(E.data)?R!==N&&(r.track({type:3,doc:E}),k=!0):this.iu(m,E)||(r.track({type:2,doc:E}),k=!0,(u&&this.Xa(E,u)>0||d&&this.Xa(E,d)<0)&&(c=!0)):!m&&E?(r.track({type:0,doc:E}),k=!0):m&&!E&&(r.track({type:1,doc:m}),k=!0,(u||d)&&(c=!0)),k&&(E?(a=a.add(E),s=N?s.add(f):s.delete(f)):(a=a.delete(f),s=s.delete(f)))})),this.query.limit!==null)for(;a.size>this.query.limit;){const f=this.query.limitType==="F"?a.last():a.first();a=a.delete(f.key),s=s.delete(f.key),r.track({type:1,doc:f})}return{eu:a,ru:r,Ds:c,mutatedKeys:s}}iu(e,t){return e.hasLocalMutations&&t.hasCommittedMutations&&!t.hasLocalMutations}applyChanges(e,t,r,i){const s=this.eu;this.eu=e.eu,this.mutatedKeys=e.mutatedKeys;const a=e.ru.pa();a.sort(((f,g)=>(function(E,R){const N=k=>{switch(k){case 0:return 1;case 2:case 3:return 2;case 1:return 0;default:return ae(20277,{At:k})}};return N(E)-N(R)})(f.type,g.type)||this.Xa(f.doc,g.doc))),this.su(r),i=i!=null&&i;const c=t&&!i?this.ou():[],u=this.Za.size===0&&this.current&&!i?1:0,d=u!==this.Ya;return this.Ya=u,a.length!==0||d?{snapshot:new as(this.query,e.eu,s,a,e.mutatedKeys,u===0,d,!1,!!r&&r.resumeToken.approximateByteSize()>0),_u:c}:{_u:c}}va(e){return this.current&&e==="Offline"?(this.current=!1,this.applyChanges({eu:this.eu,ru:new mf,mutatedKeys:this.mutatedKeys,Ds:!1},!1)):{_u:[]}}au(e){return!this.Ha.has(e)&&!!this.eu.has(e)&&!this.eu.get(e).hasLocalMutations}su(e){e&&(e.addedDocuments.forEach((t=>this.Ha=this.Ha.add(t))),e.modifiedDocuments.forEach((t=>{})),e.removedDocuments.forEach((t=>this.Ha=this.Ha.delete(t))),this.current=e.current)}ou(){if(!this.current)return[];const e=this.Za;this.Za=Pe(),this.eu.forEach((r=>{this.au(r.key)&&(this.Za=this.Za.add(r.key))}));const t=[];return e.forEach((r=>{this.Za.has(r)||t.push(new yg(r))})),this.Za.forEach((r=>{e.has(r)||t.push(new gg(r))})),t}uu(e){this.Ha=e.qs,this.Za=Pe();const t=this.nu(e.documents);return this.applyChanges(t,!0)}cu(){return as.fromInitialDocuments(this.query,this.eu,this.mutatedKeys,this.Ya===0,this.hasCachedResults)}}const Lu="SyncEngine";class yI{constructor(e,t,r){this.query=e,this.targetId=t,this.view=r}}class _I{constructor(e){this.key=e,this.lu=!1}}class vI{constructor(e,t,r,i,s,a){this.localStore=e,this.remoteStore=t,this.eventManager=r,this.sharedClientState=i,this.currentUser=s,this.maxConcurrentLimboResolutions=a,this.hu={},this.Pu=new bi((c=>Om(c)),yc),this.Tu=new Map,this.Iu=new Set,this.du=new ct(re.comparator),this.Eu=new Map,this.Au=new Su,this.Ru={},this.Vu=new Map,this.mu=os.ur(),this.onlineState="Unknown",this.fu=void 0}get isPrimaryClient(){return this.fu===!0}}async function EI(n,e,t=!0){const r=Ig(n);let i;const s=r.Pu.get(e);return s?(r.sharedClientState.addLocalQueryTarget(s.targetId),i=s.view.cu()):i=await _g(r,e,t,!0),i}async function TI(n,e){const t=Ig(n);await _g(t,e,!0,!1)}async function _g(n,e,t,r){const i=await Fw(n.localStore,Zn(e)),s=i.targetId,a=n.sharedClientState.addLocalQueryTarget(s,t);let c;return r&&(c=await wI(n,e,s,a==="current",i.resumeToken)),n.isPrimaryClient&&t&&ug(n.remoteStore,i),c}async function wI(n,e,t,r,i){n.gu=(g,m,E)=>(async function(N,k,K,F){let X=k.view.nu(K);X.Ds&&(X=await lf(N.localStore,k.query,!1).then((({documents:w})=>k.view.nu(w,X))));const O=F&&F.targetChanges.get(k.targetId),Me=F&&F.targetMismatches.get(k.targetId)!=null,se=k.view.applyChanges(X,N.isPrimaryClient,O,Me);return vf(N,k.targetId,se._u),se.snapshot})(n,g,m,E);const s=await lf(n.localStore,e,!0),a=new gI(e,s.qs),c=a.nu(s.documents),u=wo.createSynthesizedTargetChangeForCurrentChange(t,r&&n.onlineState!=="Offline",i),d=a.applyChanges(c,n.isPrimaryClient,u);vf(n,t,d._u);const f=new yI(e,t,a);return n.Pu.set(e,f),n.Tu.has(t)?n.Tu.get(t).push(e):n.Tu.set(t,[e]),d.snapshot}async function II(n,e,t){const r=pe(n),i=r.Pu.get(e),s=r.Tu.get(i.targetId);if(s.length>1)return r.Tu.set(i.targetId,s.filter((a=>!yc(a,e)))),void r.Pu.delete(e);r.isPrimaryClient?(r.sharedClientState.removeLocalQueryTarget(i.targetId),r.sharedClientState.isActiveQueryTarget(i.targetId)||await Ll(r.localStore,i.targetId,!1).then((()=>{r.sharedClientState.clearQueryState(i.targetId),t&&ku(r.remoteStore,i.targetId),Bl(r,i.targetId)})).catch(fs)):(Bl(r,i.targetId),await Ll(r.localStore,i.targetId,!0))}async function AI(n,e){const t=pe(n),r=t.Pu.get(e),i=t.Tu.get(r.targetId);t.isPrimaryClient&&i.length===1&&(t.sharedClientState.removeLocalQueryTarget(r.targetId),ku(t.remoteStore,r.targetId))}async function bI(n,e,t){const r=xI(n);try{const i=await(function(a,c){const u=pe(a),d=st.now(),f=c.reduce(((E,R)=>E.add(R.key)),Pe());let g,m;return u.persistence.runTransaction("Locally write mutations","readwrite",(E=>{let R=Tr(),N=Pe();return u.Os.getEntries(E,f).next((k=>{R=k,R.forEach(((K,F)=>{F.isValidDocument()||(N=N.add(K))}))})).next((()=>u.localDocuments.getOverlayedDocuments(E,R))).next((k=>{g=k;const K=[];for(const F of c){const X=FT(F,g.get(F.key).overlayedDocument);X!=null&&K.push(new Jr(F.key,X,Pm(X.value.mapValue),xn.exists(!0)))}return u.mutationQueue.addMutationBatch(E,d,K,c)})).next((k=>{m=k;const K=k.applyToLocalDocumentSet(g,N);return u.documentOverlayCache.saveOverlays(E,k.batchId,K)}))})).then((()=>({batchId:m.batchId,changes:Um(g)})))})(r.localStore,e);r.sharedClientState.addPendingMutation(i.batchId),(function(a,c,u){let d=a.Ru[a.currentUser.toKey()];d||(d=new ct(Ie)),d=d.insert(c,u),a.Ru[a.currentUser.toKey()]=d})(r,i.batchId,t),await Ao(r,i.changes),await Ac(r.remoteStore)}catch(i){const s=Vu(i,"Failed to persist write");t.reject(s)}}async function vg(n,e){const t=pe(n);try{const r=await Vw(t.localStore,e);e.targetChanges.forEach(((i,s)=>{const a=t.Eu.get(s);a&&(Be(i.addedDocuments.size+i.modifiedDocuments.size+i.removedDocuments.size<=1,22616),i.addedDocuments.size>0?a.lu=!0:i.modifiedDocuments.size>0?Be(a.lu,14607):i.removedDocuments.size>0&&(Be(a.lu,42227),a.lu=!1))})),await Ao(t,r,e)}catch(r){await fs(r)}}function _f(n,e,t){const r=pe(n);if(r.isPrimaryClient&&t===0||!r.isPrimaryClient&&t===1){const i=[];r.Pu.forEach(((s,a)=>{const c=a.view.va(e);c.snapshot&&i.push(c.snapshot)})),(function(a,c){const u=pe(a);u.onlineState=c;let d=!1;u.queries.forEach(((f,g)=>{for(const m of g.wa)m.va(c)&&(d=!0)})),d&&Ou(u)})(r.eventManager,e),i.length&&r.hu.J_(i),r.onlineState=e,r.isPrimaryClient&&r.sharedClientState.setOnlineState(e)}}async function SI(n,e,t){const r=pe(n);r.sharedClientState.updateQueryState(e,"rejected",t);const i=r.Eu.get(e),s=i&&i.key;if(s){let a=new ct(re.comparator);a=a.insert(s,tn.newNoDocument(s,de.min()));const c=Pe().add(s),u=new Tc(de.min(),new Map,new ct(Ie),a,c);await vg(r,u),r.du=r.du.remove(s),r.Eu.delete(e),Fu(r)}else await Ll(r.localStore,e,!1).then((()=>Bl(r,e,t))).catch(fs)}async function RI(n,e){const t=pe(n),r=e.batch.batchId;try{const i=await Mw(t.localStore,e);Tg(t,r,null),Eg(t,r),t.sharedClientState.updateMutationState(r,"acknowledged"),await Ao(t,i)}catch(i){await fs(i)}}async function PI(n,e,t){const r=pe(n);try{const i=await(function(a,c){const u=pe(a);return u.persistence.runTransaction("Reject batch","readwrite-primary",(d=>{let f;return u.mutationQueue.lookupMutationBatch(d,c).next((g=>(Be(g!==null,37113),f=g.keys(),u.mutationQueue.removeMutationBatch(d,g)))).next((()=>u.mutationQueue.performConsistencyCheck(d))).next((()=>u.documentOverlayCache.removeOverlaysForBatchId(d,f,c))).next((()=>u.localDocuments.recalculateAndSaveOverlaysForDocumentKeys(d,f))).next((()=>u.localDocuments.getDocuments(d,f)))}))})(r.localStore,e);Tg(r,e,t),Eg(r,e),r.sharedClientState.updateMutationState(e,"rejected",t),await Ao(r,i)}catch(i){await fs(i)}}function Eg(n,e){(n.Vu.get(e)||[]).forEach((t=>{t.resolve()})),n.Vu.delete(e)}function Tg(n,e,t){const r=pe(n);let i=r.Ru[r.currentUser.toKey()];if(i){const s=i.get(e);s&&(t?s.reject(t):s.resolve(),i=i.remove(e)),r.Ru[r.currentUser.toKey()]=i}}function Bl(n,e,t=null){n.sharedClientState.removeLocalQueryTarget(e);for(const r of n.Tu.get(e))n.Pu.delete(r),t&&n.hu.pu(r,t);n.Tu.delete(e),n.isPrimaryClient&&n.Au.zr(e).forEach((r=>{n.Au.containsKey(r)||wg(n,r)}))}function wg(n,e){n.Iu.delete(e.path.canonicalString());const t=n.du.get(e);t!==null&&(ku(n.remoteStore,t),n.du=n.du.remove(e),n.Eu.delete(t),Fu(n))}function vf(n,e,t){for(const r of t)r instanceof gg?(n.Au.addReference(r.key,e),CI(n,r)):r instanceof yg?($(Lu,"Document no longer in limbo: "+r.key),n.Au.removeReference(r.key,e),n.Au.containsKey(r.key)||wg(n,r.key)):ae(19791,{yu:r})}function CI(n,e){const t=e.key,r=t.path.canonicalString();n.du.get(t)||n.Iu.has(r)||($(Lu,"New document in limbo: "+t),n.Iu.add(r),Fu(n))}function Fu(n){for(;n.Iu.size>0&&n.du.size<n.maxConcurrentLimboResolutions;){const e=n.Iu.values().next().value;n.Iu.delete(e);const t=new re(tt.fromString(e)),r=n.mu.next();n.Eu.set(r,new _I(t)),n.du=n.du.insert(t,r),ug(n.remoteStore,new Nr(Zn(Eu(t.path)),r,"TargetPurposeLimboResolution",pc.ue))}}async function Ao(n,e,t){const r=pe(n),i=[],s=[],a=[];r.Pu.isEmpty()||(r.Pu.forEach(((c,u)=>{a.push(r.gu(u,e,t).then((d=>{var f;if((d||t)&&r.isPrimaryClient){const g=d?!d.fromCache:(f=t==null?void 0:t.targetChanges.get(u.targetId))===null||f===void 0?void 0:f.current;r.sharedClientState.updateQueryState(u.targetId,g?"current":"not-current")}if(d){i.push(d);const g=Pu.Es(u.targetId,d);s.push(g)}})))})),await Promise.all(a),r.hu.J_(i),await(async function(u,d){const f=pe(u);try{await f.persistence.runTransaction("notifyLocalViewChanges","readwrite",(g=>x.forEach(d,(m=>x.forEach(m.Is,(E=>f.persistence.referenceDelegate.addReference(g,m.targetId,E))).next((()=>x.forEach(m.ds,(E=>f.persistence.referenceDelegate.removeReference(g,m.targetId,E)))))))))}catch(g){if(!ps(g))throw g;$(Cu,"Failed to update sequence numbers: "+g)}for(const g of d){const m=g.targetId;if(!g.fromCache){const E=f.Fs.get(m),R=E.snapshotVersion,N=E.withLastLimboFreeSnapshotVersion(R);f.Fs=f.Fs.insert(m,N)}}})(r.localStore,s))}async function kI(n,e){const t=pe(n);if(!t.currentUser.isEqual(e)){$(Lu,"User change. New user:",e.toKey());const r=await og(t.localStore,e);t.currentUser=e,(function(s,a){s.Vu.forEach((c=>{c.forEach((u=>{u.reject(new j(D.CANCELLED,a))}))})),s.Vu.clear()})(t,"'waitForPendingWrites' promise is rejected due to a user change."),t.sharedClientState.handleUserChange(e,r.removedBatchIds,r.addedBatchIds),await Ao(t,r.Bs)}}function DI(n,e){const t=pe(n),r=t.Eu.get(e);if(r&&r.lu)return Pe().add(r.key);{let i=Pe();const s=t.Tu.get(e);if(!s)return i;for(const a of s){const c=t.Pu.get(a);i=i.unionWith(c.view.tu)}return i}}function Ig(n){const e=pe(n);return e.remoteStore.remoteSyncer.applyRemoteEvent=vg.bind(null,e),e.remoteStore.remoteSyncer.getRemoteKeysForTarget=DI.bind(null,e),e.remoteStore.remoteSyncer.rejectListen=SI.bind(null,e),e.hu.J_=fI.bind(null,e.eventManager),e.hu.pu=pI.bind(null,e.eventManager),e}function xI(n){const e=pe(n);return e.remoteStore.remoteSyncer.applySuccessfulWrite=RI.bind(null,e),e.remoteStore.remoteSyncer.rejectFailedWrite=PI.bind(null,e),e}class Ja{constructor(){this.kind="memory",this.synchronizeTabs=!1}async initialize(e){this.serializer=wc(e.databaseInfo.databaseId),this.sharedClientState=this.bu(e),this.persistence=this.Du(e),await this.persistence.start(),this.localStore=this.vu(e),this.gcScheduler=this.Cu(e,this.localStore),this.indexBackfillerScheduler=this.Fu(e,this.localStore)}Cu(e,t){return null}Fu(e,t){return null}vu(e){return Nw(this.persistence,new kw,e.initialUser,this.serializer)}Du(e){return new sg(Ru.Vi,this.serializer)}bu(e){return new Bw}async terminate(){var e,t;(e=this.gcScheduler)===null||e===void 0||e.stop(),(t=this.indexBackfillerScheduler)===null||t===void 0||t.stop(),this.sharedClientState.shutdown(),await this.persistence.shutdown()}}Ja.provider={build:()=>new Ja};class NI extends Ja{constructor(e){super(),this.cacheSizeBytes=e}Cu(e,t){Be(this.persistence.referenceDelegate instanceof Ya,46915);const r=this.persistence.referenceDelegate.garbageCollector;return new mw(r,e.asyncQueue,t)}Du(e){const t=this.cacheSizeBytes!==void 0?yn.withCacheSize(this.cacheSizeBytes):yn.DEFAULT;return new sg((r=>Ya.Vi(r,t)),this.serializer)}}class ql{async initialize(e,t){this.localStore||(this.localStore=e.localStore,this.sharedClientState=e.sharedClientState,this.datastore=this.createDatastore(t),this.remoteStore=this.createRemoteStore(t),this.eventManager=this.createEventManager(t),this.syncEngine=this.createSyncEngine(t,!e.synchronizeTabs),this.sharedClientState.onlineStateHandler=r=>_f(this.syncEngine,r,1),this.remoteStore.remoteSyncer.handleCredentialChange=kI.bind(null,this.syncEngine),await cI(this.remoteStore,this.syncEngine.isPrimaryClient))}createEventManager(e){return(function(){return new uI})()}createDatastore(e){const t=wc(e.databaseInfo.databaseId),r=(function(s){return new Hw(s)})(e.databaseInfo);return(function(s,a,c,u){return new Qw(s,a,c,u)})(e.authCredentials,e.appCheckCredentials,r,t)}createRemoteStore(e){return(function(r,i,s,a,c){return new Xw(r,i,s,a,c)})(this.localStore,this.datastore,e.asyncQueue,(t=>_f(this.syncEngine,t,0)),(function(){return df.C()?new df:new qw})())}createSyncEngine(e,t){return(function(i,s,a,c,u,d,f){const g=new vI(i,s,a,c,u,d);return f&&(g.fu=!0),g})(this.localStore,this.remoteStore,this.eventManager,this.sharedClientState,e.initialUser,e.maxConcurrentLimboResolutions,t)}async terminate(){var e,t;await(async function(i){const s=pe(i);$(Ii,"RemoteStore shutting down."),s.Ia.add(5),await Io(s),s.Ea.shutdown(),s.Aa.set("Unknown")})(this.remoteStore),(e=this.datastore)===null||e===void 0||e.terminate(),(t=this.eventManager)===null||t===void 0||t.terminate()}}ql.provider={build:()=>new ql};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class MI{constructor(e){this.observer=e,this.muted=!1}next(e){this.muted||this.observer.next&&this.xu(this.observer.next,e)}error(e){this.muted||(this.observer.error?this.xu(this.observer.error,e):Er("Uncaught Error in snapshot listener:",e.toString()))}Ou(){this.muted=!0}xu(e,t){setTimeout((()=>{this.muted||e(t)}),0)}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Yr="FirestoreClient";class VI{constructor(e,t,r,i,s){this.authCredentials=e,this.appCheckCredentials=t,this.asyncQueue=r,this.databaseInfo=i,this.user=en.UNAUTHENTICATED,this.clientId=pu.newId(),this.authCredentialListener=()=>Promise.resolve(),this.appCheckCredentialListener=()=>Promise.resolve(),this._uninitializedComponentsProvider=s,this.authCredentials.start(r,(async a=>{$(Yr,"Received user=",a.uid),await this.authCredentialListener(a),this.user=a})),this.appCheckCredentials.start(r,(a=>($(Yr,"Received new app check token=",a),this.appCheckCredentialListener(a,this.user))))}get configuration(){return{asyncQueue:this.asyncQueue,databaseInfo:this.databaseInfo,clientId:this.clientId,authCredentials:this.authCredentials,appCheckCredentials:this.appCheckCredentials,initialUser:this.user,maxConcurrentLimboResolutions:100}}setCredentialChangeListener(e){this.authCredentialListener=e}setAppCheckTokenChangeListener(e){this.appCheckCredentialListener=e}terminate(){this.asyncQueue.enterRestrictedMode();const e=new fi;return this.asyncQueue.enqueueAndForgetEvenWhileRestricted((async()=>{try{this._onlineComponents&&await this._onlineComponents.terminate(),this._offlineComponents&&await this._offlineComponents.terminate(),this.authCredentials.shutdown(),this.appCheckCredentials.shutdown(),e.resolve()}catch(t){const r=Vu(t,"Failed to shutdown persistence");e.reject(r)}})),e.promise}}async function il(n,e){n.asyncQueue.verifyOperationInProgress(),$(Yr,"Initializing OfflineComponentProvider");const t=n.configuration;await e.initialize(t);let r=t.initialUser;n.setCredentialChangeListener((async i=>{r.isEqual(i)||(await og(e.localStore,i),r=i)})),e.persistence.setDatabaseDeletedListener((()=>{jr("Terminating Firestore due to IndexedDb database deletion"),n.terminate().then((()=>{$("Terminating Firestore due to IndexedDb database deletion completed successfully")})).catch((i=>{jr("Terminating Firestore due to IndexedDb database deletion failed",i)}))})),n._offlineComponents=e}async function Ef(n,e){n.asyncQueue.verifyOperationInProgress();const t=await OI(n);$(Yr,"Initializing OnlineComponentProvider"),await e.initialize(t,n.configuration),n.setCredentialChangeListener((r=>pf(e.remoteStore,r))),n.setAppCheckTokenChangeListener(((r,i)=>pf(e.remoteStore,i))),n._onlineComponents=e}async function OI(n){if(!n._offlineComponents)if(n._uninitializedComponentsProvider){$(Yr,"Using user provided OfflineComponentProvider");try{await il(n,n._uninitializedComponentsProvider._offline)}catch(e){const t=e;if(!(function(i){return i.name==="FirebaseError"?i.code===D.FAILED_PRECONDITION||i.code===D.UNIMPLEMENTED:!(typeof DOMException<"u"&&i instanceof DOMException)||i.code===22||i.code===20||i.code===11})(t))throw t;jr("Error using user provided cache. Falling back to memory cache: "+t),await il(n,new Ja)}}else $(Yr,"Using default OfflineComponentProvider"),await il(n,new NI(void 0));return n._offlineComponents}async function Ag(n){return n._onlineComponents||(n._uninitializedComponentsProvider?($(Yr,"Using user provided OnlineComponentProvider"),await Ef(n,n._uninitializedComponentsProvider._online)):($(Yr,"Using default OnlineComponentProvider"),await Ef(n,new ql))),n._onlineComponents}function LI(n){return Ag(n).then((e=>e.syncEngine))}async function Tf(n){const e=await Ag(n),t=e.eventManager;return t.onListen=EI.bind(null,e.syncEngine),t.onUnlisten=II.bind(null,e.syncEngine),t.onFirstRemoteStoreListen=TI.bind(null,e.syncEngine),t.onLastRemoteStoreUnlisten=AI.bind(null,e.syncEngine),t}/**
 * @license
 * Copyright 2023 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function bg(n){const e={};return n.timeoutSeconds!==void 0&&(e.timeoutSeconds=n.timeoutSeconds),e}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const wf=new Map;/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Sg="firestore.googleapis.com",If=!0;class Af{constructor(e){var t,r;if(e.host===void 0){if(e.ssl!==void 0)throw new j(D.INVALID_ARGUMENT,"Can't provide ssl option if host option is not set");this.host=Sg,this.ssl=If}else this.host=e.host,this.ssl=(t=e.ssl)!==null&&t!==void 0?t:If;if(this.isUsingEmulator=e.emulatorOptions!==void 0,this.credentials=e.credentials,this.ignoreUndefinedProperties=!!e.ignoreUndefinedProperties,this.localCache=e.localCache,e.cacheSizeBytes===void 0)this.cacheSizeBytes=ig;else{if(e.cacheSizeBytes!==-1&&e.cacheSizeBytes<fw)throw new j(D.INVALID_ARGUMENT,"cacheSizeBytes must be at least 1048576");this.cacheSizeBytes=e.cacheSizeBytes}XE("experimentalForceLongPolling",e.experimentalForceLongPolling,"experimentalAutoDetectLongPolling",e.experimentalAutoDetectLongPolling),this.experimentalForceLongPolling=!!e.experimentalForceLongPolling,this.experimentalForceLongPolling?this.experimentalAutoDetectLongPolling=!1:e.experimentalAutoDetectLongPolling===void 0?this.experimentalAutoDetectLongPolling=!0:this.experimentalAutoDetectLongPolling=!!e.experimentalAutoDetectLongPolling,this.experimentalLongPollingOptions=bg((r=e.experimentalLongPollingOptions)!==null&&r!==void 0?r:{}),(function(s){if(s.timeoutSeconds!==void 0){if(isNaN(s.timeoutSeconds))throw new j(D.INVALID_ARGUMENT,`invalid long polling timeout: ${s.timeoutSeconds} (must not be NaN)`);if(s.timeoutSeconds<5)throw new j(D.INVALID_ARGUMENT,`invalid long polling timeout: ${s.timeoutSeconds} (minimum allowed value is 5)`);if(s.timeoutSeconds>30)throw new j(D.INVALID_ARGUMENT,`invalid long polling timeout: ${s.timeoutSeconds} (maximum allowed value is 30)`)}})(this.experimentalLongPollingOptions),this.useFetchStreams=!!e.useFetchStreams}isEqual(e){return this.host===e.host&&this.ssl===e.ssl&&this.credentials===e.credentials&&this.cacheSizeBytes===e.cacheSizeBytes&&this.experimentalForceLongPolling===e.experimentalForceLongPolling&&this.experimentalAutoDetectLongPolling===e.experimentalAutoDetectLongPolling&&(function(r,i){return r.timeoutSeconds===i.timeoutSeconds})(this.experimentalLongPollingOptions,e.experimentalLongPollingOptions)&&this.ignoreUndefinedProperties===e.ignoreUndefinedProperties&&this.useFetchStreams===e.useFetchStreams}}class bc{constructor(e,t,r,i){this._authCredentials=e,this._appCheckCredentials=t,this._databaseId=r,this._app=i,this.type="firestore-lite",this._persistenceKey="(lite)",this._settings=new Af({}),this._settingsFrozen=!1,this._emulatorOptions={},this._terminateTask="notTerminated"}get app(){if(!this._app)throw new j(D.FAILED_PRECONDITION,"Firestore was not initialized using the Firebase SDK. 'app' is not available");return this._app}get _initialized(){return this._settingsFrozen}get _terminated(){return this._terminateTask!=="notTerminated"}_setSettings(e){if(this._settingsFrozen)throw new j(D.FAILED_PRECONDITION,"Firestore has already been started and its settings can no longer be changed. You can only modify settings before calling any other methods on a Firestore object.");this._settings=new Af(e),this._emulatorOptions=e.emulatorOptions||{},e.credentials!==void 0&&(this._authCredentials=(function(r){if(!r)return new $E;switch(r.type){case"firstParty":return new WE(r.sessionIndex||"0",r.iamToken||null,r.authTokenFactory||null);case"provider":return r.client;default:throw new j(D.INVALID_ARGUMENT,"makeAuthCredentialsProvider failed due to invalid credential type")}})(e.credentials))}_getSettings(){return this._settings}_getEmulatorOptions(){return this._emulatorOptions}_freezeSettings(){return this._settingsFrozen=!0,this._settings}_delete(){return this._terminateTask==="notTerminated"&&(this._terminateTask=this._terminate()),this._terminateTask}async _restart(){this._terminateTask==="notTerminated"?await this._terminate():this._terminateTask="notTerminated"}toJSON(){return{app:this._app,databaseId:this._databaseId,settings:this._settings}}_terminate(){return(function(t){const r=wf.get(t);r&&($("ComponentProvider","Removing Datastore"),wf.delete(t),r.terminate())})(this),Promise.resolve()}}function FI(n,e,t,r={}){var i;n=Jn(n,bc);const s=ls(e),a=n._getSettings(),c=Object.assign(Object.assign({},a),{emulatorOptions:n._getEmulatorOptions()}),u=`${e}:${t}`;s&&(Ap(`https://${u}`),bp("Firestore",!0)),a.host!==Sg&&a.host!==u&&jr("Host has been set in both settings() and connectFirestoreEmulator(), emulator host will be used.");const d=Object.assign(Object.assign({},a),{host:u,ssl:s,emulatorOptions:r});if(!vi(d,c)&&(n._setSettings(d),r.mockUserToken)){let f,g;if(typeof r.mockUserToken=="string")f=r.mockUserToken,g=en.MOCK_USER;else{f=d_(r.mockUserToken,(i=n._app)===null||i===void 0?void 0:i.options.projectId);const m=r.mockUserToken.sub||r.mockUserToken.user_id;if(!m)throw new j(D.INVALID_ARGUMENT,"mockUserToken must contain 'sub' or 'user_id' field!");g=new en(m)}n._authCredentials=new zE(new mm(f,g))}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class gs{constructor(e,t,r){this.converter=t,this._query=r,this.type="query",this.firestore=e}withConverter(e){return new gs(this.firestore,e,this._query)}}class _t{constructor(e,t,r){this.converter=t,this._key=r,this.type="document",this.firestore=e}get _path(){return this._key.path}get id(){return this._key.path.lastSegment()}get path(){return this._key.path.canonicalString()}get parent(){return new qr(this.firestore,this.converter,this._key.path.popLast())}withConverter(e){return new _t(this.firestore,e,this._key)}toJSON(){return{type:_t._jsonSchemaVersion,referencePath:this._key.toString()}}static fromJSON(e,t,r){if(vo(t,_t._jsonSchema))return new _t(e,r||null,new re(tt.fromString(t.referencePath)))}}_t._jsonSchemaVersion="firestore/documentReference/1.0",_t._jsonSchema={type:bt("string",_t._jsonSchemaVersion),referencePath:bt("string")};class qr extends gs{constructor(e,t,r){super(e,t,Eu(r)),this._path=r,this.type="collection"}get id(){return this._query.path.lastSegment()}get path(){return this._query.path.canonicalString()}get parent(){const e=this._path.popLast();return e.isEmpty()?null:new _t(this.firestore,null,new re(e))}withConverter(e){return new qr(this.firestore,e,this._path)}}function Aa(n,e,...t){if(n=Ot(n),ym("collection","path",e),n instanceof bc){const r=tt.fromString(e,...t);return Vd(r),new qr(n,null,r)}{if(!(n instanceof _t||n instanceof qr))throw new j(D.INVALID_ARGUMENT,"Expected first argument to collection() to be a CollectionReference, a DocumentReference or FirebaseFirestore");const r=n._path.child(tt.fromString(e,...t));return Vd(r),new qr(n.firestore,null,r)}}function Ls(n,e,...t){if(n=Ot(n),arguments.length===1&&(e=pu.newId()),ym("doc","path",e),n instanceof bc){const r=tt.fromString(e,...t);return Md(r),new _t(n,null,new re(r))}{if(!(n instanceof _t||n instanceof qr))throw new j(D.INVALID_ARGUMENT,"Expected first argument to collection() to be a CollectionReference, a DocumentReference or FirebaseFirestore");const r=n._path.child(tt.fromString(e,...t));return Md(r),new _t(n.firestore,n instanceof qr?n.converter:null,new re(r))}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const bf="AsyncQueue";class Sf{constructor(e=Promise.resolve()){this.Zu=[],this.Xu=!1,this.ec=[],this.tc=null,this.nc=!1,this.rc=!1,this.sc=[],this.F_=new cg(this,"async_queue_retry"),this.oc=()=>{const r=rl();r&&$(bf,"Visibility state changed to "+r.visibilityState),this.F_.y_()},this._c=e;const t=rl();t&&typeof t.addEventListener=="function"&&t.addEventListener("visibilitychange",this.oc)}get isShuttingDown(){return this.Xu}enqueueAndForget(e){this.enqueue(e)}enqueueAndForgetEvenWhileRestricted(e){this.ac(),this.uc(e)}enterRestrictedMode(e){if(!this.Xu){this.Xu=!0,this.rc=e||!1;const t=rl();t&&typeof t.removeEventListener=="function"&&t.removeEventListener("visibilitychange",this.oc)}}enqueue(e){if(this.ac(),this.Xu)return new Promise((()=>{}));const t=new fi;return this.uc((()=>this.Xu&&this.rc?Promise.resolve():(e().then(t.resolve,t.reject),t.promise))).then((()=>t.promise))}enqueueRetryable(e){this.enqueueAndForget((()=>(this.Zu.push(e),this.cc())))}async cc(){if(this.Zu.length!==0){try{await this.Zu[0](),this.Zu.shift(),this.F_.reset()}catch(e){if(!ps(e))throw e;$(bf,"Operation failed with retryable error: "+e)}this.Zu.length>0&&this.F_.g_((()=>this.cc()))}}uc(e){const t=this._c.then((()=>(this.nc=!0,e().catch((r=>{throw this.tc=r,this.nc=!1,Er("INTERNAL UNHANDLED ERROR: ",Rf(r)),r})).then((r=>(this.nc=!1,r))))));return this._c=t,t}enqueueAfterDelay(e,t,r){this.ac(),this.sc.indexOf(e)>-1&&(t=0);const i=Mu.createAndSchedule(this,e,t,r,(s=>this.lc(s)));return this.ec.push(i),i}ac(){this.tc&&ae(47125,{hc:Rf(this.tc)})}verifyOperationInProgress(){}async Pc(){let e;do e=this._c,await e;while(e!==this._c)}Tc(e){for(const t of this.ec)if(t.timerId===e)return!0;return!1}Ic(e){return this.Pc().then((()=>{this.ec.sort(((t,r)=>t.targetTimeMs-r.targetTimeMs));for(const t of this.ec)if(t.skipDelay(),e!=="all"&&t.timerId===e)break;return this.Pc()}))}dc(e){this.sc.push(e)}lc(e){const t=this.ec.indexOf(e);this.ec.splice(t,1)}}function Rf(n){let e=n.message||"";return n.stack&&(e=n.stack.includes(n.message)?n.stack:n.message+`
`+n.stack),e}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Pf(n){return(function(t,r){if(typeof t!="object"||t===null)return!1;const i=t;for(const s of r)if(s in i&&typeof i[s]=="function")return!0;return!1})(n,["next","error","complete"])}class Ai extends bc{constructor(e,t,r,i){super(e,t,r,i),this.type="firestore",this._queue=new Sf,this._persistenceKey=(i==null?void 0:i.name)||"[DEFAULT]"}async _terminate(){if(this._firestoreClient){const e=this._firestoreClient.terminate();this._queue=new Sf(e),this._firestoreClient=void 0,await e}}}function UI(n,e){const t=typeof n=="object"?n:Cp(),r=typeof n=="string"?n:e||ja,i=tu(t,"firestore").getImmediate({identifier:r});if(!i._initialized){const s=u_("firestore");s&&FI(i,...s)}return i}function Rg(n){if(n._terminated)throw new j(D.FAILED_PRECONDITION,"The client has already been terminated.");return n._firestoreClient||BI(n),n._firestoreClient}function BI(n){var e,t,r;const i=n._freezeSettings(),s=(function(c,u,d,f){return new cT(c,u,d,f.host,f.ssl,f.experimentalForceLongPolling,f.experimentalAutoDetectLongPolling,bg(f.experimentalLongPollingOptions),f.useFetchStreams,f.isUsingEmulator)})(n._databaseId,((e=n._app)===null||e===void 0?void 0:e.options.appId)||"",n._persistenceKey,i);n._componentsProvider||!((t=i.localCache)===null||t===void 0)&&t._offlineComponentProvider&&(!((r=i.localCache)===null||r===void 0)&&r._onlineComponentProvider)&&(n._componentsProvider={_offline:i.localCache._offlineComponentProvider,_online:i.localCache._onlineComponentProvider}),n._firestoreClient=new VI(n._authCredentials,n._appCheckCredentials,n._queue,s,n._componentsProvider&&(function(c){const u=c==null?void 0:c._online.build();return{_offline:c==null?void 0:c._offline.build(u),_online:u}})(n._componentsProvider))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class kn{constructor(e){this._byteString=e}static fromBase64String(e){try{return new kn(Ht.fromBase64String(e))}catch(t){throw new j(D.INVALID_ARGUMENT,"Failed to construct data from Base64 string: "+t)}}static fromUint8Array(e){return new kn(Ht.fromUint8Array(e))}toBase64(){return this._byteString.toBase64()}toUint8Array(){return this._byteString.toUint8Array()}toString(){return"Bytes(base64: "+this.toBase64()+")"}isEqual(e){return this._byteString.isEqual(e._byteString)}toJSON(){return{type:kn._jsonSchemaVersion,bytes:this.toBase64()}}static fromJSON(e){if(vo(e,kn._jsonSchema))return kn.fromBase64String(e.bytes)}}kn._jsonSchemaVersion="firestore/bytes/1.0",kn._jsonSchema={type:bt("string",kn._jsonSchemaVersion),bytes:bt("string")};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Sc{constructor(...e){for(let t=0;t<e.length;++t)if(e[t].length===0)throw new j(D.INVALID_ARGUMENT,"Invalid field name at argument $(i + 1). Field names must not be empty.");this._internalPath=new zt(e)}isEqual(e){return this._internalPath.isEqual(e._internalPath)}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Rc{constructor(e){this._methodName=e}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class tr{constructor(e,t){if(!isFinite(e)||e<-90||e>90)throw new j(D.INVALID_ARGUMENT,"Latitude must be a number between -90 and 90, but was: "+e);if(!isFinite(t)||t<-180||t>180)throw new j(D.INVALID_ARGUMENT,"Longitude must be a number between -180 and 180, but was: "+t);this._lat=e,this._long=t}get latitude(){return this._lat}get longitude(){return this._long}isEqual(e){return this._lat===e._lat&&this._long===e._long}_compareTo(e){return Ie(this._lat,e._lat)||Ie(this._long,e._long)}toJSON(){return{latitude:this._lat,longitude:this._long,type:tr._jsonSchemaVersion}}static fromJSON(e){if(vo(e,tr._jsonSchema))return new tr(e.latitude,e.longitude)}}tr._jsonSchemaVersion="firestore/geoPoint/1.0",tr._jsonSchema={type:bt("string",tr._jsonSchemaVersion),latitude:bt("number"),longitude:bt("number")};/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class nr{constructor(e){this._values=(e||[]).map((t=>t))}toArray(){return this._values.map((e=>e))}isEqual(e){return(function(r,i){if(r.length!==i.length)return!1;for(let s=0;s<r.length;++s)if(r[s]!==i[s])return!1;return!0})(this._values,e._values)}toJSON(){return{type:nr._jsonSchemaVersion,vectorValues:this._values}}static fromJSON(e){if(vo(e,nr._jsonSchema)){if(Array.isArray(e.vectorValues)&&e.vectorValues.every((t=>typeof t=="number")))return new nr(e.vectorValues);throw new j(D.INVALID_ARGUMENT,"Expected 'vectorValues' field to be a number array")}}}nr._jsonSchemaVersion="firestore/vectorValue/1.0",nr._jsonSchema={type:bt("string",nr._jsonSchemaVersion),vectorValues:bt("object")};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const qI=/^__.*__$/;class $I{constructor(e,t,r){this.data=e,this.fieldMask=t,this.fieldTransforms=r}toMutation(e,t){return this.fieldMask!==null?new Jr(e,this.data,this.fieldMask,t,this.fieldTransforms):new To(e,this.data,t,this.fieldTransforms)}}class Pg{constructor(e,t,r){this.data=e,this.fieldMask=t,this.fieldTransforms=r}toMutation(e,t){return new Jr(e,this.data,this.fieldMask,t,this.fieldTransforms)}}function Cg(n){switch(n){case 0:case 2:case 1:return!0;case 3:case 4:return!1;default:throw ae(40011,{Ec:n})}}class Uu{constructor(e,t,r,i,s,a){this.settings=e,this.databaseId=t,this.serializer=r,this.ignoreUndefinedProperties=i,s===void 0&&this.Ac(),this.fieldTransforms=s||[],this.fieldMask=a||[]}get path(){return this.settings.path}get Ec(){return this.settings.Ec}Rc(e){return new Uu(Object.assign(Object.assign({},this.settings),e),this.databaseId,this.serializer,this.ignoreUndefinedProperties,this.fieldTransforms,this.fieldMask)}Vc(e){var t;const r=(t=this.path)===null||t===void 0?void 0:t.child(e),i=this.Rc({path:r,mc:!1});return i.fc(e),i}gc(e){var t;const r=(t=this.path)===null||t===void 0?void 0:t.child(e),i=this.Rc({path:r,mc:!1});return i.Ac(),i}yc(e){return this.Rc({path:void 0,mc:!0})}wc(e){return Za(e,this.settings.methodName,this.settings.Sc||!1,this.path,this.settings.bc)}contains(e){return this.fieldMask.find((t=>e.isPrefixOf(t)))!==void 0||this.fieldTransforms.find((t=>e.isPrefixOf(t.field)))!==void 0}Ac(){if(this.path)for(let e=0;e<this.path.length;e++)this.fc(this.path.get(e))}fc(e){if(e.length===0)throw this.wc("Document fields must not be empty");if(Cg(this.Ec)&&qI.test(e))throw this.wc('Document fields cannot begin and end with "__"')}}class zI{constructor(e,t,r){this.databaseId=e,this.ignoreUndefinedProperties=t,this.serializer=r||wc(e)}Dc(e,t,r,i=!1){return new Uu({Ec:e,methodName:t,bc:r,path:zt.emptyPath(),mc:!1,Sc:i},this.databaseId,this.serializer,this.ignoreUndefinedProperties)}}function Pc(n){const e=n._freezeSettings(),t=wc(n._databaseId);return new zI(n._databaseId,!!e.ignoreUndefinedProperties,t)}function kg(n,e,t,r,i,s={}){const a=n.Dc(s.merge||s.mergeFields?2:0,e,t,i);qu("Data must be an object, but it was:",a,r);const c=Dg(r,a);let u,d;if(s.merge)u=new bn(a.fieldMask),d=a.fieldTransforms;else if(s.mergeFields){const f=[];for(const g of s.mergeFields){const m=$l(e,g,t);if(!a.contains(m))throw new j(D.INVALID_ARGUMENT,`Field '${m}' is specified in your field mask but missing from your input data.`);Ng(f,m)||f.push(m)}u=new bn(f),d=a.fieldTransforms.filter((g=>u.covers(g.field)))}else u=null,d=a.fieldTransforms;return new $I(new vn(c),u,d)}class Cc extends Rc{_toFieldTransform(e){if(e.Ec!==2)throw e.Ec===1?e.wc(`${this._methodName}() can only appear at the top level of your update data`):e.wc(`${this._methodName}() cannot be used with set() unless you pass {merge:true}`);return e.fieldMask.push(e.path),null}isEqual(e){return e instanceof Cc}}class Bu extends Rc{_toFieldTransform(e){return new MT(e.path,new uo)}isEqual(e){return e instanceof Bu}}function jI(n,e,t,r){const i=n.Dc(1,e,t);qu("Data must be an object, but it was:",i,r);const s=[],a=vn.empty();Xr(r,((u,d)=>{const f=$u(e,u,t);d=Ot(d);const g=i.gc(f);if(d instanceof Cc)s.push(f);else{const m=bo(d,g);m!=null&&(s.push(f),a.set(f,m))}}));const c=new bn(s);return new Pg(a,c,i.fieldTransforms)}function HI(n,e,t,r,i,s){const a=n.Dc(1,e,t),c=[$l(e,r,t)],u=[i];if(s.length%2!=0)throw new j(D.INVALID_ARGUMENT,`Function ${e}() needs to be called with an even number of arguments that alternate between field names and values.`);for(let m=0;m<s.length;m+=2)c.push($l(e,s[m])),u.push(s[m+1]);const d=[],f=vn.empty();for(let m=c.length-1;m>=0;--m)if(!Ng(d,c[m])){const E=c[m];let R=u[m];R=Ot(R);const N=a.gc(E);if(R instanceof Cc)d.push(E);else{const k=bo(R,N);k!=null&&(d.push(E),f.set(E,k))}}const g=new bn(d);return new Pg(f,g,a.fieldTransforms)}function WI(n,e,t,r=!1){return bo(t,n.Dc(r?4:3,e))}function bo(n,e){if(xg(n=Ot(n)))return qu("Unsupported field value:",e,n),Dg(n,e);if(n instanceof Rc)return(function(r,i){if(!Cg(i.Ec))throw i.wc(`${r._methodName}() can only be used with update() and set()`);if(!i.path)throw i.wc(`${r._methodName}() is not currently supported inside arrays`);const s=r._toFieldTransform(i);s&&i.fieldTransforms.push(s)})(n,e),null;if(n===void 0&&e.ignoreUndefinedProperties)return null;if(e.path&&e.fieldMask.push(e.path),n instanceof Array){if(e.settings.mc&&e.Ec!==4)throw e.wc("Nested arrays are not supported");return(function(r,i){const s=[];let a=0;for(const c of r){let u=bo(c,i.yc(a));u==null&&(u={nullValue:"NULL_VALUE"}),s.push(u),a++}return{arrayValue:{values:s}}})(n,e)}return(function(r,i){if((r=Ot(r))===null)return{nullValue:"NULL_VALUE"};if(typeof r=="number")return DT(i.serializer,r);if(typeof r=="boolean")return{booleanValue:r};if(typeof r=="string")return{stringValue:r};if(r instanceof Date){const s=st.fromDate(r);return{timestampValue:Qa(i.serializer,s)}}if(r instanceof st){const s=new st(r.seconds,1e3*Math.floor(r.nanoseconds/1e3));return{timestampValue:Qa(i.serializer,s)}}if(r instanceof tr)return{geoPointValue:{latitude:r.latitude,longitude:r.longitude}};if(r instanceof kn)return{bytesValue:Xm(i.serializer,r._byteString)};if(r instanceof _t){const s=i.databaseId,a=r.firestore._databaseId;if(!a.isEqual(s))throw i.wc(`Document reference is for database ${a.projectId}/${a.database} but should be for database ${s.projectId}/${s.database}`);return{referenceValue:bu(r.firestore._databaseId||i.databaseId,r._key.path)}}if(r instanceof nr)return(function(a,c){return{mapValue:{fields:{[Sm]:{stringValue:Rm},[Ha]:{arrayValue:{values:a.toArray().map((d=>{if(typeof d!="number")throw c.wc("VectorValues must only contain numeric values.");return Tu(c.serializer,d)}))}}}}}})(r,i);throw i.wc(`Unsupported field value: ${fc(r)}`)})(n,e)}function Dg(n,e){const t={};return Em(n)?e.path&&e.path.length>0&&e.fieldMask.push(e.path):Xr(n,((r,i)=>{const s=bo(i,e.Vc(r));s!=null&&(t[r]=s)})),{mapValue:{fields:t}}}function xg(n){return!(typeof n!="object"||n===null||n instanceof Array||n instanceof Date||n instanceof st||n instanceof tr||n instanceof kn||n instanceof _t||n instanceof Rc||n instanceof nr)}function qu(n,e,t){if(!xg(t)||!_m(t)){const r=fc(t);throw r==="an object"?e.wc(n+" a custom object"):e.wc(n+" "+r)}}function $l(n,e,t){if((e=Ot(e))instanceof Sc)return e._internalPath;if(typeof e=="string")return $u(n,e);throw Za("Field path arguments must be of type string or ",n,!1,void 0,t)}const GI=new RegExp("[~\\*/\\[\\]]");function $u(n,e,t){if(e.search(GI)>=0)throw Za(`Invalid field path (${e}). Paths must not contain '~', '*', '/', '[', or ']'`,n,!1,void 0,t);try{return new Sc(...e.split("."))._internalPath}catch{throw Za(`Invalid field path (${e}). Paths must not be empty, begin with '.', end with '.', or contain '..'`,n,!1,void 0,t)}}function Za(n,e,t,r,i){const s=r&&!r.isEmpty(),a=i!==void 0;let c=`Function ${e}() called with invalid data`;t&&(c+=" (via `toFirestore()`)"),c+=". ";let u="";return(s||a)&&(u+=" (found",s&&(u+=` in field ${r}`),a&&(u+=` in document ${i}`),u+=")"),new j(D.INVALID_ARGUMENT,c+n+u)}function Ng(n,e){return n.some((t=>t.isEqual(e)))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Mg{constructor(e,t,r,i,s){this._firestore=e,this._userDataWriter=t,this._key=r,this._document=i,this._converter=s}get id(){return this._key.path.lastSegment()}get ref(){return new _t(this._firestore,this._converter,this._key)}exists(){return this._document!==null}data(){if(this._document){if(this._converter){const e=new KI(this._firestore,this._userDataWriter,this._key,this._document,null);return this._converter.fromFirestore(e)}return this._userDataWriter.convertValue(this._document.data.value)}}get(e){if(this._document){const t=this._document.data.field(zu("DocumentSnapshot.get",e));if(t!==null)return this._userDataWriter.convertValue(t)}}}class KI extends Mg{data(){return super.data()}}function zu(n,e){return typeof e=="string"?$u(n,e):e instanceof Sc?e._internalPath:e._delegate._internalPath}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function QI(n){if(n.limitType==="L"&&n.explicitOrderBy.length===0)throw new j(D.UNIMPLEMENTED,"limitToLast() queries require specifying at least one orderBy() clause")}class ju{}class YI extends ju{}function sl(n,e,...t){let r=[];e instanceof ju&&r.push(e),r=r.concat(t),(function(s){const a=s.filter((u=>u instanceof Hu)).length,c=s.filter((u=>u instanceof kc)).length;if(a>1||a>0&&c>0)throw new j(D.INVALID_ARGUMENT,"InvalidQuery. When using composite filters, you cannot use more than one filter at the top level. Consider nesting the multiple filters within an `and(...)` statement. For example: change `query(query, where(...), or(...))` to `query(query, and(where(...), or(...)))`.")})(r);for(const i of r)n=i._apply(n);return n}class kc extends YI{constructor(e,t,r){super(),this._field=e,this._op=t,this._value=r,this.type="where"}static _create(e,t,r){return new kc(e,t,r)}_apply(e){const t=this._parse(e);return Vg(e._query,t),new gs(e.firestore,e.converter,Dl(e._query,t))}_parse(e){const t=Pc(e.firestore);return(function(s,a,c,u,d,f,g){let m;if(d.isKeyField()){if(f==="array-contains"||f==="array-contains-any")throw new j(D.INVALID_ARGUMENT,`Invalid Query. You can't perform '${f}' queries on documentId().`);if(f==="in"||f==="not-in"){kf(g,f);const R=[];for(const N of g)R.push(Cf(u,s,N));m={arrayValue:{values:R}}}else m=Cf(u,s,g)}else f!=="in"&&f!=="not-in"&&f!=="array-contains-any"||kf(g,f),m=WI(c,a,g,f==="in"||f==="not-in");return At.create(d,f,m)})(e._query,"where",t,e.firestore._databaseId,this._field,this._op,this._value)}}function XI(n,e,t){const r=e,i=zu("where",n);return kc._create(i,r,t)}class Hu extends ju{constructor(e,t){super(),this.type=e,this._queryConstraints=t}static _create(e,t){return new Hu(e,t)}_parse(e){const t=this._queryConstraints.map((r=>r._parse(e))).filter((r=>r.getFilters().length>0));return t.length===1?t[0]:$n.create(t,this._getOperator())}_apply(e){const t=this._parse(e);return t.getFilters().length===0?e:((function(i,s){let a=i;const c=s.getFlattenedFilters();for(const u of c)Vg(a,u),a=Dl(a,u)})(e._query,t),new gs(e.firestore,e.converter,Dl(e._query,t)))}_getQueryConstraints(){return this._queryConstraints}_getOperator(){return this.type==="and"?"and":"or"}}function Cf(n,e,t){if(typeof(t=Ot(t))=="string"){if(t==="")throw new j(D.INVALID_ARGUMENT,"Invalid query. When querying with documentId(), you must provide a valid document ID, but it was an empty string.");if(!Vm(e)&&t.indexOf("/")!==-1)throw new j(D.INVALID_ARGUMENT,`Invalid query. When querying a collection by documentId(), you must provide a plain document ID, but '${t}' contains a '/' character.`);const r=e.path.child(tt.fromString(t));if(!re.isDocumentKey(r))throw new j(D.INVALID_ARGUMENT,`Invalid query. When querying a collection group by documentId(), the value provided must result in a valid document path, but '${r}' is not because it has an odd number of segments (${r.length}).`);return zd(n,new re(r))}if(t instanceof _t)return zd(n,t._key);throw new j(D.INVALID_ARGUMENT,`Invalid query. When querying with documentId(), you must provide a valid string or a DocumentReference, but it was: ${fc(t)}.`)}function kf(n,e){if(!Array.isArray(n)||n.length===0)throw new j(D.INVALID_ARGUMENT,`Invalid Query. A non-empty array is required for '${e.toString()}' filters.`)}function Vg(n,e){const t=(function(i,s){for(const a of i)for(const c of a.getFlattenedFilters())if(s.indexOf(c.op)>=0)return c.op;return null})(n.filters,(function(i){switch(i){case"!=":return["!=","not-in"];case"array-contains-any":case"in":return["not-in"];case"not-in":return["array-contains-any","in","not-in","!="];default:return[]}})(e.op));if(t!==null)throw t===e.op?new j(D.INVALID_ARGUMENT,`Invalid query. You cannot use more than one '${e.op.toString()}' filter.`):new j(D.INVALID_ARGUMENT,`Invalid query. You cannot use '${e.op.toString()}' filters with '${t.toString()}' filters.`)}class JI{convertValue(e,t="none"){switch(Kr(e)){case 0:return null;case 1:return e.booleanValue;case 2:return gt(e.integerValue||e.doubleValue);case 3:return this.convertTimestamp(e.timestampValue);case 4:return this.convertServerTimestamp(e,t);case 5:return e.stringValue;case 6:return this.convertBytes(Gr(e.bytesValue));case 7:return this.convertReference(e.referenceValue);case 8:return this.convertGeoPoint(e.geoPointValue);case 9:return this.convertArray(e.arrayValue,t);case 11:return this.convertObject(e.mapValue,t);case 10:return this.convertVectorValue(e.mapValue);default:throw ae(62114,{value:e})}}convertObject(e,t){return this.convertObjectMap(e.fields,t)}convertObjectMap(e,t="none"){const r={};return Xr(e,((i,s)=>{r[i]=this.convertValue(s,t)})),r}convertVectorValue(e){var t,r,i;const s=(i=(r=(t=e.fields)===null||t===void 0?void 0:t[Ha].arrayValue)===null||r===void 0?void 0:r.values)===null||i===void 0?void 0:i.map((a=>gt(a.doubleValue)));return new nr(s)}convertGeoPoint(e){return new tr(gt(e.latitude),gt(e.longitude))}convertArray(e,t){return(e.values||[]).map((r=>this.convertValue(r,t)))}convertServerTimestamp(e,t){switch(t){case"previous":const r=gc(e);return r==null?null:this.convertValue(r,t);case"estimate":return this.convertTimestamp(ao(e));default:return null}}convertTimestamp(e){const t=Wr(e);return new st(t.seconds,t.nanos)}convertDocumentKey(e,t){const r=tt.fromString(e);Be(rg(r),9688,{name:e});const i=new co(r.get(1),r.get(3)),s=new re(r.popFirst(5));return i.isEqual(t)||Er(`Document ${s} contains a document reference within a different database (${i.projectId}/${i.database}) which is not supported. It will be treated as a reference in the current database (${t.projectId}/${t.database}) instead.`),s}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Og(n,e,t){let r;return r=n?n.toFirestore(e):e,r}class Fs{constructor(e,t){this.hasPendingWrites=e,this.fromCache=t}isEqual(e){return this.hasPendingWrites===e.hasPendingWrites&&this.fromCache===e.fromCache}}class pi extends Mg{constructor(e,t,r,i,s,a){super(e,t,r,i,a),this._firestore=e,this._firestoreImpl=e,this.metadata=s}exists(){return super.exists()}data(e={}){if(this._document){if(this._converter){const t=new ba(this._firestore,this._userDataWriter,this._key,this._document,this.metadata,null);return this._converter.fromFirestore(t,e)}return this._userDataWriter.convertValue(this._document.data.value,e.serverTimestamps)}}get(e,t={}){if(this._document){const r=this._document.data.field(zu("DocumentSnapshot.get",e));if(r!==null)return this._userDataWriter.convertValue(r,t.serverTimestamps)}}toJSON(){if(this.metadata.hasPendingWrites)throw new j(D.FAILED_PRECONDITION,"DocumentSnapshot.toJSON() attempted to serialize a document with pending writes. Await waitForPendingWrites() before invoking toJSON().");const e=this._document,t={};return t.type=pi._jsonSchemaVersion,t.bundle="",t.bundleSource="DocumentSnapshot",t.bundleName=this._key.toString(),!e||!e.isValidDocument()||!e.isFoundDocument()?t:(this._userDataWriter.convertObjectMap(e.data.value.mapValue.fields,"previous"),t.bundle=(this._firestore,this.ref.path,"NOT SUPPORTED"),t)}}pi._jsonSchemaVersion="firestore/documentSnapshot/1.0",pi._jsonSchema={type:bt("string",pi._jsonSchemaVersion),bundleSource:bt("string","DocumentSnapshot"),bundleName:bt("string"),bundle:bt("string")};class ba extends pi{data(e={}){return super.data(e)}}class Xi{constructor(e,t,r,i){this._firestore=e,this._userDataWriter=t,this._snapshot=i,this.metadata=new Fs(i.hasPendingWrites,i.fromCache),this.query=r}get docs(){const e=[];return this.forEach((t=>e.push(t))),e}get size(){return this._snapshot.docs.size}get empty(){return this.size===0}forEach(e,t){this._snapshot.docs.forEach((r=>{e.call(t,new ba(this._firestore,this._userDataWriter,r.key,r,new Fs(this._snapshot.mutatedKeys.has(r.key),this._snapshot.fromCache),this.query.converter))}))}docChanges(e={}){const t=!!e.includeMetadataChanges;if(t&&this._snapshot.excludesMetadataChanges)throw new j(D.INVALID_ARGUMENT,"To include metadata changes with your document changes, you must also pass { includeMetadataChanges:true } to onSnapshot().");return this._cachedChanges&&this._cachedChangesIncludeMetadataChanges===t||(this._cachedChanges=(function(i,s){if(i._snapshot.oldDocs.isEmpty()){let a=0;return i._snapshot.docChanges.map((c=>{const u=new ba(i._firestore,i._userDataWriter,c.doc.key,c.doc,new Fs(i._snapshot.mutatedKeys.has(c.doc.key),i._snapshot.fromCache),i.query.converter);return c.doc,{type:"added",doc:u,oldIndex:-1,newIndex:a++}}))}{let a=i._snapshot.oldDocs;return i._snapshot.docChanges.filter((c=>s||c.type!==3)).map((c=>{const u=new ba(i._firestore,i._userDataWriter,c.doc.key,c.doc,new Fs(i._snapshot.mutatedKeys.has(c.doc.key),i._snapshot.fromCache),i.query.converter);let d=-1,f=-1;return c.type!==0&&(d=a.indexOf(c.doc.key),a=a.delete(c.doc.key)),c.type!==1&&(a=a.add(c.doc),f=a.indexOf(c.doc.key)),{type:ZI(c.type),doc:u,oldIndex:d,newIndex:f}}))}})(this,t),this._cachedChangesIncludeMetadataChanges=t),this._cachedChanges}toJSON(){if(this.metadata.hasPendingWrites)throw new j(D.FAILED_PRECONDITION,"QuerySnapshot.toJSON() attempted to serialize a document with pending writes. Await waitForPendingWrites() before invoking toJSON().");const e={};e.type=Xi._jsonSchemaVersion,e.bundleSource="QuerySnapshot",e.bundleName=pu.newId(),this._firestore._databaseId.database,this._firestore._databaseId.projectId;const t=[],r=[],i=[];return this.docs.forEach((s=>{s._document!==null&&(t.push(s._document),r.push(this._userDataWriter.convertObjectMap(s._document.data.value.mapValue.fields,"previous")),i.push(s.ref.path))})),e.bundle=(this._firestore,this.query._query,e.bundleName,"NOT SUPPORTED"),e}}function ZI(n){switch(n){case 0:return"added";case 2:case 3:return"modified";case 1:return"removed";default:return ae(61501,{type:n})}}Xi._jsonSchemaVersion="firestore/querySnapshot/1.0",Xi._jsonSchema={type:bt("string",Xi._jsonSchemaVersion),bundleSource:bt("string","QuerySnapshot"),bundleName:bt("string"),bundle:bt("string")};class Lg extends JI{constructor(e){super(),this.firestore=e}convertBytes(e){return new kn(e)}convertReference(e){const t=this.convertDocumentKey(e,this.firestore._databaseId);return new _t(this.firestore,null,t)}}function eA(n,e,t){n=Jn(n,_t);const r=Jn(n.firestore,Ai),i=Og(n.converter,e);return Dc(r,[kg(Pc(r),"setDoc",n._key,i,n.converter!==null,t).toMutation(n._key,xn.none())])}function tA(n,e,t,...r){n=Jn(n,_t);const i=Jn(n.firestore,Ai),s=Pc(i);let a;return a=typeof(e=Ot(e))=="string"||e instanceof Sc?HI(s,"updateDoc",n._key,e,t,r):jI(s,"updateDoc",n._key,e),Dc(i,[a.toMutation(n._key,xn.exists(!0))])}function Df(n){return Dc(Jn(n.firestore,Ai),[new wu(n._key,xn.none())])}function nA(n,e){const t=Jn(n.firestore,Ai),r=Ls(n),i=Og(n.converter,e);return Dc(t,[kg(Pc(n.firestore),"addDoc",r._key,i,n.converter!==null,{}).toMutation(r._key,xn.exists(!1))]).then((()=>r))}function ol(n,...e){var t,r,i;n=Ot(n);let s={includeMetadataChanges:!1,source:"default"},a=0;typeof e[a]!="object"||Pf(e[a])||(s=e[a++]);const c={includeMetadataChanges:s.includeMetadataChanges,source:s.source};if(Pf(e[a])){const g=e[a];e[a]=(t=g.next)===null||t===void 0?void 0:t.bind(g),e[a+1]=(r=g.error)===null||r===void 0?void 0:r.bind(g),e[a+2]=(i=g.complete)===null||i===void 0?void 0:i.bind(g)}let u,d,f;if(n instanceof _t)d=Jn(n.firestore,Ai),f=Eu(n._key.path),u={next:g=>{e[a]&&e[a](rA(d,n,g))},error:e[a+1],complete:e[a+2]};else{const g=Jn(n,gs);d=Jn(g.firestore,Ai),f=g._query;const m=new Lg(d);u={next:E=>{e[a]&&e[a](new Xi(d,m,g,E))},error:e[a+1],complete:e[a+2]},QI(n._query)}return(function(m,E,R,N){const k=new MI(N),K=new mI(E,k,R);return m.asyncQueue.enqueueAndForget((async()=>hI(await Tf(m),K))),()=>{k.Ou(),m.asyncQueue.enqueueAndForget((async()=>dI(await Tf(m),K)))}})(Rg(d),f,c,u)}function Dc(n,e){return(function(r,i){const s=new fi;return r.asyncQueue.enqueueAndForget((async()=>bI(await LI(r),i,s))),s.promise})(Rg(n),e)}function rA(n,e,t){const r=t.docs.get(e._key),i=new Lg(n);return new pi(n,i,e._key,r,new Fs(t.hasPendingWrites,t.fromCache),e.converter)}function ec(){return new Bu("serverTimestamp")}(function(e,t=!0){(function(i){ds=i})(us),ts(new Ei("firestore",((r,{instanceIdentifier:i,options:s})=>{const a=r.getProvider("app").getImmediate(),c=new Ai(new jE(r.getProvider("auth-internal")),new GE(a,r.getProvider("app-check-internal")),(function(d,f){if(!Object.prototype.hasOwnProperty.apply(d.options,["projectId"]))throw new j(D.INVALID_ARGUMENT,'"projectId" not provided in firebase.initializeApp.');return new co(d.options.projectId,f)})(a,i),a);return s=Object.assign({useFetchStreams:t},s),c._setSettings(s),c}),"PUBLIC").setMultipleInstances(!0)),Ur(Cd,kd,e),Ur(Cd,kd,"esm2017")})();const iA="AIzaSyCy6vNOUzTARRG3xI2VEBp3eIb807bZYV8",sA="1:496265021952:web:aedf743e8587e28f5226e5",oA="symmetric-connection-lm2sj.firebaseapp.com",aA="496265021952",cA="symmetric-connection-lm2sj",lA="496265021952",uA="symmetric-connection-lm2sj.firebasestorage.app",hA="2",dA="arthur-solaris-db",Fg={apiKey:iA,appId:sA,authDomain:oA,messagingSenderId:aA,projectId:cA,projectNumber:lA,storageBucket:uA,version:hA,firestoreDatabaseId:dA},fA="arthur@arthur-solaris.com",Ug=Pp(Fg),Mr=UI(Ug,Fg.firestoreDatabaseId),cs=BE(Ug),Ji=Object.freeze({CREATE:"create",UPDATE:"update",DELETE:"delete",LIST:"list",GET:"get",WRITE:"write"});function Zi(n,e,t){var s;const r=cs.currentUser,i={error:n instanceof Error?n.message:String(n),operationType:e,path:t,authInfo:{userId:(r==null?void 0:r.uid)??null,email:(r==null?void 0:r.email)??null,emailVerified:(r==null?void 0:r.emailVerified)??null,isAnonymous:(r==null?void 0:r.isAnonymous)??null,tenantId:(r==null?void 0:r.tenantId)??null,providerInfo:((s=r==null?void 0:r.providerData)==null?void 0:s.map(a=>({providerId:a.providerId,email:a.email})))||[]}};throw console.error("Firestore Error:",JSON.stringify(i)),new Error(JSON.stringify(i))}function So(n){return!!(n&&n.emailVerified&&typeof n.email=="string"&&n.email.toLowerCase()===fA)}function pA(){const n=new URL(window.location.href);return n.hostname==="127.0.0.1"&&(n.hostname="localhost"),n.toString()}function mA(){try{return window.self!==window.top}catch{return!0}}async function Bg(){const n=new URL(window.location.href);if(n.hostname==="127.0.0.1")return n.hostname="localhost",window.location.replace(n.toString()),null;const e=new dr;return e.setCustomParameters({prompt:"select_account"}),(await Q0(cs,e)).user}async function gA(){await C0(cs)}const Un={brandName:"ARTHUR SOLARIS",brandZh:"亞瑟昭策",contactEmail:"arthur@arthur-solaris.com",web3formsKey:"894acf62-e78b-4ebe-833a-91c45e189c3a",gaMeasurementId:"G-8CMJX2QJDX",defaultLang:"zh"};function Ro(n,e={}){try{typeof window.gtag=="function"&&window.gtag("event",n,e)}catch{}}const yA=["合夥評估","關鍵用人","投資時機","家族傳承","年度幕僚","奇門遁甲盤局"],tc=["pending","approved","scheduled","archived"],mi={zh:{"meta.title":"ARTHUR SOLARIS 亞瑟昭策 — 商業決策與戰略命理諮詢","meta.desc":"專為企業主、創業者與高淨值家庭打造的商業決策與戰略諮詢。整合紫微斗數、八字四柱、西洋占星與奇門遁甲，在財務報表之外，看見局勢與人性的底牌。","a11y.skip":"跳至主要內容","nav.method":"方法論","nav.tools":"命理工具","nav.founder":"主理人","nav.services":"服務階梯","nav.cases":"匿名實例","nav.journal":"命理專欄","nav.apply":"申請諮詢","nav.signIn":"Google 登入","nav.signOut":"登出","nav.desk":"主理人工作台","hero.eyebrow":"ARTHUR SOLARIS · STRATEGY &amp; METAPHYSICS ADVISORY","hero.title":"在財務報表之外，<br class='br-desktop' />看見局勢與人性的底牌。","hero.subtitle":"專為企業主、創業者與高淨值家庭打造的商業決策與戰略諮詢。<br class='br-desktop' />結合紫微斗數、八字四柱、西洋占星與奇門遁甲，我們不預測宿命，只提供進退的座標。","hero.ctaPrimary":"提交諮詢申請","hero.ctaSecondary":"探索四大系統","hero.trust1":"僅接受預約制","hero.trust2":"全案嚴格保密 (NDA)","hero.trust3":"先審核・後付費・再交付","method.heading":"核心方法論","method.desc":"捨棄模糊的吉凶暗示，以結構化模型交叉驗證人、時、局三個維度，將東方智慧與星象結構轉譯為可執行的現代商業決策座標。","method.c1.num":"壹","method.c1.title":"人的底牌","method.c1.sub":"組織與合夥評估","method.c1.body":"交叉驗證八字四柱、紫微斗數與西洋占星模型，量化合夥人與高管的風險邊界、執行慣性與權力配置。","method.c2.num":"貳","method.c2.title":"時的週期","method.c2.sub":"投資與擴張節奏","method.c2.body":"結合大運流年、宮位引動、行星推運與奇門時空盤局，判定當前階段屬於「重裝進攻、輕裝試錯，或現金為王」。","method.c3.num":"參","method.c3.title":"局的解法","method.c3.sub":"可執行決策選項","method.c3.body":"拒絕模糊的吉凶暗示。每一次交付皆包含具體的「風險排除清單」、「奇門方位時機」與「替代執行方案」。","tools.heading":"核心解析工具","tools.desc":"單一系統容易出現盲點。我們將東方「紫微斗數」、「八字四柱」、「奇門遁甲」與西方「西洋占星」並列交叉比對，透過四套嚴謹的座標系統，還原決策者最真實的資源、慣性、週期與破局方位。","tools.t1.tags":"宮位・星曜・四化","tools.t1.title":"紫微斗數","tools.t1.sub":"Zi Wei Dou Shu","tools.t1.body":"源於中國古代帝王之學的星命佈局系統。以十二宮位刻畫人生的不同場域（命宮、財帛、官祿、遷移、夫妻、子女），擅長精準拆解<strong>人際關係、合夥權力結構、外緣機會與心理動機</strong>。","tools.t1.p1":"剖析合夥人、核心高管與家族成員之真實意圖","tools.t1.p2":"鎖定化祿、化權、化科、化忌之能量流向與風險點","tools.t2.tags":"陰陽・五行・干支","tools.t2.title":"八字四柱","tools.t2.sub":"BaZi / Four Pillars","tools.t2.body":"以年、月、日、時四柱干支建構的五行能量模型。如同企業的「底層資產負債表與宏觀氣候預報」，擅長判斷<strong>先天格局量級、抗壓韌性、財務承載力與十年大運的順逆起伏</strong>。","tools.t2.p1":"校準大運與流年節奏：何時擴張進攻、何時收斂守成","tools.t2.p2":"辨識個人資源結構、財庫厚薄與最適產業賽道","tools.t3.tags":"行星・相位・推運","tools.t3.title":"西洋占星","tools.t3.sub":"Western Astrology","tools.t3.body":"透過黃道十二宮、十大行星與幾何相位，精細描繪人類的<strong>潛意識驅力、內在安全感需求與溝通決策盲點</strong>。與東方命理互補，讓分析既有結構的厚度，也有心理層面的深度。","tools.t3.p1":"釐清決策者內在衝突（理性目標與潛意識需求之拉扯）","tools.t3.p2":"搭配行運（Transit）追蹤關鍵月份的壓力與轉機窗口","tools.t4.tags":"九星・九宮・八門・八神","tools.t4.title":"奇門遁甲","tools.t4.sub":"Qi Men Dun Jia","tools.t4.body":"承襲古代帝王兵法與時空佈局之學，是少數能將「推演」直接轉化為「行動方位與時機」的實戰系統。統合<strong>九星（天時）、九宮（地利）、八門（人和）、八神（神助）</strong>與三奇六儀生剋制化，全面校準<strong>財運、事業、感情、健康與貴人運</strong>的氣場結構，在關鍵節點順勢借力、化阻為助。","tools.t4.p1":"鎖定關鍵談判、簽約、投資與破局之有利方位與精準時辰","tools.t4.p2":"透過「年盤為體、月盤為用」四層盤局，兼顧長期穩健基底與階段爆發","tools.t4.p3":"堅持「命局合參」：結合個人本命盤與大運喜忌量身定局，有別於坊間單獨套用的公版奇門改運","tools.s1.cap":"三方四正結構圖","tools.s2.cap":"五行能量與大運節律","tools.s3.cap":"黃道幾何相位推運","tools.s4.cap":"奇門九宮時空佈局","tools.ziweiHint":"懸停或點擊十二宮啟動三方四正","tools.baziExpand":"進攻","tools.baziPivot":"收斂","tools.baziPreserve":"守成","tools.astroHint":"滑動或點擊星盤推演即時相位","tools.qimenYear":"年盤","tools.qimenMonth":"月盤","tools.qimenDay":"日盤","tools.qimenHour":"時盤","tools.disclaimer":"圖形為方法論示意，並非實際命盤。命理屬結構化詮釋工具，用於輔助決策視角校準，不替代財務、法律或人事專業判斷。","hud.stage1":"01 / 觀象初啟","hud.stage2":"02 / 三才星軌","hud.stage3":"03 / 局勢座標","hud.tab1":"01 觀象","hud.tab2":"02 星軌","hud.tab3":"03 座標","hud.ariaReplay":"重播星象動畫","hud.ariaPause":"暫停或播放星象動畫","faq.heading":"委託前常見疑問","faq.q1":"沒有準確的出生時辰，也能進行分析嗎？","faq.a1":"可以。我們會先透過「八字三柱＋西洋占星行星結構」建立基準座標，若案件需要紫微斗數定盤，則會在初步訪談中以過去 3 至 5 個關鍵人生與事業轉折事件進行反推定盤校準。","faq.q2":"諮詢簡報會議是線上視訊，還是實體面對面？","faq.a2":"兩者皆可。多數跨國企業主與外縣市客戶選擇加密線上視訊會議（方便同步檢視結構圖表與錄影存查）；若為台灣本島的家族傳承會議或年度幕僚客戶，亦可另行預約私密實體會議空間。","faq.q3":"雙方保密協議（NDA）如何確保敏感商業資訊不外流？","faq.a3":"案件確認承接後，在您提供任何合夥人姓名、公司財務或家族細節之前，雙方即正式簽署書面雙向保密協議。所有交付報告僅供委託人本人使用，結案後可依要求銷毀原始生辰資料。","faq.q4":"為什麼採「先審核、後付費」制？審核重點是什麼？","faq.a4":"我們只在確認能為您的處境帶來具體決策價值時才接案。48 小時初審主要評估問題是否清晰、決策時程是否充裕以及當月研究名額是否足夠；若認為透過財務或法務顧問更能直接解決，我們會坦白告知，絕不勉強收費。","founder.name":"Arthur","founder.role":"創辦人暨策略命理顧問","founder.cred1":"白手起家創辦運動用品亞洲區代理商","founder.cred2":"塑膠工業第二代接班者","founder.cred3":"紫微斗數・八字四柱・西洋占星・奇門遁甲 跨系統研究","founder.p1":"白手起家創辦運動用品亞洲區代理商，亦為塑膠工業第二代接班者。橫跨國際品牌代理、銷售服務、傳統製造業轉型、經營管理與財務規劃，並長期深研紫微斗數、八字四柱、西洋占星與奇門遁甲系統的實戰派顧問。","founder.p2":"並非因為人生一帆風順才走入命理——恰恰相反，正是在商場與人生裡經歷過多次起伏、站上過高峰也走過幽微低谷之後，Arthur 才真正懂得慢下來，去窺探生命與命理背後的巧妙。他逐漸明白，許多讓人夜裡輾轉難眠的卡關與轉折，往往不是你不夠努力，而是還沒看清自己此刻所處的週期與位置。","founder.p3":"如今，他把親身走過的路與跨國實業的體悟，沉澱為一套安靜而清晰的方法。他不談冰冷的報表，也不給空泛的安慰，而是將東方時間哲學與西方星象結構分析，轉譯成貼近現實的風險評估與時機座標。對 Arthur 而言，命理最珍貴的價值從來不是預測吉凶，而是陪你「校準位置與時機」——讓每一位正面臨重要轉型的企業主、二代接班人與決策者，少走一段冤枉路，心裡更踏實，更有底氣地邁出下一步。","founder.quote":"「以理入命，見局而行。」","services.heading":"服務階梯","services.desc":"全案採零庫存預付制。審核通過後以訂金鎖定專屬研究與會議時段，確保每一份報告皆獲最高層級的保密與深度推演。","services.badge":"預付制・嚴格限量接案","services.label.fit":"適用情境","services.label.deliver":"核心交付","services.cta":"申請此方案","services.ctaInvite":"提交幕僚申請","services.t1.title":"關鍵決策單案評估","services.t1.price":"NT$ 36,000 <span class='tier-price-unit'>起</span>","services.t1.fit":"重大合夥評估、關鍵職位用人、單一投資案風險排查。","services.t1.deliver":"書面《決策風險診斷書》＋ 90 分鐘深度簡報會議。","services.t2.tag":"家族首選","services.t2.title":"家族天賦與傳承藍圖","services.t2.price":"NT$ 58,000 <span class='tier-price-unit'>起</span>","services.t2.fit":"二代接班角色定位、家族企業分工、子女培養方向。","services.t2.deliver":"成員結構交叉報告 ＋ 角色配置圖表 ＋ 120 分鐘家族策略會議。","services.t3.title":"企業主年度決策幕僚","services.t3.price":"採申請與邀請制","services.t3.fit":"年營收達一定規模之企業主、連續創業者。","services.t3.deliver":"四季局勢推演簡報 ＋ 重大會議前風控確認 ＋ 私人決策陪跑。","qimen.heading":"奇門遁甲・四層盤局（體用兼備）","qimen.desc":"統合九星（天時）、九宮（地利）、八門（人和）、八神（神助）與三奇六儀生剋制化，從全年根本氣場到單一時辰破局，依決策尺度分層佈局，涵蓋財運、事業、感情、健康與貴人運。","qimen.bespoke.eyebrow":"BESPOKE NATAL INTEGRATION · 命局合參","qimen.bespoke.title":"結合個人命盤量身定局，而非坊間單獨奇門改運","qimen.bespoke.body":"坊間常見的單獨奇門改運，往往忽略了每個人先天的命格結構與五行喜忌——同一組吉方與時辰，對他人是順風助力，對您卻可能形成衝剋反耗。Arthur 堅持<strong>「以命為本、以局為用」</strong>，每一份奇門盤局皆先交叉校準您的<strong>個人本命盤</strong>（紫微斗數、八字四柱與當下大運），再依您的體質與目標量身定局，真正做到因人制宜、契合個人，借天時地利而不反噬。","qimen.cta":"申請此盤局","qimen.l1.role":"體・打底","qimen.l1.title":"年盤（年家奇門）","qimen.l1.price":"NT$ 12,000 <span class='tier-price-unit'>/ 年</span>","qimen.l1.body":"主掌全年根本氣場與結構底盤，預先穩固年度大局與抗風險根基。","qimen.l2.role":"用・增益","qimen.l2.title":"月盤（月家奇門）","qimen.l2.price":"NT$ 3,800 <span class='tier-price-unit'>/ 月</span>","qimen.l2.body":"主掌當月節氣流轉與階段機緣，精準放大當月財運、業績與貴人動能。","qimen.l3.role":"動・切入","qimen.l3.title":"日盤（日家奇門）","qimen.l3.price":"採事成收費制","qimen.l3.body":"鎖定單日吉方與短期行動切入點，適合關鍵拜訪、啟動與階段推進。","qimen.l4.role":"決・破局","qimen.l4.title":"時盤（時家奇門）","qimen.l4.price":"採事成收費制","qimen.l4.body":"精準鎖定單一時辰（兩小時）氣機窗口，專用於重大談判、簽約與關鍵破局。","qimen.pkg.badge":"年度體用專案 · 企業主首選","qimen.pkg.title":"全年月盤 贈 年盤乙次","qimen.pkg.desc":"一次預付全年 12 個月「月盤」（NT$ 45,600），即免費加贈「年盤」乙次（價值 NT$ 12,000）。一次佈建全年穩健底盤，並逐月順勢推進。","qimen.pkg.sub":"原價 NT$ 57,600 · 贈價值 NT$ 12,000 年盤","qimen.pkg.cta":"申請年度體用專案","qimen.pos.eyebrow":"ESSENCE &amp; APPLICATION","qimen.pos.title":"體用定位｜為何需先立體、再用攻","qimen.pos.body":"年盤為「體」（打底），月盤為「用」（增益）。若缺乏穩固基底便強攻單月，氣場容易失衡反耗；一般客戶建議先立<strong>年盤</strong>穩住根本，而業務開發、企業主與從商者，則以<strong>「全年月盤贈年盤」</strong>最能兼顧長期穩健與業績突破。","qimen.fee.eyebrow":"SUCCESS-BASED TERMS","qimen.fee.title":"事成收費原則（適用日盤、時盤）","qimen.fee.r1Label":"非涉及金錢獲利之事項","qimen.fee.r1Val":"NT$ 30,000 / 案","qimen.fee.r2Label":"涉及金錢獲利之事項","qimen.fee.r2Val":"實際獲利之 10%","qimen.fee.note":"委任前雙方皆先書面確認目標定義、結算基準與雙向保密協議（NDA）。","cases.heading":"匿名實戰紀錄","cases.desc":"基於嚴格保密協議，所有客戶身分與產業數據均經過脫敏處理，僅呈現真實商業情境中的診斷結構與實際結果。","cases.stat1":"潛在沉沒成本節省","cases.stat2":"平均縮短回收期","cases.stat2Unit":"個月","cases.stat3":"全案簽署 NDA","cases.filter.all":"全部 All","cases.filter.partnership":"合夥與投資","cases.filter.org":"用人與組織","cases.filter.family":"家族與傳承","cases.tag.partnership":"合夥與投資","cases.tag.org":"用人與組織","cases.tag.family":"家族與傳承","cases.label.situation":"背景與難題","cases.label.action":"關鍵診斷與處置","cases.label.outcome":"具體結果","cases.c1.client":"中部精密金屬加工廠二代","cases.c1.sit":"擬投入 NT$ 1,200 萬參與跨界新材料合資案，財報預測樂觀，但創辦人對對方核心團隊的決策節奏心存疑慮。","cases.c1.act":"交叉分析合夥方主導者的現金流慣性與風險偏好，識別出「擴張期激進、逆風期易失衡」的結構盲點，建議即時止損並取消出資。","cases.c1.out":"避開後續營運泥淖，將資金轉攻核心 CNC 產線自動化升級，節省約 80% 潛在沉沒成本。","cases.c2.client":"南部工業設備製造商","cases.c2.sit":"B2B 技術長與業務副總長期內耗，導致客製化設備交期頻繁延誤，中階工程主管接連提出離職。","cases.c2.act":"透過行為結構與職能配置交叉定位，將「前端規格確認與交期承諾」與「後端研發排程」權責徹底切分，設立單一協調窗口。","cases.c2.out":"兩季內關鍵專案交付準時率顯著提升，核心工程團隊離職率歸零。","cases.c3.client":"北部 SaaS 科技新創創辦人","cases.c3.sit":"在市場樂觀預期下，原擬舉債擴編 15 人研發與業務團隊，搶攻企業級市佔率。","cases.c3.act":"評估創辦人流年節奏與產業宏觀週期，判定進入防禦收斂期，建議放棄舉債擴編，改採「核心精簡＋輕裝外包＋現金為王」策略。","cases.c3.out":"保留關鍵現金水位，安然度過隨後 18 個月的產業融資寒冬與需求放緩。","cases.c4.client":"跨國進出口貿易商家族","cases.c4.sit":"兩名子女皆具備接班意願，但管理風格截然不同，在家族會議中多次就經營權與資源分配爆發衝突。","cases.c4.act":"依據雙方天賦強項與互動結構，重劃為「海外市場開發（攻）」與「財務供應鏈營運（守）」雙軌並行分工機制。","cases.c4.out":"化解接班僵局，於半年內平穩完成第一階段授權過渡與組織重整。","cases.c5.client":"連鎖醫療與美業品牌主理人","cases.c5.sit":"計劃砸重金開設第 4 家大型旗艦店，並擬引入外部財務股東共同分攤裝潢與租金成本。","cases.c5.act":"同步盤點新店選址動線方位與外部股東結構，發現早期股權稀釋風險過高，改採「直營輕型店＋分階段對賭入股」。","cases.c5.out":"保住品牌主導權並降低固定租金負擔，整體投資回收期縮短 6 個月。","cases.c6.client":"歐美供應鏈整合獨立顧問","cases.c6.sit":"同時推進 3 項高風險跨境資源案與長週期開發，個人精力與現金流遭高度分散，進度陷入僵局。","cases.c6.act":"評估各案對口人物可靠性與收款節奏，果斷篩選並砍除 2 項耗能、低回報且帳期模糊的合作案。","cases.c6.out":"將 100% 資源集中於確定性最高的主航道，成功鎖定穩定預付型長期客戶。","app.heading":"預約申請與審核流程","app.desc":"為維護分析深度，每月僅釋出有限名額。所有資訊僅供資格審核，不作任何商業外流。","app.step1":"填寫申請表","app.step2":"48小時內資格審核","app.step3":"預付訂金鎖定時段","app.step4":"交付報告與會議","form.guestHint":"送出申請時將透過 Google 帳號進行保密身分驗證，讓您可隨時追蹤審核進度。","form.signedInAs":"目前驗證帳號：","form.name":"姓名 / 稱呼 *","form.company":"公司名稱與職稱 *","form.email":"聯絡信箱 *","form.type":"決策類型 *","form.ph.name":"王先生 / Alex Wang","form.ph.company":"例如：XX 精密工業 總經理","form.ph.email":"name@company.com","form.ph.msg":"請簡述您目前面臨的核心抉擇與預計做決定的時間點（內容全程保密）。","form.opt1":"合夥評估","form.opt2":"關鍵用人","form.opt3":"投資時機","form.opt4":"家族傳承","form.opt5":"年度幕僚","form.opt6":"奇門遁甲盤局","form.msg":"問題簡述與希望決策時間 *","form.note":"送出後將於 48 小時內由專人透過 Email 回覆審核結果與預付訂金說明。","form.submit":"驗證並提交申請","form.submitSignedIn":"提交諮詢申請","form.submitting":"送出中...","form.errRequired":"請完整填寫所有必填欄位，並確認電子信箱格式正確。","form.errAuthPopup":"無法在內嵌視窗完成 Google 登入，請點擊下方連結於新瀏覽器分頁開啟後登入：","form.openBrowser":"於瀏覽器開啟並登入","form.errSubmit":"提交時發生錯誤，請稍後再試或直接來信聯繫：","form.successTitle":"申請已安全送達","form.successBody":"感謝您的信任。您的諮詢申請已建檔保存，我們將於 48 小時內完成初步審核並透過 Email 聯繫後續安排。","form.reset":"提交另一筆申請","myApps.title":"我的諮詢申請紀錄","myApps.empty":"目前尚無提交紀錄。","status.pending":"審核中","status.approved":"已通過初審","status.scheduled":"已安排會議","status.archived":"已結案","desk.title":"主理人諮詢審核工作台","desk.subtitle":"所有保密申請案件總覽與進度管理","desk.all":"全部案件","desk.close":"關閉","desk.save":"儲存更新","desk.saved":"已儲存","desk.saveOk":"已儲存案件進度與內部備註。","desk.saveErr":"儲存失敗，請確認已以主理人帳號登入。","desk.delete":"刪除","desk.confirmDelete":"確認刪除","desk.cancel":"取消","desk.deleting":"刪除中...","desk.deleted":"已永久刪除該筆諮詢紀錄與內部備註。","desk.deleteErr":"刪除失敗，請稍後再試。","desk.searchPh":"搜尋姓名、公司、信箱或內容...","desk.export":"匯出 CSV","desk.exported":"已匯出目前案件清單（CSV）。","desk.reply":"回信","desk.copyEmail":"複製信箱","desk.copiedEmail":"已複製","desk.notePh":"輸入內部審核備註（僅主理人可見）...","desk.empty":"目前尚無符合條件的申請案件。","footer.nda":"所有委託案件均受嚴格雙向保密協議（NDA）保護。","footer.copy":"複製","footer.copied":"已複製"},en:{"meta.title":"ARTHUR SOLARIS — Strategy & Metaphysics Advisory","meta.desc":"Strategic decision advisory for founders, principals, and family offices. Synthesizing Zi Wei Dou Shu, BaZi, Western Astrology, and Qi Men Dun Jia to map coordinates for advance and retreat.","a11y.skip":"Skip to main content","nav.method":"Methodology","nav.tools":"Systems","nav.founder":"Principal","nav.services":"Advisory","nav.cases":"Cases","nav.journal":"Journal","nav.apply":"Apply","nav.signIn":"Sign in","nav.signOut":"Sign out","nav.desk":"Principal Desk","hero.eyebrow":"ARTHUR SOLARIS · STRATEGY &amp; METAPHYSICS ADVISORY","hero.title":"Beyond Financial Statements,<br class='br-desktop' />See the Unspoken Hand.","hero.subtitle":"Strategic decision advisory for founders, principals, and family offices.<br class='br-desktop' />Synthesizing Zi Wei Dou Shu, BaZi, Western Astrology, and Qi Men Dun Jia to map coordinates for advance and retreat.","hero.ctaPrimary":"Submit Application","hero.ctaSecondary":"Explore Four Systems","hero.trust1":"By Appointment Only","hero.trust2":"Strict Confidentiality (NDA)","hero.trust3":"Review · Prepay · Deliver","method.heading":"Core Methodology","method.desc":"Replacing vague fortune-telling with structured cross-validation across People, Timing, and Strategy—translating Eastern wisdom and astrological frameworks into actionable modern business coordinates.","method.c1.num":"01","method.c1.title":"People","method.c1.sub":"Org &amp; Partnership Audit","method.c1.body":"Cross-validating BaZi, Zi Wei Dou Shu, and Western Astrology to quantify risk boundaries, execution habits, and power alignment of partners and executives.","method.c2.num":"02","method.c2.title":"Timing","method.c2.sub":"Capital &amp; Expansion Cycles","method.c2.body":"Integrating Eastern cycles, planetary transits, and Qi Men time-space charts to determine whether the current phase favors bold expansion, agile testing, or cash preservation.","method.c3.num":"03","method.c3.title":"Strategy","method.c3.sub":"Actionable Options","method.c3.body":"No ambiguous predictions. Every engagement delivers a concrete risk-exclusion checklist, Qi Men directional timing, and viable alternative paths.","tools.heading":"Core Analytical Systems","tools.desc":"A single system carries blind spots. By cross-referencing Zi Wei Dou Shu, BaZi (Four Pillars), Western Astrology, and Qi Men Dun Jia side by side, we uncover the truest map of a decision-maker's resources, timing, and tactical direction.","tools.t1.tags":"Palaces · Stars · Shifts","tools.t1.title":"Zi Wei Dou Shu","tools.t1.sub":"Imperial Star Mapping","tools.t1.body":"An ancient imperial star-mapping system dividing life into twelve palaces (Career, Wealth, Travel, Partnerships, etc.). Excels at decoding <strong>interpersonal dynamics, partnership power structures, external opportunities, and hidden motivations</strong>.","tools.t1.p1":"Decode the true intentions of partners, executives, and family members","tools.t1.p2":"Track the flow of four transformations to pinpoint risk and leverage","tools.t2.tags":"Elements · Pillars · Cycles","tools.t2.title":"BaZi / Four Pillars","tools.t2.sub":"Elemental Energy Architecture","tools.t2.body":"An elemental balance model built from birth year, month, day, and hour. Like a personal <strong>balance sheet and macro climate forecast</strong>—ideal for assessing resilience, wealth capacity, and decade-long cycles.","tools.t2.p1":"Calibrate expansion versus defensive cycles across years and decades","tools.t2.p2":"Identify core resource structures and optimal industry alignment","tools.t3.tags":"Planets · Aspects · Transits","tools.t3.title":"Western Astrology","tools.t3.sub":"Psychological &amp; Transit Mapping","tools.t3.body":"Using zodiac houses, planets, and geometric aspects to illuminate <strong>subconscious drives, emotional security needs, and communication blind spots</strong>—adding psychological depth to Eastern structural rigor.","tools.t3.p1":"Resolve internal tension between rational goals and subconscious needs","tools.t3.p2":"Track planetary transits for high-pressure months and pivot windows","tools.t4.tags":"Stars · Palaces · Gates · Deities","tools.t4.title":"Qi Men Dun Jia","tools.t4.sub":"Imperial Time-Space Strategy","tools.t4.body":"Rooted in ancient imperial military strategy, Qi Men Dun Jia translates structural modeling directly into actionable <strong>directions and timing windows</strong>. Integrating the Nine Stars (Heaven), Nine Palaces (Earth), Eight Gates (Human), Eight Deities (Momentum), and Stem-Branch dynamics to align <strong>wealth, career, relationships, health, and benefactor flow</strong>.","tools.t4.p1":"Pinpoint high-leverage directions and exact two-hour windows for negotiations, signings, and breakthroughs","tools.t4.p2":"Pair Annual (Foundation) and Monthly (Amplification) charts to balance long-term stability with tactical growth","tools.t4.p3":'Natal-integrated calibration: anchored to your personal natal chart and cycle affinities—never generic off-the-shelf Qi Men "luck fixes"',"tools.s1.cap":"Imperial Palace Matrix","tools.s2.cap":"Elemental & Cycle Rhythm","tools.s3.cap":"Zodiac Aspect Geometry","tools.s4.cap":"Nine-Palace Time-Space Matrix","tools.ziweiHint":"Hover or click a palace to trace triad links","tools.baziExpand":"Expand","tools.baziPivot":"Calibrate","tools.baziPreserve":"Preserve","tools.astroHint":"Sweep or click dial to trace live aspects","tools.qimenYear":"Annual","tools.qimenMonth":"Monthly","tools.qimenDay":"Daily","tools.qimenHour":"Hourly","tools.disclaimer":"Diagrams are methodological schematics, not calculated natal charts. Metaphysical analysis serves as a structured decision perspective and does not replace financial, legal, or HR counsel.","hud.stage1":"01 / ORIGIN","hud.stage2":"02 / STRUCTURE","hud.stage3":"03 / INTELLIGENCE","hud.tab1":"01 ORIGIN","hud.tab2":"02 ORBITS","hud.tab3":"03 MATRIX","hud.ariaReplay":"Replay 3D observatory animation","hud.ariaPause":"Pause or resume 3D observatory animation","faq.heading":"Before You Apply","faq.q1":"Can we proceed without an exact birth time?","faq.a1":"Yes. We establish a baseline using the Three Pillars (BaZi) and Western planetary geometry. If full Zi Wei Dou Shu mapping is required, we rectify the birth hour during intake using 3–5 verified career and life milestones.","faq.q2":"Are advisory briefings held online or in person?","faq.a2":"Both are available. Most international principals prefer encrypted video briefings for shared diagram walkthroughs; private in-person sessions in Taiwan can be arranged for family succession mandates and annual retainers.","faq.q3":"How does the mutual NDA protect sensitive business details?","faq.a3":"Once an engagement is accepted, a written mutual NDA is executed before you share partner names, financial figures, or family details. All dossiers are for the principal only, and raw birth records can be purged upon closure.","faq.q4":"Why review applications before payment?","faq.a4":"We only accept mandates where our framework adds clear strategic leverage. Our 48-hour review assesses question clarity, decision timeline, and monthly intake capacity—if legal or financial counsel alone fits better, we will tell you candidly.","founder.name":"Arthur","founder.role":"Founder &amp; Strategic Metaphysics Advisor","founder.cred1":"Self-Made Founder of Asian Sporting Goods Agency","founder.cred2":"2nd-Generation Plastics Manufacturing Leader","founder.cred3":"Zi Wei Dou Shu · BaZi · Western Astrology · Qi Men Dun Jia","founder.p1":"A self-made founder of an Asian sporting goods distribution agency and a second-generation leader in the plastics manufacturing industry. Bridging international brand distribution, sales, and service with traditional manufacturing transformation, management, and finance, Arthur is a pragmatic advisor deeply versed in Zi Wei Dou Shu, BaZi, Western Astrology, and Qi Men Dun Jia.","founder.p2":"His journey into metaphysics did not begin in calm waters. It was precisely through navigating the repeated highs and quiet lows of business and life that he learned to pause, look closer, and appreciate the subtle mechanics beneath fate and timing. Along the way, he came to see that the crossroads that keep us awake at night are rarely a lack of effort—they are simply moments when we have yet to see the cycle and position we are truly standing in.","founder.p3":"Today, Arthur distills those lived experiences and cross-border business lessons into a calm, grounded methodology. Moving beyond cold spreadsheets and empty reassurance, he translates Eastern time philosophy and Western astrological analysis into clear risk assessment and timing coordinates. For Arthur, the highest value of metaphysics has never been predicting good or bad fortune—it is standing beside you to calibrate alignment and timing.","founder.quote":"“Clarity in Structure. Timing in Motion.”","services.heading":"Advisory Tiers","services.desc":"Prepaid, limited-capacity engagements. Once approved, a retainer secures dedicated research time and executive-level confidentiality.","services.badge":"Prepaid · Limited Intake","services.label.fit":"Ideal For","services.label.deliver":"Deliverables","services.cta":"Apply for Tier","services.ctaInvite":"Request Consideration","services.t1.title":"Key Decision Audit","services.t1.price":"From NT$ 36,000","services.t1.fit":"Major partnerships, key executive hiring, and single-deal risk vetting.","services.t1.deliver":"Written Decision Risk Dossier + 90-minute briefing session.","services.t2.tag":"Family Focus","services.t2.title":"Family Succession Blueprint","services.t2.price":"From NT$ 58,000","services.t2.fit":"Next-gen role positioning, family governance, and talent development.","services.t2.deliver":"Cross-member alignment report + Role matrix + 120-minute family strategy session.","services.t3.title":"Annual Principal Retainer","services.t3.price":"By Application &amp; Invite","services.t3.fit":"Established business owners and serial founders.","services.t3.deliver":"Quarterly cycle briefings + Pre-meeting risk reviews + Private sounding board.","qimen.heading":"Qi Men Dun Jia · Four-Layer Chart Architecture","qimen.desc":"Uniting the Nine Stars (Heaven), Nine Palaces (Earth), Eight Gates (Human), Eight Deities (Momentum), and Three Wonders / Six Instruments—calibrated across four time scales covering wealth, career, relationships, health, and benefactor support.","qimen.bespoke.eyebrow":"BESPOKE NATAL INTEGRATION","qimen.bespoke.title":"Calibrated to Your Personal Natal Chart — Not Generic Standalone Qi Men","qimen.bespoke.body":"Conventional standalone Qi Men practices often prescribe one-size-fits-all directions without examining an individual’s underlying structure—meaning a palace that accelerates one person may clash with or drain another. Arthur adheres strictly to <strong>“Natal Chart as Root, Qi Men as Execution”</strong>: every chart is first cross-calibrated against your <strong>personal natal blueprint</strong> (Zi Wei Dou Shu, BaZi, and active cycles) so every directional and timing layout is genuinely tailored to you—leveraging momentum without backlash.","qimen.cta":"Request Chart","qimen.l1.role":"Essence · Foundation","qimen.l1.title":"Annual Chart (Year Qi Men)","qimen.l1.price":"NT$ 12,000 <span class='tier-price-unit'>/ yr</span>","qimen.l1.body":"Governs your full-year baseline energy field and structural resilience, securing macro stability.","qimen.l2.role":"Application · Growth","qimen.l2.title":"Monthly Chart (Month Qi Men)","qimen.l2.price":"NT$ 3,800 <span class='tier-price-unit'>/ mo</span>","qimen.l2.body":"Tracks solar-term shifts and seasonal openings to amplify monthly revenue, momentum, and key allies.","qimen.l3.role":"Tactical · Entry","qimen.l3.title":"Daily Chart (Day Qi Men)","qimen.l3.price":"Success-Based Fee","qimen.l3.body":"Identifies single-day auspicious directions and short-term entry points for high-stakes visits and launches.","qimen.l4.role":"Precision · Breakthrough","qimen.l4.title":"Hourly Chart (Hour Qi Men)","qimen.l4.price":"Success-Based Fee","qimen.l4.body":"Locks onto a two-hour strategic window tailored for pivotal negotiations, signings, and deadlocks.","qimen.pkg.badge":"Annual Signature Mandate · Principals Choice","qimen.pkg.title":"12-Month Package + Complimentary Annual Chart","qimen.pkg.desc":"Prepay 12 consecutive Monthly Charts (NT$ 45,600) and receive one Annual Chart complimentary (NT$ 12,000 value)—anchoring your yearly foundation while accelerating month by month.","qimen.pkg.sub":"Regular NT$ 57,600 · Includes NT$ 12,000 Annual Chart","qimen.pkg.cta":"Apply for Annual Package","qimen.pos.eyebrow":"ESSENCE &amp; APPLICATION","qimen.pos.title":"Why Anchor the Annual Chart Before Monthly Amplification","qimen.pos.body":"The Annual Chart forms the <strong>Essence (Foundation)</strong>; the Monthly Chart provides <strong>Application (Momentum)</strong>. Pushing monthly gains without a stable base invites imbalance. General clients should anchor the <strong>Annual Chart</strong> first, while business owners, dealmakers, and executives achieve optimal stability and breakthroughs with the <strong>12-Month + Annual Package</strong>.","qimen.fee.eyebrow":"SUCCESS-BASED TERMS","qimen.fee.title":"Success Fee Principles (Daily &amp; Hourly Charts)","qimen.fee.r1Label":"Non-monetary outcome mandates","qimen.fee.r1Val":"NT$ 30,000 / case","qimen.fee.r2Label":"Profit-generating commercial mandates","qimen.fee.r2Val":"10% of realized profit","qimen.fee.note":"Success criteria, settlement terms, and mutual NDA are confirmed in writing prior to engagement.","cases.heading":"Selected Cases","cases.desc":"All client identities and industry figures are anonymized under strict NDA, presenting real-world structural diagnostics and measurable outcomes.","cases.stat1":"Sunk Cost Avoided","cases.stat2":"Shorter Payback","cases.stat2Unit":"mo","cases.stat3":"Protected by NDA","cases.filter.all":"All","cases.filter.partnership":"Partnerships","cases.filter.org":"Leadership","cases.filter.family":"Succession","cases.tag.partnership":"Partnerships","cases.tag.org":"Leadership","cases.tag.family":"Succession","cases.label.situation":"Context &amp; Challenge","cases.label.action":"Diagnosis &amp; Intervention","cases.label.outcome":"Outcome","cases.c1.client":"Precision Metal Mfg. (Next-Gen)","cases.c1.sit":"Planned a NT$ 12M cross-sector joint venture with strong projections, yet sensed hesitation regarding the partner's decision discipline.","cases.c1.act":"Audited partner cash-flow habits and risk appetite, uncovering blind spots during downturns. Recommended immediate stop-loss.","cases.c1.out":"Redirected capital into core CNC automation upgrades, avoiding roughly 80% of potential sunk costs.","cases.c2.client":"Industrial Equipment Manufacturer","cases.c2.sit":"Ongoing friction between the CTO and VP of Sales caused delayed custom deliveries and key engineering resignations.","cases.c2.act":"Mapped behavioral strengths to cleanly separate front-end specification commitments from back-end R&D scheduling.","cases.c2.out":"On-time project delivery rebounded within two quarters and core engineering turnover dropped to zero.","cases.c3.client":"B2B SaaS Startup Founder","cases.c3.sit":"Prepared to take on debt to hire 15 new R&D and sales staff to aggressively capture enterprise market share.","cases.c3.act":"Evaluated founder cycle and macro headwinds; advised a defensive pivot favoring lean outsourcing and cash preservation.","cases.c3.out":"Maintained critical runway and navigated an 18-month industry funding freeze unscathed.","cases.c4.client":"Cross-Border Trading Family","cases.c4.sit":"Two heirs with conflicting leadership styles repeatedly clashed over authority and resource allocation.","cases.c4.act":"Designed a dual-track mandate separating overseas market expansion (offense) from finance & supply chain (defense).","cases.c4.out":"Resolved the deadlock and completed phase-one leadership handover within six months.","cases.c5.client":"Multi-Site Medical Aesthetics Brand","cases.c5.sit":"Planned a capital-heavy 4th flagship clinic while bringing in external equity partners to share build-out costs.","cases.c5.act":"Reviewed site flow and shareholder terms, flagging excessive early dilution. Pivoted to a lean direct-owned format.","cases.c5.out":"Retained full brand control and shortened the projected payback period by 6 months.","cases.c6.client":"Global Supply Chain Advisor","cases.c6.sit":"Simultaneously pursuing 3 high-risk cross-border deals, diluting focus and cash flow across stalled negotiations.","cases.c6.act":"Assessed counterparty reliability and payment velocity, cutting two low-return engagements with unclear terms.","cases.c6.out":"Focused 100% bandwidth on the highest-certainty track, securing a stable prepaid anchor client.","app.heading":"Application &amp; Review","app.desc":"Intake is strictly capped monthly to preserve analytical depth. All submissions are strictly confidential.","app.step1":"Submit Brief","app.step2":"48-Hr Review","app.step3":"Retainer Booking","app.step4":"Dossier &amp; Briefing","form.guestHint":"Submitting verifies your identity with Google so you can securely track review status.","form.signedInAs":"Verified account: ","form.name":"Full Name / Title *","form.company":"Company &amp; Role *","form.email":"Email Address *","form.type":"Decision Type *","form.ph.name":"Alex Wang","form.ph.company":"e.g. Managing Director, Precision Mfg.","form.ph.email":"name@company.com","form.ph.msg":"Briefly describe the core decision ahead and your target timeline (strictly confidential).","form.opt1":"Partnership Audit","form.opt2":"Executive Hiring","form.opt3":"Investment Timing","form.opt4":"Family Succession","form.opt5":"Annual Retainer","form.opt6":"Qi Men Dun Jia Chart","form.msg":"Brief Context &amp; Target Decision Date *","form.note":"Our desk will respond via email within 48 hours regarding qualification and retainer details.","form.submit":"Sign in with Google & Submit","form.submitSignedIn":"Submit Application","form.submitting":"Submitting...","form.errRequired":"Please complete all required fields with a valid email address.","form.errAuthPopup":"Sign-in could not open inside this embedded frame. Please open the page in a browser tab:","form.openBrowser":"Open in Browser to Sign In","form.errSubmit":"Unable to submit right now. Please try again or email ","form.successTitle":"Application Received","form.successBody":"Thank you for your trust. Your brief has been recorded securely; we will complete our initial review within 48 hours and follow up via email.","form.reset":"Submit Another Brief","myApps.title":"My Submitted Applications","myApps.empty":"No applications submitted yet.","status.pending":"Under Review","status.approved":"Approved","status.scheduled":"Scheduled","status.archived":"Archived","desk.title":"Principal Review Desk","desk.subtitle":"Confidential intake overview and status management","desk.all":"All Intake","desk.close":"Close","desk.save":"Save","desk.saved":"Saved","desk.saveOk":"Application status and private note saved.","desk.saveErr":"Save failed. Please verify you are signed in as the Principal.","desk.delete":"Delete","desk.confirmDelete":"Confirm Delete","desk.cancel":"Cancel","desk.deleting":"Deleting...","desk.deleted":"Application record and private note permanently deleted.","desk.deleteErr":"Delete failed. Please try again.","desk.searchPh":"Search name, company, email, or brief...","desk.export":"Export CSV","desk.exported":"Exported visible applications (CSV).","desk.reply":"Reply","desk.copyEmail":"Copy Email","desk.copiedEmail":"Copied","desk.notePh":"Internal principal note (private)...","desk.empty":"No matching applications.","footer.nda":"All engagements are protected by strict mutual NDA.","footer.copy":"Copy","footer.copied":"Copied"},ja:{"meta.title":"ARTHUR SOLARIS 亞瑟昭策 — 戦略・命理アドバイザリー","meta.desc":"経営者・起業家・ファミリーオフィスのための意思決定・戦略アドバイザリー。紫微斗数・四柱推命・西洋占星術・奇門遁甲を統合し、進退の座標軸を提示します。","a11y.skip":"メインコンテンツへ移動","nav.method":"メソッド","nav.tools":"分析ツール","nav.founder":"創業者","nav.services":"サービス","nav.cases":"匿名事例","nav.journal":"コラム","nav.apply":"相談申請","nav.signIn":"Google ログイン","nav.signOut":"ログアウト","nav.desk":"主宰者デスク","hero.eyebrow":"ARTHUR SOLARIS · 戦略・命理アドバイザリー","hero.title":"財務諸表の向こう側に、<br class='br-desktop' />局勢と人の本質を見抜く。","hero.subtitle":"経営者・起業家・ファミリーオフィスのための意思決定・戦略アドバイザリー。<br class='br-desktop' />紫微斗数・四柱推命・西洋占星術・奇門遁甲を統合し、進退の座標軸を提示します。","hero.ctaPrimary":"相談を申請する","hero.ctaSecondary":"四大システムを見る","hero.trust1":"完全予約制","hero.trust2":"厳格な秘密保持 (NDA)","hero.trust3":"審査・前払い・納品","method.heading":"コアメソッド","method.desc":"曖昧な吉凶の暗示を排し、人・時・局の3次元を構造化モデルでクロス検証。東洋の叡智と星象分析を現代のビジネス意思決定の座標軸へと翻訳します。","method.c1.num":"壹","method.c1.title":"人の本質","method.c1.sub":"組織・パートナー評価","method.c1.body":"四柱推命・紫微斗数・西洋占星術を交差検証し、パートナーや役員のリスク境界、実行慣性、権限配置を定量化します。","method.c2.num":"貳","method.c2.title":"時の周期","method.c2.sub":"投資・拡大のタイミング","method.c2.body":"大運・流年・天体トランジットと奇門遁甲の時空盤を統合し、現在が「本格攻勢・軽量な検証・キャッシュ防衛」のどの局面にあるかを判定します。","method.c3.num":"參","method.c3.title":"局の解法","method.c3.sub":"実行可能な選択肢","method.c3.body":"曖昧な予言は行いません。すべての納品物に具体的な「リスク排除リスト」「奇門方位・時機」と「代替実行プラン」を含めます。","tools.heading":"コア分析ツール","tools.desc":"単一の体系では盲点が生じます。東洋の「紫微斗数」「八字（四柱推命）」「奇門遁甲」と西洋の「西洋占星術」を並列にクロス検証することで、意思決定者の真の資源・周期・突破方位を浮かび上がらせます。","tools.t1.tags":"宮位・星曜・四化","tools.t1.title":"紫微斗数","tools.t1.sub":"Zi Wei Dou Shu","tools.t1.body":"古代中国の帝王学に由来する星命配置システム。12の宮位から人生の各領域を描き出し、<strong>人間関係、共同経営の権力構造、外部からの機会、心理的動機</strong>を精密に読み解きます。","tools.t1.p1":"パートナー・役員・家族メンバーの本音と役割適性を分析","tools.t1.p2":"四化星の流れからリスクと飛躍のポイントを特定","tools.t2.tags":"陰陽・五行・干支","tools.t2.title":"八字四柱","tools.t2.sub":"BaZi / Four Pillars","tools.t2.body":"生年月日の干支で構築する五行エネルギーモデル。企業の<strong>「基礎的な貸借対照表とマクロ気象予報」</strong>のように、器の大きさ、耐性、財務許容量、10年周期の盛衰を判定します。","tools.t2.p1":"大運と流年のリズムを整え、攻守の転換期を見極める","tools.t2.p2":"個人の資源構造・財庫の厚み・最適な業界を識別","tools.t3.tags":"天体・アスペクト・運行","tools.t3.title":"西洋占星術","tools.t3.sub":"Western Astrology","tools.t3.body":"12星座・10天体・アスペクトを通じ、<strong>無意識の衝動、内面的な安心感の源泉、コミュニケーションの盲点</strong>を精緻に描写。東洋の構造分析に心理的深度を加えます。","tools.t3.p1":"合理的目標と無意識の欲求との葛藤を整理","tools.t3.p2":"トランジットを追跡し、重要な月ごとの転機を把握","tools.t4.tags":"九星・九宮・八門・八神","tools.t4.title":"奇門遁甲","tools.t4.sub":"Qi Men Dun Jia","tools.t4.body":"古代帝王の兵法と時空配置学に由来し、推演をそのまま<strong>行動方位と時機</strong>へと転換する実践体系。<strong>九星（天時）・九宮（地利）・八門（人和）・八神（神助）</strong>と三奇六儀を統合し、<strong>財運・事業・人間関係・健康・貴人運</strong>の気場を精密に整えます。","tools.t4.p1":"重要交渉・契約・投資・局面打開における吉方位と正確な時辰を特定","tools.t4.p2":"「年盤を体・月盤を用」とする四層盤局で、長期基盤と段階的突破を両立","tools.t4.p3":"「命局合参」の個別設計：個人の本命盤と五行の喜忌を掛け合わせて定局し、一般的な単独の奇門開運法とは一線を画します","tools.s1.cap":"十二宮・三方四正図","tools.s2.cap":"五行エネルギー・大運律","tools.s3.cap":"黄道アスペクト運行図","tools.s4.cap":"奇門九宮・時空盤局","tools.ziweiHint":"宮位に触れて三方四正の連動を見る","tools.baziExpand":"攻勢","tools.baziPivot":"調整","tools.baziPreserve":"防衛","tools.astroHint":"星盤を動かしてアスペクトを確認","tools.qimenYear":"年盤","tools.qimenMonth":"月盤","tools.qimenDay":"日盤","tools.qimenHour":"時盤","tools.disclaimer":"図形は方法論の概念図であり、実際の命盤ではありません。命理は意思決定の視座を整える補助ツールであり、財務・法律・人事の専門判断に代わるものではありません。","hud.stage1":"01 / 観象初啓","hud.stage2":"02 / 三才星軌","hud.stage3":"03 / 局勢座標","hud.tab1":"01 観象","hud.tab2":"02 星軌","hud.tab3":"03 座標","hud.ariaReplay":"3D 星象アニメーションを再生","hud.ariaPause":"3D 星象アニメーションを一時停止・再開","faq.heading":"ご相談前のよくあるご質問","faq.q1":"正確な出生時刻が分からなくても分析できますか？","faq.a1":"はい、可能です。まず四柱推命の三柱と西洋占星術の天体配置で基準軸を構築し、紫微斗数の厳密な定盤が必要な場合は、過去の重要な転機 3〜5 件から時刻を逆算校準いたします。","faq.q2":"ブリーフィング面談はオンラインですか、対面ですか？","faq.a2":"どちらにも対応しております。海外・遠方の経営者様には図表を共有しやすい暗号化オンライン面談が好評ですが、台湾国内のファミリー承継や年間参謀契約ではプライベート空間での対面面談も可能です。","faq.q3":"秘密保持契約（NDA）はどのように締結・運用されますか？","faq.a3":"受託確定後、パートナー名や財務・ご家族の詳細をお伺いする前に、書面にて双方秘密保持契約を締結します。レポートはご本人様専用とし、完了後はご希望に応じて基礎データの完全削除も行います。","faq.q4":"なぜ「審査後のお支払い」制を採用しているのですか？","faq.a4":"確かな意思決定上の価値をご提供できる案件のみお引き受けするためです。48時間以内の一次審査では課題の明確さ・判断時期・月間受入枠を確認し、法務や財務の専門家へ直接ご相談いただく方が適している場合は率直にお伝えします。","founder.name":"Arthur","founder.role":"創業者・戦略命理アドバイザー","founder.cred1":"ゼロからスポーツ用品のアジア総代理店を創業","founder.cred2":"プラスチック製造業の二代目後継者","founder.cred3":"紫微斗数・八字四柱・西洋占星術・奇門遁甲 クロス研究","founder.p1":"ゼロからスポーツ用品のアジア総代理店を立ち上げ、プラスチック製造業の二代目としても経営を担ってきました。国際ブランドの代理店事業・営業・サービスから、伝統的製造業の変革、組織管理・財務に至るまで幅広い実務経験を持ち、紫微斗数・四柱推命・西洋占星術・奇門遁甲を深く研究する実践派アドバイザーです。","founder.p2":"順風満帆だったからこそ命理の道に入ったのではありません。むしろ、ビジネスの現場と人生の中で何度も浮き沈みを経験し、頂点も、静かで厳しい谷底も見てきたからこそ、Arthurは立ち止まって「人生と運命の妙」を見つめることを学びました。","founder.p3":"現在、彼は自らの経験と国際ビジネスの知見をひとつの静かで明快なメソッドへと昇華させています。Arthurにとって命理の真価とは、吉凶を予言することではなく、「立ち位置とタイミングを整えること」です。","founder.quote":"「理をもって命に入り、局を見て動く。」","services.heading":"サービス階層","services.desc":"すべて前払い制・厳格な枠限定で承ります。審査通過後にデポジットにて専用リサーチおよびセッション枠を確保いたします。","services.badge":"前払い制・数量限定","services.label.fit":"対象となる状況","services.label.deliver":"主な納品内容","services.cta":"このプランを申請","services.ctaInvite":"アドバイザリー申請","services.t1.title":"重要意思決定スポット評価","services.t1.price":"NT$ 36,000 <span class='tier-price-unit'>〜</span>","services.t1.fit":"大型提携・合弁の審査、重要ポストの採用、単一投資案件のリスク検証。","services.t1.deliver":"書面『意思決定リスク診断書』＋ 90分ブリーフィングセッション。","services.t2.tag":"ファミリー向け","services.t2.title":"ファミリー才能・承継ブループリント","services.t2.price":"NT$ 58,000 <span class='tier-price-unit'>〜</span>","services.t2.fit":"次世代後継者の役割定義、同族企業の役割分担、お子様の育成方針。","services.t2.deliver":"メンバー構造クロスレポート ＋ 役割配置マトリクス ＋ 120分戦略会議。","services.t3.title":"経営者年間エグゼクティブ参謀","services.t3.price":"申請・招待制","services.t3.fit":"一定規模以上の年商を持つ経営者、連続起業家。","services.t3.deliver":"四半期ごとの局勢レポート ＋ 重要会議前のリスク確認 ＋ プライベート伴走。","qimen.heading":"奇門遁甲・四層盤局（体用兼備）","qimen.desc":"九星（天時）・九宮（地利）・八門（人和）・八神（神助）と三奇六儀の相生相剋を統合。年間基盤から2時間単位の局面打開まで、財運・事業・感情・健康・貴人運を階層的に設計します。","qimen.bespoke.eyebrow":"BESPOKE NATAL INTEGRATION · 命局合参","qimen.bespoke.title":"個人の本命盤と統合するオーダーメイド定局——一般的な単独の奇門改運ではありません","qimen.bespoke.body":"世間一般の単独による奇門開運は、個人の先天構造や五行の喜忌を考慮しない一律の処方になりがちです。同じ吉方位であっても、ある人には追い風となり、別の人にはかえって消耗や衝剋を招くことがあります。Arthur は<strong>「命を本とし、局を用とする」</strong>原則を貫き、すべての奇門盤局においてまずお客様の<strong>個人本命盤</strong>（紫微斗数・四柱推命・現行の大運）を精密に照合したうえで、ご本人の体質と目的に最適な時空配置を設計します。","qimen.cta":"この盤局を申請","qimen.l1.role":"体・基盤","qimen.l1.title":"年盤（年家奇門）","qimen.l1.price":"NT$ 12,000 <span class='tier-price-unit'>/ 年</span>","qimen.l1.body":"一年間の根本気場と構造基盤を司り、大局の安定とリスク耐性を確立します。","qimen.l2.role":"用・増幅","qimen.l2.title":"月盤（月家奇門）","qimen.l2.price":"NT$ 3,800 <span class='tier-price-unit'>/ 月</span>","qimen.l2.body":"毎月の節気変化と好機を捉え、財運・業績・貴人運の推進力を高めます。","qimen.l3.role":"動・切込","qimen.l3.title":"日盤（日家奇門）","qimen.l3.price":"成功報酬制","qimen.l3.body":"単日の吉方位と短期アクションの起点を特定し、重要訪問や始動に活用します。","qimen.l4.role":"決・破局","qimen.l4.title":"時盤（時家奇門）","qimen.l4.price":"成功報酬制","qimen.l4.body":"一時辰（2時間）の気機を精密に捉え、大型交渉・契約・膠着打開に特化します。","qimen.pkg.badge":"年間体用プラン・経営者様推奨","qimen.pkg.title":"年間12ヶ月「月盤」ご契約で「年盤」1回進呈","qimen.pkg.desc":"年間12ヶ月分の「月盤」（NT$ 45,600）を一括前払いいただくと、「年盤」1回（NT$ 12,000 相当）を無料進呈。年間の盤石な基盤づくりと月次の飛躍を両立します。","qimen.pkg.sub":"通常 NT$ 57,600 · NT$ 12,000 相当の年盤進呈","qimen.pkg.cta":"年間体用プランを申請","qimen.pos.eyebrow":"ESSENCE &amp; APPLICATION","qimen.pos.title":"体用の位置づけ｜まず基盤を固め、次に攻める","qimen.pos.body":"年盤は「体」（土台）、月盤は「用」（増幅）です。土台なく単月で攻めると気場が崩れやすいため、一般の方はまず<strong>年盤</strong>で基盤を固めることを推奨。経営者・営業・実業家の方には<strong>「年間月盤＋年盤進呈」</strong>が安定と突破の最良解となります。","qimen.fee.eyebrow":"SUCCESS-BASED TERMS","qimen.fee.title":"成功報酬の原則（日盤・時盤に適用）","qimen.fee.r1Label":"金銭的利益を伴わない案件","qimen.fee.r1Val":"NT$ 30,000 / 件","qimen.fee.r2Label":"金銭的利益を伴う商業案件","qimen.fee.r2Val":"実現利益の 10%","qimen.fee.note":"着手前に目標定義・精算基準および双方秘密保持契約（NDA）を書面で確認いたします。","cases.heading":"匿名実績記録","cases.desc":"厳格なNDAに基づき、顧客情報・数値はすべて匿名化されています。実際のビジネス局面における診断構造と成果のみを掲載しています。","cases.stat1":"潜在的サンクコスト削減","cases.stat2":"回収期間の短縮","cases.stat2Unit":"ヶ月","cases.stat3":"全案件NDA締結","cases.filter.all":"すべて All","cases.filter.partnership":"提携・投資","cases.filter.org":"採用・組織","cases.filter.family":"ファミリー・承継","cases.tag.partnership":"提携・投資","cases.tag.org":"採用・組織","cases.tag.family":"ファミリー・承継","cases.label.situation":"背景と課題","cases.label.action":"診断と処置","cases.label.outcome":"具体的な成果","cases.c1.client":"中部・精密金属加工業 後継者","cases.c1.sit":"異業種新素材の合弁案に1,200万台湾ドルの出資を検討。試算は楽観的だったが、相手経営陣の意思決定のペースに懸念を抱いていた。","cases.c1.act":"相手代表のキャッシュフロー慣性とリスク選好を交差分析し、「拡大期は強気だが逆風期に均衡を崩しやすい」構造的盲点を特定。即時撤退を提言。","cases.c1.out":"事業泥沼化を回避し、資金を主力のCNCライン自動化に集中投資。約80%の潜在的サンクコストを削減。","cases.c2.client":"南部・産業機器メーカー","cases.c2.sit":"B2BのCTOと営業担当副社長の長期的な対立により、特注機器の納期遅延が常態化し、中堅エンジニアが相次いで離職。","cases.c2.act":"行動構造と職能のクロス分析に基づき、「フロントの仕様・納期約束」と「バックエンドの開発スケジュール」の権限を完全分離。","cases.c2.out":"2四半期で重要案件の納期遵守率が大幅に回復し、コア技術チームの離職率がゼロに改善。","cases.c3.client":"北部・SaaSスタートアップ創業者","cases.c3.sit":"市場の楽観ムードの下、借入によって開発・営業計15名を増員し、エンタープライズ市場の獲得を目指していた。","cases.c3.act":"創業者の周期とマクロ環境を評価し、防衛・収縮局面への移行と判定。借入増員を見送り、「精鋭維持＋外部委託＋キャッシュ重視」へ転換を提言。","cases.c3.out":"手元資金の安全水準を確保し、その後の18ヶ月間の調達冬の時代を無傷で乗り越えた。","cases.c4.client":"国際貿易商社・オーナー家族","cases.c4.sit":"2名の後継者が共に継承意欲を持っていたが、経営スタイルが正反対であり、家族会議で権限と資源配分を巡る衝突が多発。","cases.c4.act":"双方の強みと関係構造から、「海外市場開拓（攻）」と「財務・サプライチェーン管理（守）」の二軸並行体制へ再編。","cases.c4.out":"承継の膠着状態を解消し、半年以内に第一段階の権限委譲と組織再編を円滑に完了。","cases.c5.client":"医療美容ブランド・チェーン経営者","cases.c5.sit":"4店舗目となる大型旗艦店の開設を計画し、内装・家賃負担を分散するため外部資本パートナーの受け入れを検討。","cases.c5.act":"立地動線と株主構成を同時検証し、早期の株式希薄化リスクが過大と判定。「直営軽量モデル＋段階的出資」へ方針変更。","cases.c5.out":"ブランドの主導権と固定費の抑制を両立し、投資回収期間を6ヶ月短縮。","cases.c6.client":"欧米サプライチェーン独立コンサルタント","cases.c6.sit":"3件の高リスク越境案件を同時に抱え、労力とキャッシュフローが分散して交渉が停滞。","cases.c6.act":"各案件のキーパーソンの信頼性と入金サイクルを評価し、低リターンかつ条件の曖昧な2案件を断念。","cases.c6.out":"100%のリソースを最も確実性の高い本命案件に集中し、安定した前払い型長期顧客を獲得。","app.heading":"相談申請と審査プロセス","app.desc":"分析の質を維持するため、月間の受入枠を制限しています。ご入力内容は審査のみに使用し、外部へ漏洩いたしません。","app.step1":"申請フォーム送信","app.step2":"48時間以内に審査","app.step3":"前払い・枠確保","app.step4":"レポート納品・面談","form.guestHint":"送信時に Google アカウントで本人確認を行い、審査状況をいつでもご確認いただけます。","form.signedInAs":"認証済みアカウント：","form.name":"お名前 / 呼称 *","form.company":"貴社名・役職 *","form.email":"メールアドレス *","form.type":"相談内容の種別 *","form.ph.name":"山田 太郎 / Taro Yamada","form.ph.company":"例：株式会社〇〇 代表取締役","form.ph.email":"name@company.com","form.ph.msg":"現在直面している意思決定の概要とご希望の判断時期をご記入ください（厳秘扱い）。","form.opt1":"提携・合弁評価","form.opt2":"重要採用・配置","form.opt3":"投資タイミング","form.opt4":"ファミリー承継","form.opt5":"年間エグゼクティブ参謀","form.opt6":"奇門遁甲盤局","form.msg":"状況の概要および意思決定の希望時期 *","form.note":"送信後、48時間以内に担当者よりメールにて審査結果とお支払い案内をご連絡いたします。","form.submit":"Google 認証して申請する","form.submitSignedIn":"申請を送信する","form.submitting":"送信中...","form.errRequired":"必須項目をすべてご入力のうえ、正しいメールアドレスをご確認ください。","form.errAuthPopup":"埋め込み表示ではログインできません。新しいブラウザタブで開いてください：","form.openBrowser":"ブラウザで開いてログイン","form.errSubmit":"送信中にエラーが発生しました。時間をおいて再度お試しいただくか、直接ご連絡ください：","form.successTitle":"申請を受け付けました","form.successBody":"ご信頼いただきありがとうございます。申請内容を安全に記録しました。48時間以内に一次審査を完了し、メールにてご連絡いたします。","form.reset":"別の申請を送る","myApps.title":"送信済みの相談申請","myApps.empty":"申請履歴はまだありません。","status.pending":"審査中","status.approved":"一次審査通過","status.scheduled":"面談予約済","status.archived":"完了","desk.title":"主宰者レビューデスク","desk.subtitle":"秘密保持申請案件の一覧とステータス管理","desk.all":"すべて","desk.close":"閉じる","desk.save":"更新を保存","desk.saved":"保存済み","desk.saveOk":"ステータスと内部メモを保存しました。","desk.saveErr":"保存に失敗しました。主宰者アカウントでログインしているかご確認ください。","desk.delete":"削除","desk.confirmDelete":"削除を確定","desk.cancel":"キャンセル","desk.deleting":"削除中...","desk.deleted":"申請案件と内部メモを完全に削除しました。","desk.deleteErr":"削除に失敗しました。時間をおいて再度お試しください。","desk.searchPh":"氏名・会社名・メール・内容で検索...","desk.export":"CSV出力","desk.exported":"表示中の案件一覧（CSV）を出力しました。","desk.reply":"返信","desk.copyEmail":"メールをコピー","desk.copiedEmail":"コピー済み","desk.notePh":"内部メモ（主宰者のみ閲覧可能）...","desk.empty":"条件に一致する申請案件はありません。","footer.nda":"すべての委託案件は厳格な秘密保持契約（NDA）により保護されます。","footer.copy":"コピー","footer.copied":"コピーしました"}};let Nn=Un.defaultLang,yr=null,Sa=null,Ra=null,Pa=null,Wu=[],xc=[],Po={},zl="all",qg="",$r=null,Zs=null,xf=null;function fe(n){return mi[Nn]&&mi[Nn][n]||mi.zh[n]||n}function et(n){return String(n??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Gu(n){if(!n)return"";const e=typeof n.toDate=="function"?n.toDate():new Date(n);return Number.isNaN(e.getTime())?"":e.toLocaleString(Nn==="zh"?"zh-TW":Nn==="ja"?"ja-JP":"en-US",{year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"})}function Ku(n){return[...n].sort((e,t)=>{var s,a;const r=(s=e.createdAt)!=null&&s.toMillis?e.createdAt.toMillis():0;return((a=t.createdAt)!=null&&a.toMillis?t.createdAt.toMillis():0)-r})}function _A(){const e=new URLSearchParams(window.location.search).get("lang");if(e&&mi[e])return e;try{const t=localStorage.getItem("arthur_solaris_lang");if(t&&mi[t])return t}catch{}return Un.defaultLang}function vA(){document.querySelectorAll(".js-brand-name").forEach(t=>{t.textContent=Un.brandName}),document.querySelectorAll(".js-brand-zh").forEach(t=>{t.textContent=Un.brandZh});const n=document.getElementById("footerEmail");n&&(n.href=`mailto:${Un.contactEmail}`,n.textContent=Un.contactEmail);const e=document.getElementById("currentYear");e&&(e.textContent=String(new Date().getFullYear()))}function $g(n){if(!mi[n])return;Nn=n;const e=mi[n];document.documentElement.lang=n==="zh"?"zh-Hant":n,e["meta.title"]&&(document.title=e["meta.title"]);const t=document.querySelector('meta[name="description"]');t&&e["meta.desc"]&&t.setAttribute("content",e["meta.desc"]),document.querySelectorAll("[data-i18n]").forEach(s=>{const a=s.getAttribute("data-i18n");e[a]!==void 0&&(s.innerHTML=e[a])}),document.querySelectorAll("[data-i18n-placeholder]").forEach(s=>{const a=s.getAttribute("data-i18n-placeholder");e[a]!==void 0&&s.setAttribute("placeholder",e[a])}),document.querySelectorAll(".lang-btn").forEach(s=>{const a=s.getAttribute("data-lang")===n;s.classList.toggle("active",a),s.setAttribute("aria-pressed",String(a))});try{localStorage.setItem("arthur_solaris_lang",n)}catch{}const r=document.getElementById("hudReplayBtn"),i=document.getElementById("hudPauseBtn");r&&r.setAttribute("aria-label",fe("hud.ariaReplay")),i&&i.setAttribute("aria-label",fe("hud.ariaPause")),jg(),jl(),Bn(),Ca==null||Ca.refreshLabels()}let Sn=null,Ca=null;const nc=document.getElementById("navAuthBtn"),rc=document.getElementById("mobileAuthBtn"),ic=document.getElementById("navDeskBtn"),sc=document.getElementById("mobileDeskBtn"),Nf=document.getElementById("accountStatusText"),Mf=document.getElementById("accountStatusDot"),oc=document.getElementById("formSignInBtn"),ci=document.getElementById("submitBtn"),Vf=document.getElementById("myAppsBox"),aa=document.getElementById("myAppsList"),rr=document.getElementById("deskBackdrop"),eo=document.getElementById("deskList"),Of=document.getElementById("deskCountBadge"),Lf=document.getElementById("mobileDeskCountBadge"),Ff=document.getElementById("deskSearchInput"),Uf=document.getElementById("deskExportBtn"),Ps=document.getElementById("deskToast"),qi=document.getElementById("formError");function $i(n,e=!1){Ps&&(clearTimeout(xf),Ps.textContent=n,Ps.classList.toggle("desk-toast--danger",e),Ps.classList.add("is-visible"),xf=setTimeout(()=>{Ps.classList.remove("is-visible")},3200))}function ac(n,e=!1){qi.innerHTML="";const t=document.createElement("div");if(t.textContent=n,qi.appendChild(t),e){const r=document.createElement("a");r.href=pA(),r.target="_blank",r.rel="noopener noreferrer",r.textContent=fe("form.openBrowser"),qi.appendChild(r)}qi.classList.add("is-visible")}function Qu(){qi.innerHTML="",qi.classList.remove("is-visible")}function zg(n){const e=(n==null?void 0:n.code)||"";if(mA()||e==="auth/popup-blocked"||e==="auth/popup-closed-by-user"||e==="auth/cancelled-popup-request"||e==="auth/unauthorized-domain"){ac(fe("form.errAuthPopup"),!0);return}ac(`${fe("form.errSubmit")}${Un.contactEmail}`)}async function Yu(){if(Qu(),yr){await gA();return}try{await Bg()}catch(n){zg(n)}}function jg(){const n=!!yr,e=So(yr);nc&&(nc.textContent=fe(n?"nav.signOut":"nav.signIn")),rc&&(rc.textContent=fe(n?"nav.signOut":"nav.signIn")),ic&&ic.classList.toggle("is-visible",e),sc&&(sc.style.display=e?"inline-block":"none"),Mf&&Mf.classList.toggle("status-dot--live",n),Nf&&(Nf.textContent=n?`${fe("form.signedInAs")}${yr.email||""}`:fe("form.guestHint")),oc&&(oc.textContent=fe(n?"nav.signOut":"nav.signIn")),ci&&!ci.disabled&&(ci.textContent=fe(n?"form.submitSignedIn":"form.submit")),Vf&&Vf.classList.toggle("is-visible",n)}function jl(){if(!aa)return;if(!yr){aa.innerHTML="";return}const n=Ku(Wu);if(!n.length){aa.innerHTML=`<p class="app-record-meta">${et(fe("myApps.empty"))}</p>`;return}aa.innerHTML=n.map(e=>{const t=tc.includes(e.status)?e.status:"pending";return`
        <article class="app-record-card">
          <div class="app-record-top">
            <div>
              <span class="app-record-title">${et(e.decisionType)} · ${et(e.company)}</span>
              <div class="app-record-meta">${et(e.name)} · ${et(Gu(e.createdAt))}</div>
            </div>
            <span class="status-badge status-badge--${t}">${et(fe(`status.${t}`))}</span>
          </div>
          <p class="app-record-msg">${et(e.message)}</p>
        </article>
      `}).join("")}function Hg(){const n=Ku(xc),e=zl==="all"?n:n.filter(r=>r.status===zl),t=qg.trim().toLowerCase();return t?e.filter(r=>{const i=Po[r.id]||"";return[r.name,r.company,r.contactEmail,r.decisionType,r.message,i].join(" ").toLowerCase().includes(t)}):e}function Bn(){if(!eo)return;const n=Ku(xc),e={all:n.length,pending:0,approved:0,scheduled:0,archived:0};n.forEach(i=>{e[i.status]!==void 0&&(e[i.status]+=1)});const t=e.pending>0?`(${e.pending})`:"";Of&&(Of.textContent=t),Lf&&(Lf.textContent=t?` ${t}`:""),document.querySelectorAll(".desk-filter-count[data-count-for]").forEach(i=>{const s=i.getAttribute("data-count-for");i.textContent=e[s]!==void 0?`(${e[s]})`:""});const r=Hg();if(!r.length){eo.innerHTML=`<p class="desk-empty">${et(fe("desk.empty"))}</p>`;return}eo.innerHTML=r.map(i=>{const s=tc.includes(i.status)?i.status:"pending",a=tc.map(g=>`<option value="${g}" ${g===s?"selected":""}>${et(fe(`status.${g}`))}</option>`).join(""),c=$r===i.id,u=Zs===i.id,d=encodeURIComponent(`Re: [ARTHUR SOLARIS] ${i.decisionType||""} 諮詢初審回覆`),f=c?`
            <button type="button" class="desk-delete-confirm-btn">${et(fe("desk.confirmDelete"))}</button>
            <button type="button" class="desk-delete-cancel-btn">${et(fe("desk.cancel"))}</button>
          `:`<button type="button" class="desk-delete-btn">${et(fe("desk.delete"))}</button>`;return`
        <article class="desk-card${u?" is-just-saved":""}" data-doc-id="${et(i.id)}">
          <div class="app-record-top">
            <div>
              <span class="app-record-title">${et(i.name)} — ${et(i.company)}</span>
              <div class="desk-card-meta-row">
                <span>${et(i.decisionType)}</span>
                <span aria-hidden="true">·</span>
                <a class="desk-email-link" href="mailto:${et(i.contactEmail)}?subject=${d}">${et(i.contactEmail)}</a>
                <button type="button" class="desk-copy-email-btn" data-copy-email="${et(i.contactEmail)}">${et(fe("desk.copyEmail"))}</button>
                <span aria-hidden="true">·</span>
                <span>${et(Gu(i.createdAt))}</span>
              </div>
            </div>
            <span class="status-badge status-badge--${s}">${et(fe(`status.${s}`))}</span>
          </div>
          <p class="app-record-msg">${et(i.message)}</p>
          <div class="desk-controls">
            <select class="desk-select" aria-label="Status">${a}</select>
            <input type="text" class="desk-note-input" maxlength="2000" value="${et(Po[i.id]||"")}" placeholder="${et(fe("desk.notePh"))}" />
            <div class="desk-card-actions">
              <button type="button" class="desk-save-btn${u?" is-saved":""}">${et(fe(u?"desk.saved":"desk.save"))}</button>
              ${f}
            </div>
          </div>
        </article>
      `}).join("")}function Bf(n){let e=String(n??"");return/^[=+\-@\t\r]/.test(e)&&(e=`'${e}`),`"${e.replace(/"/g,'""')}"`}function EA(){if(!So(yr))return;const n=Hg();if(!n.length){$i(fe("desk.empty"),!0);return}const t=[["ID","CreatedAt","Status","Name","Company","ContactEmail","DecisionType","Locale","Message","InternalNote"].map(Bf).join(","),...n.map(c=>[c.id,Gu(c.createdAt),c.status,c.name,c.company,c.contactEmail,c.decisionType,c.locale||"",c.message,Po[c.id]||""].map(Bf).join(","))],r=new Blob([`\uFEFF${t.join(`\r
`)}`],{type:"text/csv;charset=utf-8;"}),i=URL.createObjectURL(r),s=document.createElement("a"),a=new Date().toISOString().slice(0,10);s.href=i,s.download=`arthur-solaris-applications-${a}.csv`,document.body.appendChild(s),s.click(),s.remove(),URL.revokeObjectURL(i),$i(fe("desk.exported"))}function TA(){Sa&&(Sa(),Sa=null),Ra&&(Ra(),Ra=null),Pa&&(Pa(),Pa=null),Wu=[],xc=[],Po={},$r=null,Zs=null}P0(cs,n=>{if(TA(),yr=n||null,jg(),!n){Nc(),jl(),Bn();return}const e=document.getElementById("email");e&&!e.value&&n.email&&(e.value=n.email);const t=sl(Aa(Mr,"applications"),XI("ownerId","==",n.uid));if(Sa=ol(t,r=>{Wu=r.docs.map(i=>({id:i.id,...i.data()})),jl()},r=>{try{Zi(r,Ji.LIST,"applications")}catch{}}),So(n)){const r=sl(Aa(Mr,"applications"));Ra=ol(r,s=>{xc=s.docs.map(a=>({id:a.id,...a.data()})),Bn()},s=>{try{Zi(s,Ji.LIST,"applications")}catch{}});const i=sl(Aa(Mr,"applicationNotes"));Pa=ol(i,s=>{const a={};s.docs.forEach(c=>{var u;a[c.id]=((u=c.data())==null?void 0:u.note)||""}),Po=a,Bn()},s=>{try{Zi(s,Ji.LIST,"applicationNotes")}catch{}})}});const ka=document.getElementById("advisoryForm"),Wg=document.getElementById("formSuccess"),wA=document.getElementById("resetFormBtn");ka.addEventListener("submit",async n=>{var c;n.preventDefault(),Qu();const e=document.getElementById("name").value.trim(),t=document.getElementById("company").value.trim(),r=document.getElementById("email").value.trim(),i=document.getElementById("decisionType").value,s=document.getElementById("message").value.trim(),a=/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(r);if(!e||e.length>100||!t||t.length>160||!a||r.length>200||!yA.includes(i)||!s||s.length>3e3){ac(fe("form.errRequired"));return}ci.disabled=!0,ci.textContent=fe("form.submitting");try{let u=cs.currentUser;if(!u&&(u=await Bg(),!u))return;const d={ownerId:u.uid,ownerEmail:(u.email||r).slice(0,200),name:e,company:t,contactEmail:r,decisionType:i,message:s,locale:Nn,status:"pending",createdAt:ec(),updatedAt:ec()};let f="";try{f=(await nA(Aa(Mr,"applications"),d)).id}catch(g){Zi(g,Ji.CREATE,"applications")}if(Ro("generate_lead",{decision_type:i,locale:Nn}),Un.web3formsKey)try{const g=new AbortController,m=setTimeout(()=>g.abort(),6e3),E=await fetch("https://api.web3forms.com/submit",{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},signal:g.signal,body:JSON.stringify({access_key:Un.web3formsKey,subject:`[ARTHUR SOLARIS 新諮詢申請] ${i} — ${e} (${t})`,from_name:"ARTHUR SOLARIS 亞瑟昭策官網",replyto:r,name:e,company:t,email:r,decision_type:i,verified_google_account:u.email||"",locale:Nn,application_id:f,source:window.location.origin,message:s})});clearTimeout(m),E.ok||console.warn("Web3Forms notification returned non-OK status:",E.status)}catch(g){console.warn("Web3Forms notification skipped:",g)}ka.style.display="none",Wg.classList.add("is-visible"),ka.reset(),u.email&&(document.getElementById("email").value=u.email)}catch(u){(c=u==null?void 0:u.code)!=null&&c.startsWith("auth/")?zg(u):ac(`${fe("form.errSubmit")}${Un.contactEmail}`)}finally{ci.disabled=!1,ci.textContent=cs.currentUser?fe("form.submitSignedIn"):fe("form.submit")}});wA.addEventListener("click",()=>{Wg.classList.remove("is-visible"),ka.style.display="flex",Qu()});function Gg(){!So(yr)||!rr||(rr.classList.add("is-open"),document.body.classList.add("desk-open"),Sn==null||Sn.pauseScroll(),Bn())}function Nc(){rr&&rr.classList.remove("is-open"),document.body.classList.remove("desk-open"),$r=null,Sn==null||Sn.resumeScroll()}ic&&ic.addEventListener("click",Gg);sc&&sc.addEventListener("click",()=>{Co(!1),Gg()});const qf=document.getElementById("deskCloseBtn");qf&&qf.addEventListener("click",Nc);Uf&&Uf.addEventListener("click",EA);Ff&&Ff.addEventListener("input",n=>{qg=n.target.value||"",$r=null,Bn()});rr&&rr.addEventListener("click",n=>{n.target===rr&&Nc()});document.querySelectorAll(".desk-filter-btn").forEach(n=>{n.addEventListener("click",()=>{document.querySelectorAll(".desk-filter-btn").forEach(e=>{e.classList.remove("active"),e.setAttribute("aria-pressed","false")}),n.classList.add("active"),n.setAttribute("aria-pressed","true"),zl=n.getAttribute("data-desk-filter")||"all",$r=null,Bn()})});eo&&eo.addEventListener("click",async n=>{var f,g;if(!So(yr))return;const e=n.target.closest(".desk-copy-email-btn");if(e){const m=e.getAttribute("data-copy-email");if(m)try{await navigator.clipboard.writeText(m),e.textContent=fe("desk.copiedEmail"),setTimeout(()=>{e.textContent=fe("desk.copyEmail")},1500)}catch{}return}const t=n.target.closest(".desk-card"),r=t==null?void 0:t.getAttribute("data-doc-id");if(!r)return;if(n.target.closest(".desk-delete-btn")){$r=r,Bn();return}if(n.target.closest(".desk-delete-cancel-btn")){$r=null,Bn();return}const a=n.target.closest(".desk-delete-confirm-btn");if(a){a.disabled=!0,a.textContent=fe("desk.deleting");try{try{await Df(Ls(Mr,"applicationNotes",r))}catch(m){console.warn("Note delete warning:",m)}await Df(Ls(Mr,"applications",r)),$r=null,$i(fe("desk.deleted"))}catch(m){a.disabled=!1,a.textContent=fe("desk.confirmDelete"),$i(fe("desk.deleteErr"),!0);try{Zi(m,Ji.DELETE,`applications/${r}`)}catch{}}return}const c=n.target.closest(".desk-save-btn");if(!c)return;const u=((f=t.querySelector(".desk-select"))==null?void 0:f.value)||"pending",d=(((g=t.querySelector(".desk-note-input"))==null?void 0:g.value)||"").trim().slice(0,2e3);if(tc.includes(u)){c.disabled=!0;try{await tA(Ls(Mr,"applications",r),{status:u,updatedAt:ec()}),await eA(Ls(Mr,"applicationNotes",r),{note:d,updatedAt:ec()}),Zs=r,$i(fe("desk.saveOk")),Bn(),setTimeout(()=>{Zs===r&&(Zs=null,Bn())},1800)}catch(m){c.disabled=!1,$i(fe("desk.saveErr"),!0);try{Zi(m,Ji.WRITE,`applications/${r}`)}catch{}}}});nc&&nc.addEventListener("click",Yu);rc&&rc.addEventListener("click",()=>{Co(!1),Yu()});oc&&oc.addEventListener("click",Yu);document.querySelectorAll(".lang-btn").forEach(n=>{n.addEventListener("click",()=>{const e=n.getAttribute("data-lang");$g(e),Ro("switch_language",{target_locale:e})})});const IA=document.getElementById("navbar"),AA=document.getElementById("scrollProgress");function Kg(){const n=window.scrollY,e=document.documentElement.scrollHeight-window.innerHeight;AA.style.width=`${e>0?Math.min(n/e*100,100):0}%`,IA.classList.toggle("is-scrolled",n>36)}window.addEventListener("scroll",Kg,{passive:!0});Kg();const bA=document.querySelectorAll(".nav-link[data-nav]"),SA=["methodology","tools","founder","services","cases"].map(n=>document.getElementById(n)).filter(Boolean),RA=new IntersectionObserver(n=>{n.forEach(e=>{if(e.isIntersecting){const t=e.target.id;bA.forEach(r=>{r.classList.toggle("is-active",r.getAttribute("data-nav")===t)})}})},{rootMargin:"-35% 0px -55% 0px"});SA.forEach(n=>RA.observe(n));const Qg=document.getElementById("mobileMenuBtn"),Xu=document.getElementById("mobileMenu"),PA=document.getElementById("menuIconOpen"),CA=document.getElementById("menuIconClose");function Co(n){Xu.classList.toggle("is-open",n),PA.style.display=n?"none":"block",CA.style.display=n?"block":"none",Qg.setAttribute("aria-expanded",String(n))}Qg.addEventListener("click",()=>Co(!Xu.classList.contains("is-open")));document.querySelectorAll(".mobile-link").forEach(n=>{n.addEventListener("click",()=>Co(!1))});document.addEventListener("keydown",n=>{n.key==="Escape"&&(Xu.classList.contains("is-open")&&Co(!1),rr!=null&&rr.classList.contains("is-open")&&Nc())});const $f=document.querySelectorAll(".filter-btn[data-filter]"),Ju=document.querySelectorAll("#casesGrid article"),zf=document.getElementById("caseCount");function Yg(n){zf&&(zf.textContent=`${String(n).padStart(2,"0")} / ${String(Ju.length).padStart(2,"0")}`)}$f.forEach(n=>{n.addEventListener("click",()=>{$f.forEach(r=>{r.classList.remove("active"),r.setAttribute("aria-pressed","false")}),n.classList.add("active"),n.setAttribute("aria-pressed","true");const e=n.getAttribute("data-filter"),t=t_(Ju,e);Yg(t),setTimeout(()=>Sn==null?void 0:Sn.refresh(),600)})});document.querySelectorAll(".service-cta").forEach(n=>{n.addEventListener("click",()=>{const e=n.getAttribute("data-select-type"),t=n.getAttribute("data-select-plan"),r=document.getElementById("decisionType"),i=document.getElementById("message");if(r&&e&&(r.value=e,r.classList.add("is-highlighted"),setTimeout(()=>r.classList.remove("is-highlighted"),1600)),i&&t){const s=`【意向方案：${t}】
`,a=i.value;a.trim()?/^【意向方案：[^\n]*】\n?/.test(a)&&(i.value=a.replace(/^【意向方案：[^\n]*】\n?/,s)):i.value=s}Ro("select_plan",{decision_type:e||"unknown",plan_name:t||e||"unknown",locale:Nn})})});const Xg=new IntersectionObserver(n=>{n.forEach(e=>{if(!e.isIntersecting)return;const t=e.target,r=parseInt(t.getAttribute("data-target"),10),i=1150,s=performance.now();function a(c){const u=Math.min((c-s)/i,1);t.textContent=String(Math.round((1-Math.pow(1-u,3))*r)),u<1&&requestAnimationFrame(a)}requestAnimationFrame(a),Xg.unobserve(t)})},{threshold:.45});document.querySelectorAll(".counter").forEach(n=>Xg.observe(n));document.querySelectorAll(".faq-trigger").forEach(n=>{n.addEventListener("click",()=>{const e=n.closest(".faq-item");if(!e)return;const t=!e.classList.contains("is-open");document.querySelectorAll(".faq-item.is-open").forEach(r=>{var i;r!==e&&(r.classList.remove("is-open"),(i=r.querySelector(".faq-trigger"))==null||i.setAttribute("aria-expanded","false"))}),e.classList.toggle("is-open",t),n.setAttribute("aria-expanded",String(t)),setTimeout(()=>Sn==null?void 0:Sn.refresh(),420)})});document.querySelectorAll(".tier-card").forEach(n=>{n.addEventListener("pointermove",e=>{const t=n.getBoundingClientRect();n.style.setProperty("--mx",`${e.clientX-t.left}px`),n.style.setProperty("--my",`${e.clientY-t.top}px`)},{passive:!0})});const ca=document.getElementById("copyEmailBtn");ca&&ca.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(Un.contactEmail),ca.textContent=fe("footer.copied"),Ro("copy_contact_email",{method:"footer_copy",locale:Nn}),setTimeout(()=>{ca.textContent=fe("footer.copy")},1800)}catch{}});const jf=document.getElementById("footerEmail");jf&&jf.addEventListener("click",()=>{Ro("click_contact_email",{method:"footer_mailto",locale:Nn})});const Jg=document.querySelectorAll(".hud-stage-btn[data-stage]"),Hf=document.getElementById("hudProgressFill"),Wf=document.getElementById("hudReplayBtn"),to=document.getElementById("hudPauseBtn");function Zg(n){Jg.forEach(e=>{const t=Number(e.getAttribute("data-stage"))===n;e.classList.toggle("is-active",t),e.setAttribute("aria-pressed",String(t))})}const ir=Dy({onStageChange:Zg,onProgress:n=>{Hf&&(Hf.style.width=`${n.toFixed(1)}%`)}});Jg.forEach(n=>{n.addEventListener("click",()=>{const e=Number(n.getAttribute("data-stage"));ir==null||ir.setStage(e,!0),Zg(e)})});Wf&&Wf.addEventListener("click",()=>{ir==null||ir.replay(),to&&(to.textContent="❚❚")});to&&to.addEventListener("click",()=>{const n=ir==null?void 0:ir.togglePause();to.textContent=n?"▶":"❚❚"});vA();Ca=Zy({getLang:()=>Nn});$g(_A());Yg(Ju.length);Sn=Jy({hero3d:ir});e_();
