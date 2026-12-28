/*
 * Arthemii Ionaere — the entrance to the 3D space (/space/).
 * Loaded on every page by i18n.js. A small clear-glass prism slowly turns in the
 * lower right corner; click it and the black, starry space opens up from the prism.
 *
 * The prism is ray-traced live in a tiny WebGL canvas: real refraction through the
 * glass (with slight colour dispersion, like an optical prism), reflections, total
 * internal reflection at the faces and a faint green tint of thick glass. Browsers
 * without WebGL keep the simple CSS prism.
 */
(function () {
  'use strict';
  if (window.__spacePortal) return;
  window.__spacePortal = true;
  if (/^\/space(\/|$)/.test(location.pathname)) return;

  var m = location.pathname.match(/^\/(de|es|fr|it)(\/|$)/);
  var pageLang = m ? m[1] : '';
  var HINT = {
    en: 'Enter the 3D space', de: 'In den 3D-Raum', es: 'Entrar al espacio 3D', fr: "Entrer dans l'espace 3D",
    it: 'Entra nello spazio 3D', ru: 'Войти в 3D-пространство', pt: 'Entrar no espaço 3D', nl: 'Naar de 3D-ruimte',
    pl: 'Wejdź do przestrzeni 3D', tr: '3D alana gir', ar: 'الدخول إلى الفضاء ثلاثي الأبعاد', he: 'כניסה למרחב התלת־ממדי', zh: '进入 3D 空间', ja: '3D 空間へ', ko: '3D 공간으로'
  };
  function lang() {
    var l = pageLang || (window.I18N && window.I18N.lang) || 'en';
    return HINT[l] ? l : (HINT[l.split('-')[0]] ? l.split('-')[0] : 'en');
  }
  function target() {
    var l = lang();
    // the space opens with the works that belong to this page (architecture, drawings, one exhibition …)
    var from = location.pathname.replace(/^\/(de|es|fr|it)(?=\/|$)/, '').replace(/index\.html$/, '').replace(/^\/+|\/+$/g, '');
    var q = (from ? ['from=' + from] : []).concat(l !== 'en' ? ['lang=' + l] : []);
    return '/space/' + (q.length ? '?' + q.join('&') : '');
  }

  var css =
    // The corner button
    '.sp-prism{position:fixed;right:16px;bottom:16px;z-index:950;width:120px;height:120px;display:block;cursor:pointer;perspective:420px;' +
    '-webkit-tap-highlight-color:transparent;transition:transform .45s cubic-bezier(.16,1,.3,1)}' +
    '.sp-prism:hover,.sp-prism:focus-visible{transform:scale(1.08);outline:none}' +
    '.sp-prism__stage{position:absolute;inset:0;transform-style:preserve-3d;transform:rotateX(-18deg);pointer-events:none}' +
    '.sp-prism__spin{position:absolute;left:50%;top:50%;width:0;height:0;transform-style:preserve-3d;animation:sp-spin 7s linear infinite}' +
    '.sp-prism:hover .sp-prism__spin{animation-duration:2.6s}' +
    '.sp-prism__face{position:absolute;left:-15px;top:-24px;width:30px;height:48px;border:1px solid rgba(255,255,255,.75);opacity:.9;overflow:hidden;backface-visibility:visible}' +
    '.sp-prism__f1{transform:rotateY(0deg) translateZ(8.7px);background:linear-gradient(160deg,rgba(255,80,60,.92),rgba(255,190,60,.86) 45%,rgba(60,90,255,.86))}' +
    '.sp-prism__f2{transform:rotateY(120deg) translateZ(8.7px);background:linear-gradient(160deg,rgba(40,200,170,.92),rgba(40,90,255,.86) 55%,rgba(170,60,255,.86))}' +
    '.sp-prism__f3{transform:rotateY(240deg) translateZ(8.7px);background:linear-gradient(160deg,rgba(255,220,80,.92),rgba(255,90,150,.86) 50%,rgba(60,200,255,.86))}' +
    '.sp-prism__glint{position:absolute;inset:0;background:linear-gradient(115deg,transparent 40%,rgba(255,255,255,.95) 50%,transparent 60%);' +
    'background-size:250% 100%;animation:sp-glint 3.5s ease-in-out infinite;mix-blend-mode:screen}' +
    '.sp-prism__shadow{position:absolute;left:50%;bottom:2px;width:40px;height:8px;margin-left:-20px;border-radius:50%;background:radial-gradient(rgba(0,0,0,.25),transparent 70%)}' +
    '.sp-prism__rays{position:absolute;left:50%;bottom:6px;width:46px;height:10px;margin-left:-23px;border-radius:50%;' +
    'background:conic-gradient(from 0deg,rgba(255,0,0,.35),rgba(255,200,0,.35),rgba(0,255,120,.35),rgba(0,120,255,.35),rgba(200,0,255,.35),rgba(255,0,0,.35));' +
    'filter:blur(3px);animation:sp-hue 7s linear infinite}' +
    '.sp-prism__hint{position:absolute;right:calc(100% + 8px);top:50%;transform:translate(4px,-50%);white-space:nowrap;padding:6px 11px;border-radius:999px;' +
    'background:#111;color:#fff;font:600 11px/1 system-ui,-apple-system,sans-serif;letter-spacing:.04em;opacity:0;' +
    'transition:opacity .25s ease,transform .25s ease;pointer-events:none}' +
    '.sp-prism:hover .sp-prism__hint,.sp-prism:focus-visible .sp-prism__hint,.sp-prism.is-hint .sp-prism__hint{opacity:1;transform:translate(0,-50%)}' +
    '@keyframes sp-spin{to{transform:rotateY(360deg)}}' +
    '@keyframes sp-glint{0%,100%{background-position:120% 0}50%{background-position:-20% 0}}' +
    '@keyframes sp-hue{to{filter:blur(3px) hue-rotate(360deg)}}' +
    // Entering: the black starry space opens as a circle from the prism
    '.sp-peel{position:fixed;inset:0;z-index:9999;pointer-events:none;' +
    'background:radial-gradient(2px 2px at 20% 30%,#fff 50%,transparent 51%),radial-gradient(1.5px 1.5px at 70% 20%,#fff 50%,transparent 51%),' +
    'radial-gradient(1.5px 1.5px at 40% 75%,#cfe3ff 50%,transparent 51%),radial-gradient(2px 2px at 85% 60%,#ffe6c7 50%,transparent 51%),' +
    'radial-gradient(1px 1px at 55% 45%,#fff 50%,transparent 51%),radial-gradient(1px 1px at 12% 82%,#fff 50%,transparent 51%),#000;' +
    'clip-path:circle(0 at var(--x,100%) var(--y,100%));transition:clip-path .75s cubic-bezier(.65,0,.35,1)}' +
    '.sp-peel.is-go{clip-path:circle(150vmax at var(--x,100%) var(--y,100%))}' +
    '.sp-peel--apart{width:100vw;height:100%;background:none;clip-path:none;transition:none}' +
    '.sp-space{position:fixed;inset:0;z-index:9998;background:#000;opacity:0;pointer-events:none}.sp-space iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:#000}' +
    'html.sp-inside{overflow:hidden!important;background:#000}html.sp-inside .sp-space{opacity:1;pointer-events:auto}.sp-space.is-leaving{opacity:0;transition:opacity .8s ease}' +
    'html.sp-inside body>*:not(.sp-space):not(.sp-peel){visibility:hidden!important}' +
    '@media (max-width:640px){.sp-prism{right:10px;bottom:10px;width:90px;height:90px}.sp-prism__stage{transform:rotateX(-18deg) scale(.86)}}' +
    // Ray-traced glass prism (WebGL)
    '.sp-prism--gl .sp-prism__stage{transform:none!important}' +
    '.sp-prism--gl .sp-prism__spin{display:none}' +
    '.sp-prism__gl{position:absolute;left:-16px;top:-28px;width:152px;height:152px;display:block;pointer-events:none}' +
    '.sp-prism--gl .sp-prism__shadow{bottom:6px;width:68px;height:14px;margin-left:-34px;background:radial-gradient(rgba(0,0,0,.22),transparent 70%)}' +
    '.sp-prism__rays{display:none!important}' +
    '@media (max-width:640px){.sp-prism__gl{left:-12px;top:-21px;width:114px;height:114px}}' +
    '@media print{.sp-prism{display:none}}';


  /* ---------- Ray-traced glass prism ---------- */
  var VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var FS = [
    'precision highp float;',
    'uniform vec2 uRes;uniform float uAng;uniform sampler2D uBg;uniform vec2 uC;uniform vec2 uV;uniform vec2 uS;uniform float uGlint;',
    'const float RIN=0.25;const float HH=0.75;',
    // the five planes of an equilateral triangular prism (outward normal n, offset d)
    'void pl(int i,out vec3 n,out float d){',
    '  if(i==0){n=vec3(0.,0.,1.);d=RIN;}',
    '  else if(i==1){n=vec3(-0.8660254,0.,-0.5);d=RIN;}',
    '  else if(i==2){n=vec3(0.8660254,0.,-0.5);d=RIN;}',
    '  else if(i==3){n=vec3(0.,1.,0.);d=HH;}',
    '  else{n=vec3(0.,-1.,0.);d=HH;}}',
    'vec3 rotY(vec3 v,float a){float c=cos(a),s=sin(a);return vec3(c*v.x+s*v.z,v.y,-s*v.x+c*v.z);}',
    // studio surroundings: light walls, dark table, softboxes and dark flags give the glass its contrast
    'vec3 sky(vec3 d){',
    '  float y=d.y;float az=atan(d.x,d.z);',
    '  vec3 c=mix(vec3(0.9,0.905,0.92),vec3(1.),smoothstep(0.,0.6,y));',
    '  c*=1.-0.5*exp(-pow(y/0.05,2.));',
    '  float up=smoothstep(-0.02,0.1,y);',
    '  c+=vec3(2.4)*smoothstep(0.24,0.13,abs(az-1.15))*up*smoothstep(0.95,0.45,y);',
    '  c+=vec3(1.7)*smoothstep(0.15,0.07,abs(az+2.25))*up;',
    '  c*=1.-0.93*smoothstep(0.32,0.18,abs(az-2.55))*up;',
    '  c*=1.-0.85*smoothstep(0.22,0.12,abs(az+0.55))*up*smoothstep(0.9,0.3,y);',
    '  c*=1.-0.8*smoothstep(0.17,0.09,abs(az-0.3))*smoothstep(0.04,0.3,y)*smoothstep(0.8,0.45,y);',
    '  c+=vec3(1.3)*smoothstep(0.85,0.97,y);',
    '  return c;}',
    // what a ray leaving the glass at point o (world space) in direction d sees: the site itself.
    // The page lies behind the prism like a backdrop; uBg is a small live picture of the photos
    // and videos currently on screen, so the glass refracts what you scroll past.
    'vec3 env(vec3 o,vec3 d){',
    '  vec3 bg=vec3(0.98);',
    '  if(d.z<-0.03){',
    // where the light came from on screen: the exit point spreads a large piece of the screen over each
    // face, the refracted direction shifts it — so the glass shows the site, broken up by its faces
    '    vec2 px=uC+vec2(o.x*uS.x+d.x*uS.y,-(o.y*uS.x+d.y*uS.y));vec2 uv=px/uV;',
    '    vec2 out2=max(-uv,uv-1.);float o2=max(out2.x,out2.y);',
    '    vec3 c=texture2D(uBg,clamp(uv,0.002,0.998)).rgb;',
    '    return mix(c,bg,smoothstep(0.,0.15,o2));}',
    '  return mix(sky(d),bg,0.35);}',
    'float fres(float c){c=clamp(1.-c,0.,1.);return 0.04+0.96*c*c*c*c*c;}',
    'bool enter(vec3 ro,vec3 rd,out float t,out vec3 nE){',
    '  float tE=-1e9,tX=1e9;vec3 n;float d;nE=vec3(0.);',
    '  for(int i=0;i<5;i++){pl(i,n,d);float dn=dot(n,rd);float s=d-dot(n,ro);',
    '    if(abs(dn)<1e-6){if(s<0.)return false;continue;}',
    '    float tt=s/dn;if(dn<0.){if(tt>tE){tE=tt;nE=n;}}else{tX=min(tX,tt);}}',
    '  t=tE;return tE<tX&&tE>0.;}',
    'void leave(vec3 q,vec3 d,out float t,out vec3 nX){',
    '  t=1e9;nX=vec3(0.,1.,0.);vec3 n;float dd;',
    '  for(int i=0;i<5;i++){pl(i,n,dd);float dn=dot(n,d);',
    '    if(dn>1e-5){float tt=(dd-dot(n,q))/dn;if(tt<t){t=tt;nX=n;}}}}',
    'float edge(vec3 p,vec3 nE){',
    '  float m=1.;vec3 n;float d;',
    '  for(int i=0;i<5;i++){pl(i,n,d);if(dot(n,nE)<0.99)m=min(m,d-dot(n,p));}',
    '  return m;}',
    // one channel of light through the glass, following up to 5 internal reflections
    'float through(vec3 p,vec3 rd,vec3 n,float ior,int ch,float ab,float ang){',
    '  vec3 d=refract(rd,n,1./ior);vec3 q=p;float acc=0.,thr=1.,len=0.;',
    '  for(int b=0;b<5;b++){float t;vec3 nx;leave(q,d,t,nx);q+=d*t;len+=t;',
    '    vec3 o=refract(d,-nx,ior);',
    '    if(dot(o,o)>0.){float f=fres(dot(o,nx));vec3 e=env(rotY(q,ang),rotY(o,ang));',
    '      float ev=ch==0?e.r:(ch==1?e.g:e.b);acc+=thr*(1.-f)*ev*exp(-ab*len);thr*=f;}',
    '    d=reflect(d,-nx);q+=d*1e-4;}',
    '  return acc;}',
    'void main(){',
    '  vec3 col=vec3(0.);float cov=0.;',
    '  float tilt=0.3;vec3 cam=vec3(0.,sin(tilt),cos(tilt))*3.3;',
    '  vec3 fw=normalize(-cam),rt=normalize(cross(fw,vec3(0.,1.,0.))),up=cross(rt,fw);',
    '  for(int sx=0;sx<1;sx++)for(int sy=0;sy<1;sy++){',
    '    vec2 uv=(gl_FragCoord.xy+vec2(float(sx),float(sy))*0.5)/uRes*2.-1.;',
    '    uv.y+=0.04;',
    '    vec3 rd=normalize(fw+(uv.x*rt+uv.y*up)*0.33);',
    '    vec3 ro=rotY(cam,-uAng);rd=rotY(rd,-uAng);',
    '    float t;vec3 n;',
    '    if(enter(ro,rd,t,n)){',
    '      vec3 p=ro+rd*t;float F=fres(dot(-rd,n));',
    '      vec3 refl=env(rotY(p,uAng),rotY(reflect(rd,n),uAng));',
    '      vec3 tr=vec3(through(p,rd,n,1.44,0,0.06,uAng),through(p,rd,n,1.52,1,0.03,uAng),through(p,rd,n,1.62,2,0.05,uAng));',
    '      vec3 c=refl*F+tr*(1.-F);',
    // dichroic shimmer: thin-film colours that shift with the viewing angle and height, so the
    // whole prism plays in rainbow colours as it turns (like the dichroic glass in the works)
    '      float cv=abs(dot(rd,n));',
    '      float ph=1.7*cv+0.55*p.y+0.3*dot(n.xz,vec2(0.7,-0.4))+0.12*uAng+0.25*tr.g;',
    '      vec3 iri=0.5+0.5*cos(6.2832*(ph+vec3(0.,0.33,0.67)));',
    '      c=mix(c,c*(0.45+1.1*iri),0.6*uGlint);',
    // bright spectral glints like the dispersion at the prism's foot, sweeping up the whole height as it turns
    '      float fo=dot(n.xz,vec2(1.3,0.7));',
    '      float sw=sin(6.2832*(1.8*p.y+2.2*cv+0.16*uAng+fo));',
    '      float bnd=smoothstep(0.2,0.85,sw)*(0.7+0.3*sin(6.2832*(2.3*p.y-0.8*cv+fo)));',
    '      vec3 spc=clamp(abs(fract(0.9*p.y+1.4*cv+0.08*uAng+fo+vec3(0.,0.6667,0.3333))*6.-3.)-1.,0.,1.);',
    '      c=mix(c,spc*0.95,clamp(bnd,0.,1.)*0.95*uGlint);',
    // thick glass shows green-dark at its polished edges
    '      float e=smoothstep(0.005,0.035,edge(p,n));',
    '      c=mix(c*vec3(0.42,0.58,0.54)+vec3(0.04),c,e);',
    '      col+=c;cov+=1.;}}',
    '  if(cov==0.){gl_FragColor=vec4(0.);return;}',
    '  col/=cov;col=clamp((1.-exp(-1.8*col))/(1.-exp(-1.8)),0.,1.);',
    // clear glass: where it only shows light surroundings it lets the page through,
    // so over the white page it looks the same, over a photo the photo shows through
    '  vec3 k=1.-col;float g=clamp(max(max(k.r,k.g),k.b),0.1,1.);',
    '  float a=cov;gl_FragColor=vec4((col-1.+g)*a,g*a);}'
  ].join('\n');


  // Glint strength: 0 = clear glass that refracts the site, 1 = with rainbow bands over the glass
  var GLINT = 0;

  // Keeps a small (384 px wide) picture of the visible photos and videos of the page.
  // Only images from this site are drawn, so the picture can be handed to WebGL.
  function pagePicture(own) {
    var c = document.createElement('canvas'), x = c.getContext('2d');
    var vis = new Set(), seen = new WeakSet(), io = null, lastScan = 0;
    // posters of videos that are not playing yet and CSS background pictures are drawn from these
    var pics = new Map();
    function pic(url) {
      var im = pics.get(url);
      if (!im) { im = new Image(); im.decoding = 'async'; im.src = url; pics.set(url, im); }
      return im.complete && im.naturalWidth ? im : null;
    }
    function bgUrl(el) {
      var m = (el.getAttribute('style') || '').match(/background-image:\s*url\((['"]?)(.*?)\1\)/i);
      return m ? m[2] : '';
    }
    var txt = new Set(), all = [];
    // Only things near the prism (the lower right corner of the screen) are tracked — plus a
    // margin below, so what is about to scroll under it is ready. Keeping the set small makes
    // re-reading the page cheap enough to do all the time, even while scrolling.
    function makeIO() {
      if (!('IntersectionObserver' in window)) return null;
      if (io) io.disconnect();
      vis.clear(); txt.clear();
      var top = Math.max(0, window.innerHeight - 760), left = Math.max(0, window.innerWidth - 760);
      io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          var set = e.target.__spTxt ? txt : vis;
          if (e.isIntersecting) set.add(e.target); else set.delete(e.target);
        });
      }, { rootMargin: '-' + top + 'px 0px 400px -' + left + 'px' });
      all.forEach(function (el) { if (el.isConnected) io.observe(el); });
      return io;
    }
    makeIO();
    var rz = 0;
    window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(makeIO, 200); });
    function hasText(el) {
      for (var n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && n.nodeValue.trim()) return true;
      return false;
    }
    function scan() {
      document.querySelectorAll('img, video, [style*="background-image"]').forEach(function (el) {
        if (seen.has(el) || own.contains(el)) return;
        seen.add(el); all.push(el);
        if (io) io.observe(el); else vis.add(el);
      });
      document.querySelectorAll('h1, h2, h3, h4, p, li, blockquote, figcaption, a, button, label, span, div').forEach(function (el) {
        if (seen.has(el) || own.contains(el) || !hasText(el)) return;
        seen.add(el); el.__spTxt = true; all.push(el);
        if (io) io.observe(el); else txt.add(el);
      });
      blocks = Array.prototype.slice.call(document.querySelectorAll('main > section, footer'));
    }
    var blocks = [];
    function sameUrl(u) {
      if (!u) return false;
      try { return new URL(u, location.href).origin === location.origin; } catch (e) { return false; }
    }
    function sameSite(el) { return sameUrl(el.currentSrc || el.src || ''); }
    function bgColor() {
      var b = getComputedStyle(document.body).backgroundColor;
      return (!b || b === 'rgba(0, 0, 0, 0)' || b === 'transparent') ? '#fafafa' : b;
    }
    function filled(c) { return c && c !== 'transparent' && !/rgba\([^)]*,\s*0\)$/.test(c); }
    var bgc = '#fafafa';
    var rng = document.createRange();
    return {
      reset: function () { c = document.createElement('canvas'); x = c.getContext('2d'); },
      // paints the square piece of the page around the prism (L, T: its top-left corner on screen,
      // S: its size in CSS pixels) — photos, videos, posters, section colours and the lines of text
      paint: function (L, T, S) {
        var now = performance.now();
        if (!lastScan) { lastScan = now; scan(); bgc = bgColor(); }      // first time: right away
        else if (now - lastScan > 4000) {
          lastScan = now;
          var job = function () { scan(); bgc = bgColor(); };
          if (window.requestIdleCallback) requestIdleCallback(job, { timeout: 1500 }); else job();
        }
        var W = 256, k = W / S;
        if (c.width !== W || c.height !== W) { c.width = W; c.height = W; }
        function hit(r) { return !(r.right < L || r.left > L + S || r.bottom < T || r.top > T + S); }
        function box(r) { return [(r.left - L) * k, (r.top - T) * k, r.width * k, r.height * k]; }
        x.globalAlpha = 1;
        x.fillStyle = bgc; x.fillRect(0, 0, W, W);
        blocks.forEach(function (el) {
          var r = el.getBoundingClientRect(); if (!hit(r)) return;
          var b = getComputedStyle(el).backgroundColor; if (!filled(b)) return;
          var q = box(r); x.fillStyle = b; x.fillRect(q[0], q[1], q[2], q[3]);
        });
        vis.forEach(function (el) {
          if (!el.isConnected) { vis.delete(el); return; }
          var tag = el.tagName, src = el, w0 = 0, h0 = 0;
          if (tag === 'VIDEO') {
            if (el.readyState >= 2 && el.videoWidth && sameSite(el)) { w0 = el.videoWidth; h0 = el.videoHeight; }
            else if (el.poster && sameUrl(el.poster)) {
              // a video that has not started yet shows its poster on screen — reflect that
              src = pic(el.poster); if (src) { w0 = src.naturalWidth; h0 = src.naturalHeight; }
            }
          } else if (tag === 'IMG') {
            if (el.complete && sameSite(el)) { w0 = el.naturalWidth; h0 = el.naturalHeight; }
          } else {
            var bu = bgUrl(el);
            if (bu && sameUrl(bu)) { src = pic(bu); if (src) { w0 = src.naturalWidth; h0 = src.naturalHeight; } }
          }
          if (!src || !w0 || !h0) return;
          var r = el.getBoundingClientRect();
          if (r.width < 4 || r.height < 4 || !hit(r)) return;
          var cs = getComputedStyle(el);
          if (cs.visibility === 'hidden' || +cs.opacity === 0) return;
          // object-fit: cover (what the site uses) — crop the source to the box's shape
          var sx = 0, sy = 0, sw = w0, sh = h0, br = r.width / r.height, ir = w0 / h0;
          if (tag !== 'IMG' && tag !== 'VIDEO' ? cs.backgroundSize !== 'contain' : (cs.objectFit !== 'fill' && cs.objectFit !== 'contain')) {
            if (ir > br) { sw = h0 * br; sx = (w0 - sw) / 2; } else { sh = w0 / br; sy = (h0 - sh) / 2; }
          }
          var q = box(r);
          try { x.drawImage(src, sx, sy, sw, sh, q[0], q[1], q[2], q[3]); } catch (e) {}
        });
        // text: each line as a soft bar in the text's colour (at this size that is what letters look like)
        txt.forEach(function (el) {
          if (!el.isConnected) { txt.delete(el); return; }
          var r = el.getBoundingClientRect(); if (!r.width || !hit(r)) return;
          var cs = getComputedStyle(el);
          if (cs.visibility === 'hidden' || +cs.opacity === 0) return;
          x.fillStyle = el.closest('.hero__studio') ? '#111' : cs.color;
          for (var n = el.firstChild; n; n = n.nextSibling) {
            if (n.nodeType !== 3 || !n.nodeValue.trim()) continue;
            rng.selectNodeContents(n);
            var rs = rng.getClientRects();
            for (var i = 0; i < rs.length; i++) {
              var lr = rs[i]; if (!hit(lr)) continue;
              var q = box(lr), h = Math.max(1, q[3] * 0.5);
              x.fillRect(q[0], q[1] + (q[3] - h) / 2, q[2], h);
            }
          }
        });
        return c;
      }
    };
  }

  function glassPrism(a) {
    var cv = document.createElement('canvas');
    cv.className = 'sp-prism__gl';
    var gl;
    try { gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }) || cv.getContext('experimental-webgl'); } catch (e) { gl = null; }
    if (!gl) return;
    function sh(type, src) {
      var o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { if (window.console) console.warn('[space-portal]', gl.getShaderInfoLog(o)); return null; }
      return o;
    }
    var vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS);
    if (!vs || !fs) return;
    var pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var uRes = gl.getUniformLocation(pr, 'uRes'), uAng = gl.getUniformLocation(pr, 'uAng');
    var uC = gl.getUniformLocation(pr, 'uC'), uV = gl.getUniformLocation(pr, 'uV'), uS = gl.getUniformLocation(pr, 'uS');
    var uGlint = gl.getUniformLocation(pr, 'uGlint');
    gl.uniform1f(uGlint, typeof window.__spGlint === 'number' ? window.__spGlint : GLINT);

    // A small live picture of the photos and videos on screen, used as what the glass refracts
    var tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([250, 250, 250, 255]));
    gl.uniform1i(gl.getUniformLocation(pr, 'uBg'), 0);
    var page = pagePicture(a);

    a.querySelector('.sp-prism__stage').appendChild(cv);
    a.classList.add('sp-prism--gl');

    function size() {
      var w = cv.clientWidth || 76, r = Math.min(window.devicePixelRatio || 1, 2);
      var px = Math.round(w * r);
      if (cv.width !== px) { cv.width = cv.height = px; gl.viewport(0, 0, px, px); gl.uniform2f(uRes, px, px); }
    }
    var ang = 0.6, speed = 0, last = 0, raf = 0, hover = false;
    var BASE = Math.PI * 2 / 7, FAST = Math.PI * 2 / 2.6;
    /* keeps turning even when the phone has Reduce Motion switched on (owner's choice) */
    var still = false;
    var tick = 0;
    function draw(repaint) {
      size();
      var r = cv.getBoundingClientRect(), vw = window.innerWidth, vh = window.innerHeight;
      // the glass shows what is right behind it: a square piece of the page around the prism,
      // refracted by its faces — so it changes with whatever scrolls underneath
      // a wide piece of the page, so the glass always has real things from the site to refract
      var pw = r.width || 76, S = Math.max(340, pw * 4.6);
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      if (repaint || repaint === undefined || still) {
        paintedAt = performance.now();
        var pic = page.paint(cx - S / 2, cy - S / 2, S);
        if (pic) { try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic); } catch (e) { page.reset(); } }
      }
      gl.uniform2f(uC, S / 2, S / 2);
      gl.uniform2f(uV, S, S);
      gl.uniform2f(uS, pw * 1.1, pw * 1.3);
      gl.uniform1f(uAng, ang);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    // The prism turns smoothly every frame. What the glass refracts is re-read from the page
    // ~12 times a second (every frame for the first moments, so it is filled straight away),
    // also while scrolling, so the reflection keeps up with what passes behind it.
    var paintedAt = 0, bornAt = performance.now();
    function frame(now) {
      raf = 0;
      var dt = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now;
      var target = hover ? FAST : BASE;
      speed += (target - speed) * Math.min(1, dt * 3);
      ang = (ang + speed * dt) % (Math.PI * 2);
      draw(now - bornAt < 2500 || now - paintedAt > 80);
      if (!document.hidden) raf = requestAnimationFrame(frame);
    }
    function start() { if (!raf && !still) { last = 0; raf = requestAnimationFrame(frame); } }
    speed = BASE;
    draw();
    start();
    a.addEventListener('mouseenter', function () { hover = true; if (still) { draw(); } });
    a.addEventListener('mouseleave', function () { hover = false; });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) start(); });
    window.addEventListener('resize', draw);
    if (still) window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; draw(); }); }, { passive: true });
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); if (raf) cancelAnimationFrame(raf); raf = 0; a.classList.remove('sp-prism--gl'); cv.remove(); });
  }

  /* ---------- Leaving: the page itself comes apart into signs ----------
     A picture is taken of what is on the screen (photos, videos, colours and the words, drawn again on a canvas). From the prism
     outwards its columns begin to slide, break up and turn into the fine signs with which the space begins; behind them it is black. */
  function snapshot(own) {
    var W = window.innerWidth, H = window.innerHeight, k = Math.min(1.5, window.devicePixelRatio || 1, 1800 / Math.max(W, H));
    var c = document.createElement('canvas'), x = c.getContext('2d'), late = [], n = 0;
    c.width = Math.round(W * k); c.height = Math.round(H * k); x.setTransform(k, 0, 0, k, 0, 0);
    function same(u) { try { return !!u && (/^data:/.test(u) || new URL(u, location.href).origin === location.origin); } catch (e) { return false; } }
    function filled(q) { return q && q !== 'transparent' && !/rgba\([^)]*,\s*0\)$/.test(q); }
    x.fillStyle = '#fafafa'; x.fillRect(0, 0, W, H);
    [document.documentElement, document.body].forEach(function (e) { var b = getComputedStyle(e).backgroundColor; if (filled(b)) { x.fillStyle = b; x.fillRect(0, 0, W, H); } });
    function picture(src, w0, h0, r, how) {
      if (!w0 || !h0) return;
      // always the whole picture, larger than its box where it is cropped (its true size may differ from what naturalWidth says)
      var a = r.width / r.height, b = w0 / h0, w = r.width, h = r.height;
      if (how !== 'fill') { if ((b > a) === (how === 'contain')) h = w / b; else w = h * b; }
      x.save(); x.beginPath(); x.rect(r.left, r.top, r.width, r.height); x.clip();
      try { x.drawImage(src, r.left + (r.width - w) / 2, r.top + (r.height - h) / 2, w, h); } catch (e) {}
      x.restore();
    }
    var rng = document.createRange();
    function walk(el, clip, alpha, top) {
      if (n++ > 6000 || el === own || el.nodeType !== 1) return;
      var tag = el.tagName;
      if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'IFRAME') return;
      var cs = getComputedStyle(el);
      if (cs.display === 'none') return;
      if (!top && cs.position === 'fixed') { late.push([el, alpha]); return; }
      alpha *= +cs.opacity; if (alpha < 0.03) return;
      var r = el.getBoundingClientRect(), box = cs.display !== 'contents' && r.width > 0 && r.height > 0;
      if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') {
        clip = [Math.max(clip[0], r.left), Math.max(clip[1], r.top), Math.min(clip[2], r.right), Math.min(clip[3], r.bottom)];
        if (clip[2] <= clip[0] || clip[3] <= clip[1]) return;
      }
      if (cs.visibility !== 'hidden') {
        x.save(); x.beginPath(); x.rect(clip[0], clip[1], clip[2] - clip[0], clip[3] - clip[1]); x.clip(); x.globalAlpha = alpha;
        if (box && r.bottom > 0 && r.top < H && r.right > 0 && r.left < W) {
          if (el !== document.body && filled(cs.backgroundColor)) { x.fillStyle = cs.backgroundColor; x.fillRect(r.left, r.top, r.width, r.height); }
          if (tag === 'IMG' && el.complete && same(el.currentSrc || el.src)) picture(el, el.naturalWidth, el.naturalHeight, r, cs.objectFit);
          else if (tag === 'VIDEO' && el.readyState > 1 && same(el.currentSrc || el.src)) picture(el, el.videoWidth, el.videoHeight, r, cs.objectFit);
        }
        for (var t = el.firstChild; t; t = t.nextSibling) {
          if (t.nodeType !== 3 || !t.nodeValue.trim()) continue;
          rng.selectNodeContents(t);
          var all = rng.getBoundingClientRect();
          if (all.bottom < 0 || all.top > H || all.right < 0 || all.left > W) continue;
          x.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily; x.fillStyle = cs.color; x.textBaseline = 'middle';
          if ('letterSpacing' in x) x.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
          var re = /\S+/g, m;
          while ((m = re.exec(t.nodeValue)) && n++ < 9000) {
            rng.setStart(t, m.index); rng.setEnd(t, m.index + m[0].length);
            var q = rng.getBoundingClientRect(), word = cs.textTransform === 'uppercase' ? m[0].toUpperCase() : m[0];
            if (q.bottom > 0 && q.top < H && q.width) x.fillText(word, q.left, q.top + q.height / 2, q.width * 1.02);
          }
        }
        x.restore();
      }
      for (var e = el.firstElementChild; e; e = e.nextElementSibling) walk(e, clip, alpha, false);
    }
    walk(document.body, [0, 0, W, H], 1, true);
    late.forEach(function (l) { walk(l[0], [0, 0, W, H], l[1], true); });
    return c;
  }
  function signs() {   // the same 8 x 8 signs as in the space
    var c = document.createElement('canvas'), S = 64, g = c.getContext('2d'), seed = 11, i, j, x, y;
    function rnd(n) { seed = (seed * 16807) % 2147483647; return seed % n; }
    c.width = c.height = S * 8; g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512);
    g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 5; g.lineCap = g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '500 50px "Helvetica Neue", Arial, sans-serif';
    function at() { return [x + 15 + rnd(3) * 17, y + 9 + rnd(4) * 15.3]; }
    for (i = 0; i < 64; i++) {
      x = (i % 8) * S; y = (i >> 3) * S;
      if (i % 5 === 4) { g.fillText('IONAERE'[(i / 5 | 0) % 7], x + S / 2, y + S / 2 + 3); continue; }
      var p = at(), q, n = 3 + rnd(2); g.beginPath(); g.moveTo(p[0], p[1]);
      for (j = 0; j < n; j++) { q = at(); while (q[0] === p[0] && q[1] === p[1]) q = at(); if (j === 2 && rnd(2)) g.moveTo(q[0], q[1]); else g.lineTo(q[0], q[1]); p = q; }
      g.stroke();
    }
    return c;
  }
  var APART = [
    'precision highp float;uniform sampler2D pic;uniform sampler2D sig;uniform vec2 res;uniform vec2 cell;uniform vec2 o;uniform float t;uniform float far;',
    'float hash(vec2 v){vec3 q=fract(vec3(v.xyx)*0.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}',
    'vec3 see(vec2 p){return texture2D(pic,clamp(p/res,0.001,0.999)).rgb;}',
    'void main(){',
    '  vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);',           // from the top left corner
    '  float col=floor(p.x/cell.x),a=hash(vec2(col,3.)),b=hash(vec2(col,17.));',
    // when it starts here: a soft, uneven wave spreading from the prism
    '  float n=p.x/cell.x/6.,k0=hash(vec2(floor(n),9.)),k1=hash(vec2(floor(n)+1.,9.)),wave=mix(k0,k1,smoothstep(0.,1.,fract(n)));',
    '  float d=length((p-o)*vec2(1.,.8))/far,s=(t*1.75-d-.2*wave)/.52;',
    '  if(s<=0.){gl_FragColor=vec4(0.);return;}',
    '  float slide=s*s*mix(.02,.075,b)*res.y;',                       // the column slides down, faster and faster
    '  vec2 q=vec2(p.x,p.y-slide),id=vec2(col,floor(q.y/cell.y)),f=fract(vec2(p.x/cell.x,q.y/cell.y));',
    '  float h=hash(id),go=smoothstep(.15+.35*h,.65+.35*h,s);',         // 0 a piece of the page, 1 a sign
    '  vec2 c=(id+.5)*cell;vec3 tone=.5*see(c)+.25*see(c+cell*.3)+.25*see(c-cell*.3);',
    '  float dim=1.-smoothstep(.05,1.,s);vec3 piece=see(q)*dim*dim;',                   // the piece itself sinks into the dark
    '  float turn=floor(t*9.*mix(.5,2.,h)+h*9.),k=floor(hash(id+turn*7.)*64.);',
    '  float ink=smoothstep(.2,.8,texture2D(sig,(vec2(mod(k,8.),7.-floor(k/8.))+vec2(.04+.92*f.x,.96-.92*f.y))/8.).r);',
    '  float hue=3.*fract(a*.22+.5*p.y/res.y+.3*p.x/res.x+.4*dot(tone,vec3(.33))+t*.1);',
    '  vec3 V=vec3(.87,.44,1.),I=vec3(.35,.81,1.),G=vec3(1.,.73,.38);',
    '  vec3 glass=hue<1.?mix(V,I,hue):hue<2.?mix(I,G,hue-1.):mix(G,V,hue-2.);',
    '  float run=fract(q.y/res.y*1.3-t*1.6+a*7.);',
    '  vec3 sign_=mix(tone*.75+.2,glass*(.42+.5*run*run*run),smoothstep(.6,1.7,s));',
    '  float gone=smoothstep(1.6,3.4,s+.6*h);',                      // at the end they thin out into the dark, where the space begins
    '  vec3 r=piece+sign_*ink*smoothstep(.2,.9,go)*(1.-.7*gone);',
    '  gl_FragColor=vec4(r*(1.-smoothstep(.86,1.,t)),1.)*smoothstep(0.,.2,s);',
    '}'].join('\n');
  /* ---------- The space is laid over the page, so nothing is seen of another page loading ----------
     Everything heavy is fetched while the page still stands there; the frame itself is opened in the dark half of the
     dissolve, and begins its flight when that is over. The address changes along; "back" uncovers the page again. */
  function openSpace(href) {
    var root = document.documentElement, box = document.createElement('div'), frame = document.createElement('iframe'), shown = false, closed = false;
    ['/space/content.json', '/space/thumbs.json'].forEach(function (u) { try { fetch(u, { cache: 'no-cache' }).catch(function () {}); } catch (e) {} });
    [['modulepreload', 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js'], ['prefetch', href]].forEach(function (p) {
      var l = document.createElement('link'); l.rel = p[0]; l.href = p[1]; if (p[0] === 'modulepreload') l.crossOrigin = 'anonymous'; document.head.appendChild(l);
    });
    box.className = 'sp-space'; frame.title = '3D Space'; frame.allow = 'fullscreen; autoplay; gyroscope; accelerometer';
    box.appendChild(frame);
    var raf = window.requestAnimationFrame, held = [], films = [], bar = document.querySelector('meta[name="theme-color"]'), was = bar && bar.content, title = document.title;
    // the page underneath stands still meanwhile
    function hush(e) { var v = e.target; if (shown && v && v.tagName === 'VIDEO') { if (films.indexOf(v) < 0) films.push(v); v.pause(); } }
    function heard(e) { if (e.origin === location.origin && e.source === frame.contentWindow && e.data === 'space:leave') history.back(); }
    function gone() { if (shown && !closed && !(history.state && history.state.space)) close(); }
    function close() {
      closed = true;
      window.removeEventListener('message', heard); window.removeEventListener('popstate', gone); document.removeEventListener('playing', hush, true);
      root.classList.remove('sp-inside'); document.title = title; if (bar) bar.content = was;
      window.requestAnimationFrame = raf; held.forEach(function (f) { raf.call(window, f); });
      films.forEach(function (v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); });
      box.classList.add('is-leaving'); going = false;
      setTimeout(function () { box.remove(); }, 900);
    }
    return {
      load: function () { if (!frame.src) { frame.src = href + (href.indexOf('?') < 0 ? '?' : '&') + 'over=1'; document.body.appendChild(box); } },
      show: function () {
        this.load(); shown = true;
        root.classList.add('sp-inside'); if (bar) bar.content = '#000000';
        document.querySelectorAll('video').forEach(function (v) { if (!v.paused) { films.push(v); v.pause(); } });
        document.addEventListener('playing', hush, true);
        window.requestAnimationFrame = function (f) { if (closed) return raf.call(window, f); held.push(f); return 0; };
        window.addEventListener('message', heard); window.addEventListener('popstate', gone);
        try { history.pushState({ space: 1 }, '', href); } catch (e) {}
        document.title = '3D Space — Arthemii Ionaere';
        try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: '/space/', title: '3D Space' }); } catch (e) {}
        var tries = 0, tell = setInterval(function () { try { frame.contentWindow.postMessage('space:go', location.origin); } catch (e) {} if (++tries > 40) clearInterval(tell); }, 150);
        try { frame.focus(); } catch (e) {}
        setTimeout(function () { document.querySelectorAll('.sp-peel').forEach(function (n) { n.remove(); }); }, 60);
      }
    };
  }
  var going = false;
  function comeApart(a, half, then) {
    var cv = document.createElement('canvas'), gl, pic, W = window.innerWidth, H = window.innerHeight, d = Math.min(2, window.devicePixelRatio || 1);
    try {
      gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
      if (!gl) return false;
      var r = a.getBoundingClientRect(), pr = gl.createProgram(), ok = true;
      [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, APART]].forEach(function (s) {
        var o = gl.createShader(s[0]); gl.shaderSource(o, s[1]); gl.compileShader(o);
        if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { ok = false; if (window.console) console.warn('[space-portal]', gl.getShaderInfoLog(o)); }
        gl.attachShader(pr, o);
      });
      gl.linkProgram(pr);
      if (!ok || !gl.getProgramParameter(pr, gl.LINK_STATUS)) return false;
      gl.useProgram(pr);
      pic = snapshot(a);
      cv.width = Math.round(W * d); cv.height = Math.round(H * d); gl.viewport(0, 0, cv.width, cv.height);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      var l = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
      [pic, signs()].forEach(function (c, i) {
        gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, i);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        if (i) gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, i ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      });
    } catch (e) { return false; }
    function u(n) { return gl.getUniformLocation(pr, n); }
    var ox = (r.left + r.width / 2) * d, oy = (r.top + r.height / 2) * d, w = cv.width / Math.round(W / 12);
    gl.uniform1i(u('pic'), 0); gl.uniform1i(u('sig'), 1); gl.uniform2f(u('res'), cv.width, cv.height); gl.uniform2f(u('cell'), w, w * 1.35);
    gl.uniform2f(u('o'), ox, oy); gl.uniform1f(u('far'), Math.hypot(Math.max(ox, cv.width - ox), 0.8 * Math.max(oy, cv.height - oy)));
    cv.className = 'sp-peel sp-peel--apart';
    document.body.appendChild(cv);
    var ut = u('t'), from = 0, over = false;
    function end() { if (!over) { over = true; then(); var x = gl.getExtension('WEBGL_lose_context'); if (x) setTimeout(function () { x.loseContext(); }, 400); } }
    function draw(now) {
      if (!from) from = now;
      var t = Math.min(1, (now - from) / 3200); t = t * (0.55 + 0.45 * t);   // begins gently
      gl.uniform1f(ut, t); gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (t > 0.74) half();   // it is almost dark: now the space may be opened underneath
      if (t < 1) requestAnimationFrame(draw); else end();
    }
    requestAnimationFrame(draw);
    setTimeout(end, 5000);   // whatever happens, the way in stays open
    return true;
  }

  function init() {
    if (document.querySelector('.sp-prism')) return;
    var st = document.createElement('style');
    st.textContent = css;
    document.head.appendChild(st);

    var a = document.createElement('a');
    a.className = 'sp-prism';
    a.href = target();
    a.setAttribute('aria-label', HINT[lang()]);
    a.setAttribute('data-no-i18n', '');
    a.setAttribute('translate', 'no');
    a.innerHTML =
      '<span class="sp-prism__stage"><span class="sp-prism__rays"></span><span class="sp-prism__shadow"></span>' +
      '<span class="sp-prism__spin">' +
      '<span class="sp-prism__face sp-prism__f1"><i class="sp-prism__glint"></i></span>' +
      '<span class="sp-prism__face sp-prism__f2"><i class="sp-prism__glint"></i></span>' +
      '<span class="sp-prism__face sp-prism__f3"><i class="sp-prism__glint"></i></span>' +
      '</span></span><span class="sp-prism__hint"></span>';
    var hint = a.querySelector('.sp-prism__hint');
    hint.textContent = HINT[lang()];
    document.body.appendChild(a);
    glassPrism(a);

    // The language can change after this script runs (switcher, auto-detect)
    function refresh() { a.href = target(); hint.textContent = HINT[lang()]; a.setAttribute('aria-label', HINT[lang()]); }
    a.addEventListener('mouseenter', refresh);
    a.addEventListener('focus', refresh);

    // Once per visit, say what the prism is for
    try {
      if (!sessionStorage.getItem('spHint')) {
        sessionStorage.setItem('spHint', '1');
        setTimeout(function () { refresh(); a.classList.add('is-hint'); }, 1800);
        setTimeout(function () { a.classList.remove('is-hint'); }, 6800);
      }
    } catch (e) {}

    var room = null;
    function lay() { room.load(); }
    function show() { room.show(); }
    function go() {
      if (going) return;
      going = true;
      refresh();
      room = openSpace(a.getAttribute('href'));
      // the space writes the title of a single work or exhibition on the frame you fly in through
      try {
        var h = document.querySelector('main h1, h1'), f = (a.href.match(/[?&]from=([^&]*)/) || [])[1] || '';
        sessionStorage.setItem('spFrom', JSON.stringify({ from: decodeURIComponent(f).toLowerCase(), name: h ? h.textContent.replace(/\s+/g, ' ').trim() : '' }));
      } catch (e) {}
      if (comeApart(a, lay, show)) return;
      var r = a.getBoundingClientRect();
      var p = document.createElement('div');
      p.className = 'sp-peel';
      p.style.setProperty('--x', Math.round(r.left + r.width / 2) + 'px');
      p.style.setProperty('--y', Math.round(r.top + r.height / 2) + 'px');
      document.body.appendChild(p);
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { p.classList.add('is-go'); });
      });
      setTimeout(function () { location.href = a.href; }, 700);
    }
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return; // open in a new tab as usual
      e.preventDefault();
      go();
    });
    // forward again to a space that has been closed: then it is opened as a page of its own
    window.addEventListener('popstate', function () { if (history.state && history.state.space && !document.documentElement.classList.contains('sp-inside')) location.reload(); });
    // Coming back with the browser's back button: remove the overlay
    window.addEventListener('pageshow', function () {
      going = false;
      document.querySelectorAll('.sp-peel').forEach(function (n) { n.remove(); });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
