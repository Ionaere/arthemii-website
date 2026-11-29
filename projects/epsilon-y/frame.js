// Epsilon Y (2020), Arthemii Ionaere — Fig 2: one frame, close up, to show how the brass H-came is set.
// Mounts into #fs-frame. A frame of 10 mm square steel profile turned 45° (one corner points into the frame),
// welded from straight lengths cut at an angle, bent along its length. A brass H-came sits with its outer
// channel on the inner corner of the profile, its flanges resting on the two faces; 4 mm glass sits in the
// inner channel. A second H-came joins two pieces of glass across the frame. The frame is cut open in the
// middle of its long side so the section can be seen. Outline traced from the artist's photo of a frame.
// Units: 1 = 1 cm. Texts come from window.FS_L10N (figure.js).
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/+esm";
import { OrbitControls } from "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js/+esm";
import { RoomEnvironment } from "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/environments/RoomEnvironment.js/+esm";

const mount = document.getElementById("fs-frame");
if (mount) start(mount);

function start(mount) {
  const EN = {
    fTakeApart: "Take apart", fReset: "Reset view", fClose: "Close-up",
    fHint2: "Drag to rotate · scroll to zoom · E take apart · C close-up",
    fAssembled: "assembled", fApart: "taken apart {n}%",
    pFrame: "Frame", nFrame: "10 mm square profile set on edge, bent and welded",
    pCame: "Brass H-came", nCame: "sits with its channel on the inner corner of the profile",
    pGlass: "Slumped glass", nGlass: "bent to the frame's radius, covered with dichroic film",
  };
  const lang = () => (document.documentElement.lang || "en").slice(0, 2).toLowerCase();
  const t = (k, n) => {
    const L = window.FS_L10N || {};
    let s = (L[lang()] || {})[k] ?? (L.en || {})[k] ?? EN[k] ?? k;
    if (n !== undefined) s = s.replace("{n}", n);
    return s;
  };

  mount.innerHTML = `
  <div class="fs3d" data-no-i18n translate="no">
    <style>
      .fs3d{--ink:#1c1c1e;--muted:#8a8a8f;--line:#e2e2e2;--card:#fafafa;max-width:760px;margin:0 auto;font-family:ui-monospace,"SF Mono",Menlo,Consolas,monospace}
      .fs3d-card{position:relative;background:var(--card);box-shadow:0 0 0 1px var(--line);padding:44px 0 58px;overflow:hidden}
      .fs3d-view{position:relative;width:100%;aspect-ratio:4/3;max-height:78vh;cursor:grab;touch-action:none}
      .fs3d-view:active{cursor:grabbing}
      .fs3d-view canvas{display:block;width:100%!important;height:100%!important;outline:none}
      .fs3d-c{position:absolute;font-size:10.5px;letter-spacing:.06em;color:var(--muted);white-space:nowrap;pointer-events:none}
      .fs3d-c[data-c=fig]{top:18px;left:20px;color:#57575a}
      .fs3d-c[data-c=title]{top:18px;right:20px;text-transform:uppercase;letter-spacing:.12em}
      .fs3d-c[data-c=hint]{bottom:14px;left:20px;max-width:calc(52% - 30px);white-space:normal;line-height:1.45;text-transform:uppercase;letter-spacing:.1em}
      .fs3d-c[data-c=readout]{bottom:14px;right:20px;max-width:calc(48% - 20px);white-space:normal;line-height:1.45;text-align:right;color:#57575a;font-variant-numeric:tabular-nums}
      .fs3d-bar{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:14px}
      .fs3d-bar button{font:500 11px/1 inherit;font-family:inherit;letter-spacing:.08em;text-transform:uppercase;color:#57575a;background:transparent;border:1px solid #c4c4c8;padding:9px 13px;cursor:pointer}
      .fs3d-bar button[aria-pressed=true]{color:var(--ink);border-color:var(--ink)}
      .fs3d-fallback{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;color:var(--muted);font-size:12px}
      @media (max-width:560px){.fs3d-card{padding:40px 0 70px}.fs3d-view{aspect-ratio:1/1}.fs3d-c[data-c=hint]{bottom:40px;right:20px;max-width:none}.fs3d-c[data-c=readout]{max-width:calc(100% - 40px)}}
    </style>
    <div class="fs3d-card">
      <div class="fs3d-c" data-c="fig">Fig 2</div>
      <div class="fs3d-c" data-c="title"></div>
      <div class="fs3d-view" tabindex="0" aria-label="Epsilon Y, one frame, 3D model"></div>
      <div class="fs3d-c" data-c="hint"></div>
      <div class="fs3d-c" data-c="readout"></div>
    </div>
    <div class="fs3d-bar">
      <button type="button" data-act="apart" aria-pressed="false"></button>
      <button type="button" data-act="close" aria-pressed="false"></button>
      <button type="button" data-act="reset"></button>
    </div>
  </div>`;
  const view = mount.querySelector(".fs3d-view");
  const readout = mount.querySelector("[data-c=readout]");
  const hintEl = mount.querySelector("[data-c=hint]");
  const titleEl = mount.querySelector("[data-c=title]");
  const bApart = mount.querySelector("[data-act=apart]");
  const bClose = mount.querySelector("[data-act=close]");
  const bReset = mount.querySelector("[data-act=reset]");

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch (e) {
    view.innerHTML = `<div class="fs3d-fallback">WebGL is not available in this browser.</div>`;
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  view.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(30, 4 / 3, 0.05, 2000);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 1.2;
  controls.maxDistance = 420;
  controls.zoomSpeed = 1.1;
  controls.rotateSpeed = 0.7;
  scene.add(new THREE.HemisphereLight(0xffffff, 0xd8d4cc, 1.0));
  const key = new THREE.DirectionalLight(0xffffff, 1.5);
  key.position.set(-80, 120, 160);
  const rim = new THREE.DirectionalLight(0xffffff, 0.7);
  rim.position.set(120, -60, -100);
  scene.add(key, rim);

  // ---------- materials ----------
  const steel = new THREE.MeshStandardMaterial({ color: 0x232327, metalness: 0.6, roughness: 0.38, side: THREE.DoubleSide });
  const brass = new THREE.MeshStandardMaterial({ color: 0xd8b25a, metalness: 0.9, roughness: 0.26, emissive: 0x2a1c06, emissiveIntensity: 0.5, side: THREE.DoubleSide });
  const glassA = new THREE.MeshPhysicalMaterial({ color: 0x2f6fd0, roughness: 0.06, transparent: true, opacity: 0.7, side: THREE.DoubleSide, iridescence: 0.9, iridescenceIOR: 1.3, iridescenceThicknessRange: [220, 760], clearcoat: 0.5, depthWrite: false });
  const glassB = glassA.clone();
  glassB.color = new THREE.Color(0x6e2a9a);

  // ---------- the frame outline, flat, in cm (s along, t across) ----------
  const L = 110, W = 8, R = 160; // length, half width, bending radius along the length
  const REF = [[0, 1], [0.17, -1], [0.97, 0.36], [1, 1]];
  const poly = REF.map(([u, v]) => [u * L, v * W]);
  const lerp = (a, b, f) => a + (b - a) * f;
  const area2 = (p) => p.reduce((a, q, i) => { const n = p[(i + 1) % p.length]; return a + q[0] * n[1] - n[0] * q[1]; }, 0);
  function insetPoly(p, d) {
    const sg = area2(p) > 0 ? 1 : -1, n = p.length, lines = [];
    for (let i = 0; i < n; i++) {
      const a = p[i], b = p[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
      lines.push([a[0] + (-dy / len) * sg * d, a[1] + (dx / len) * sg * d, dx, dy]);
    }
    return lines.map((l, i) => {
      const m = lines[(i + n - 1) % n], den = m[2] * l[3] - m[3] * l[2];
      if (Math.abs(den) < 1e-9) return [l[0], l[1]];
      const k = ((l[0] - m[0]) * l[3] - (l[1] - m[1]) * l[2]) / den;
      return [m[0] + m[2] * k, m[1] + m[3] * k];
    });
  }
  const insetCache = new Map();
  const inset = (d) => { const k = d.toFixed(4); if (!insetCache.has(k)) insetCache.set(k, insetPoly(poly, d)); return insetCache.get(k); };
  function clipHalf(p, f) {
    const out = [];
    for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length], fa = f(a), fb = f(b);
      if (fa >= 0) out.push(a);
      if ((fa >= 0) !== (fb >= 0)) { const k = fa / (fa - fb); out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); }
    }
    return out;
  }
  function chord(p, f) {
    const pts = [];
    for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length], fa = f(a), fb = f(b);
      if ((fa >= 0) !== (fb >= 0)) { const k = fa / (fa - fb); pts.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); }
    }
    return pts.length >= 2 ? [pts[0], pts[1]] : null;
  }
  // flat (s, t) and height h above the glass plane -> 3D, the frame bent along its length
  const M = (s, tt, h = 0) => {
    const ph = (s - L / 2) / R, sn = Math.sin(ph), cs = Math.cos(ph);
    return new THREE.Vector3(R * sn - sn * h, tt, R * (1 - cs) + cs * h);
  };
  const push = (arr, ...vs) => { for (const v of vs) arr.push(v.x, v.y, v.z); };
  const geo = (pos) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g; };

  // ---------- sections, in cm: n = in the glass plane, positive into the frame; h = out of the plane ----------
  const HD = 0.5 * Math.SQRT2; // half diagonal of the 10 mm profile
  const PROFILE = [[HD, 0], [0, HD], [-HD, 0], [0, -HD]]; // turned 45°: one corner points into the frame
  const GAP = 0.225, FL = 0.06, LIP = HD - GAP; // channel half height, flange thickness, where the flanges touch the profile faces
  const HEART0 = HD + 0.125, HEART1 = HEART0 + 0.08, OUT = HEART1 + 0.35;
  const rect = (n0, n1, h0, h1) => [[n0, h0], [n1, h0], [n1, h1], [n0, h1]];
  const CAME = [rect(LIP, OUT, GAP, GAP + FL), rect(LIP, OUT, -GAP - FL, -GAP), rect(HEART0, HEART1, -GAP, GAP)];
  const GLASS_N = HEART1 + 0.04, GT = 0.2; // glass edge sits in the inner channel; 4 mm glass

  // cut open in the middle of the long straight side (the edge from vertex 3 to vertex 0)
  const CUT_EDGE = 3, CUT = [0.47, 0.53];

  // the cut is square to the edge: two planes across the long side, the same for the profile, the came and the glass
  const CE0 = poly[CUT_EDGE], CE1 = poly[(CUT_EDGE + 1) % poly.length];
  const CE_L = Math.hypot(CE1[0] - CE0[0], CE1[1] - CE0[1]);
  const CE_D = [(CE1[0] - CE0[0]) / CE_L, (CE1[1] - CE0[1]) / CE_L]; // along the cut edge
  const CUT_P = CUT.map((f) => [lerp(CE0[0], CE1[0], f), lerp(CE0[1], CE1[1], f)]); // the two cut planes, on the outline
  const along = (q) => (q[0] - CE0[0]) * CE_D[0] + (q[1] - CE0[1]) * CE_D[1];
  // where a line parallel to the cut edge (a -> b) meets a cut plane, as a fraction of a -> b
  const cutF = (a, b, c) => (along(c) - along(a)) / (along(b) - along(a));

  // sweep a convex section around the outline: corners mitred by offsetting the outline per section point
  function sweep(sec, mat) {
    const pos = [];
    const lines = sec.map(([n]) => inset(n));
    for (let i = 0; i < poly.length; i++) {
      const j = (i + 1) % poly.length;
      const len = Math.hypot(poly[j][0] - poly[i][0], poly[j][1] - poly[i][1]);
      // per section point k: from where to where along its own offset line; on the cut edge both pieces end on the cut planes
      const fc = (k, c) => cutF(lines[k][i], lines[k][j], c);
      const ranges = i === CUT_EDGE
        ? [[() => 0, (k) => fc(k, CUT_P[0]), false, true], [(k) => fc(k, CUT_P[1]), () => 1, true, false]]
        : [[() => 0, () => 1, false, false]];
      for (const [lo, hi, capLo, capHi] of ranges) {
        const share = i === CUT_EDGE ? (capHi ? CUT[0] : 1 - CUT[1]) : 1;
        const m = Math.max(2, Math.ceil((len * share) / 1.5));
        const at = (k, g) => { const a = lines[k][i], b = lines[k][j], f = lerp(lo(k), hi(k), g); return M(lerp(a[0], b[0], f), lerp(a[1], b[1], f), sec[k][1]); };
        for (let q = 0; q < m; q++) {
          const ga = q / m, gb = (q + 1) / m;
          for (let k = 0; k < sec.length; k++) {
            const k2 = (k + 1) % sec.length;
            push(pos, at(k, ga), at(k, gb), at(k2, ga), at(k2, ga), at(k, gb), at(k2, gb));
          }
        }
        for (const [g, cap] of [[0, capLo], [1, capHi]]) if (cap) {
          for (let k = 1; k < sec.length - 1; k++) push(pos, at(0, g), at(k, g), at(k + 1, g));
        }
      }
    }
    return new THREE.Mesh(geo(pos), mat);
  }

  const pickable = [];
  const N = new THREE.Vector3(0, 0, 1);
  // the frame: stays put
  const frame = sweep(PROFILE, steel);
  frame.userData = { k: "pFrame" };
  scene.add(frame);
  pickable.push(frame);

  // the brass H-came along the outline
  const cameGroup = new THREE.Group();
  for (const r of CAME) { const m = sweep(r, brass); m.userData = { k: "pCame" }; cameGroup.add(m); pickable.push(m); }
  scene.add(cameGroup);

  // the glass in two pieces, joined by a straight H-came across the frame
  const glassGroup = new THREE.Group();
  // the glass is cut open with the frame: a notch at the cut, so at the cut face its edge is seen inside the came channel
  const NOTCH = 2.6; // how far into the glass the notch goes, from the outline, cm
  const gp = (() => {
    const g = inset(GLASS_N), a = g[CUT_EDGE], b = g[(CUT_EDGE + 1) % g.length];
    const c = g.reduce((s, q) => [s[0] + q[0] / g.length, s[1] + q[1] / g.length], [0, 0]);
    let inN = [-CE_D[1], CE_D[0]]; // the inward normal of the cut edge
    if ((c[0] - a[0]) * inN[0] + (c[1] - a[1]) * inN[1] < 0) inN = [-inN[0], -inN[1]];
    const on = (cp) => { const f = cutF(a, b, cp); return [lerp(a[0], b[0], f), lerp(a[1], b[1], f)]; };
    const p0 = on(CUT_P[0]), p1 = on(CUT_P[1]), dn = NOTCH - GLASS_N;
    const deep = (p) => [p[0] + inN[0] * dn, p[1] + inN[1] * dn];
    const out = [];
    g.forEach((q, i) => { out.push(q); if (i === CUT_EDGE) out.push(p0, deep(p0), deep(p1), p1); });
    return out;
  })();
  const dA = [0.8 * L, -W], dB = [0.7 * L, W]; // the divider runs on the diagonal
  const dx = dB[0] - dA[0], dy = dB[1] - dA[1], dl = Math.hypot(dx, dy), pn = [-dy / dl, dx / dl];
  const side = (q) => (q[0] - dA[0]) * pn[0] + (q[1] - dA[1]) * pn[1];
  const DIV_GAP = 0.04 + 0.04;
  const pieces = [clipHalf(gp, (q) => side(q) - DIV_GAP), clipHalf(gp, (q) => -side(q) - DIV_GAP)];
  pieces.forEach((pc, idx) => {
    const pos = [];
    // the faces: the outline (with its notch) triangulated, each triangle subdivided so it follows the bend
    const tris = THREE.ShapeUtils.triangulateShape(pc.map(([x, y]) => new THREE.Vector2(x, y)), []);
    for (const h of [GT, -GT]) for (const [ia0, ib0, ic0] of tris) {
      const A = pc[ia0], B = pc[ib0], C = pc[ic0];
      const SUB = Math.max(1, Math.ceil(Math.max(Math.hypot(B[0] - A[0], B[1] - A[1]), Math.hypot(C[0] - B[0], C[1] - B[1]), Math.hypot(A[0] - C[0], A[1] - C[1])) / 4));
      const at = (ia, ib) => { const wb = ia / SUB, wc = ib / SUB, wa = 1 - wb - wc; return M(A[0] * wa + B[0] * wb + C[0] * wc, A[1] * wa + B[1] * wb + C[1] * wc, h); };
      for (let ia = 0; ia < SUB; ia++) for (let ib = 0; ib < SUB - ia; ib++) {
        push(pos, at(ia, ib), at(ia + 1, ib), at(ia, ib + 1));
        if (ib < SUB - ia - 1) push(pos, at(ia + 1, ib), at(ia + 1, ib + 1), at(ia, ib + 1));
      }
    }
    for (let e = 0; e < pc.length; e++) { // the glass edge
      const a = pc[e], d = pc[(e + 1) % pc.length], m = Math.max(2, Math.ceil(Math.hypot(d[0] - a[0], d[1] - a[1]) / 1.5));
      for (let q = 0; q < m; q++) {
        const p0 = [lerp(a[0], d[0], q / m), lerp(a[1], d[1], q / m)], p1 = [lerp(a[0], d[0], (q + 1) / m), lerp(a[1], d[1], (q + 1) / m)];
        push(pos, M(p0[0], p0[1], GT), M(p1[0], p1[1], GT), M(p0[0], p0[1], -GT), M(p0[0], p0[1], -GT), M(p1[0], p1[1], GT), M(p1[0], p1[1], -GT));
      }
    }
    const mesh = new THREE.Mesh(geo(pos), idx ? glassB : glassA);
    mesh.renderOrder = 2;
    mesh.userData = { k: "pGlass", glass: true };
    glassGroup.add(mesh);
    pickable.push(mesh);
  });
  // the divider came: an H-came with a channel on each side, one piece of glass in each
  const ch = chord(inset(HEART0 + 0.04), side);
  if (ch) {
    const DSEC = [rect(-0.39, 0.39, GAP, GAP + FL), rect(-0.39, 0.39, -GAP - FL, -GAP), rect(-0.04, 0.04, -GAP, GAP)];
    for (const sec of DSEC) {
      const pos = [], m = 60;
      const at = (k, f) => { const s = lerp(ch[0][0], ch[1][0], f) + pn[0] * sec[k][0], tt = lerp(ch[0][1], ch[1][1], f) + pn[1] * sec[k][0]; return M(s, tt, sec[k][1]); };
      for (let q = 0; q < m; q++) for (let k = 0; k < 4; k++) {
        const k2 = (k + 1) % 4, fa = q / m, fb = (q + 1) / m;
        push(pos, at(k, fa), at(k, fb), at(k2, fa), at(k2, fa), at(k, fb), at(k2, fb));
      }
      for (const f of [0, 1]) push(pos, at(0, f), at(1, f), at(2, f), at(0, f), at(2, f), at(3, f));
      const mesh = new THREE.Mesh(geo(pos), brass);
      mesh.userData = { k: "pCame" };
      glassGroup.add(mesh);
      pickable.push(mesh);
    }
  }
  scene.add(glassGroup);

  // ---------- views ----------
  const cutFace = M(L * CUT[0], W - 0.7, 0); // the cut face, in the middle of the long side
  const VIEWS = {
    home: { pos: new THREE.Vector3(-36, -92, 150), target: new THREE.Vector3(0, 0, 4) },
    close: { pos: cutFace.clone().add(new THREE.Vector3(6.2, 2.4, 3.8)), target: cutFace.clone() },
  };
  camera.position.copy(VIEWS.home.pos);
  controls.target.copy(VIEWS.home.target);
  controls.update();
  const fit = () => {
    const w = view.clientWidth || 700, h = view.clientHeight || 525;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < 520 ? 44 : 30;
    camera.updateProjectionMatrix();
  };
  fit();
  new ResizeObserver(fit).observe(view);

  // ---------- interaction ----------
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let apart = 0, apartTo = 0, closeOn = false, fly = null, hot = null, idle = 0;
  const say = () => {
    const text = hot ? t(hot.userData.k) + " — " + t("n" + hot.userData.k.slice(1)) : (apart > 0.02 ? t("fApart", Math.round(apart * 100)) : t("fAssembled"));
    if (readout.textContent !== text) readout.textContent = text;
    hintEl.style.visibility = hot ? "hidden" : "";
  };
  const relabel = () => {
    bApart.textContent = t("fTakeApart");
    bClose.textContent = t("fClose");
    bReset.textContent = t("fReset");
    hintEl.textContent = t("fHint2");
    titleEl.textContent = "Epsilon Y · " + t("pFrame");
    say();
  };
  relabel();
  new MutationObserver(relabel).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  const take = () => { controls.autoRotate = false; clearTimeout(idle); idle = setTimeout(() => { controls.autoRotate = !still && !closeOn; }, 12000); };
  const goTo = (v) => { fly = { from: { pos: camera.position.clone(), target: controls.target.clone() }, to: v, t: still ? 1 : 0 }; };
  const toggleApart = () => { apartTo = apartTo > 0.5 ? 0 : 1; take(); };
  const toggleClose = () => { closeOn = !closeOn; goTo(closeOn ? VIEWS.close : VIEWS.home); take(); };
  const reset = () => { closeOn = false; goTo(VIEWS.home); take(); };
  bApart.addEventListener("click", toggleApart);
  bClose.addEventListener("click", toggleClose);
  bReset.addEventListener("click", reset);
  view.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    if (k === "e" || k === "у") { toggleApart(); e.preventDefault(); }
    if (k === "c" || k === "с") { toggleClose(); e.preventDefault(); }
    if (k === "r" || k === "к") { reset(); e.preventDefault(); }
  });
  controls.addEventListener("start", () => { fly = null; take(); });
  controls.autoRotate = !still;
  controls.autoRotateSpeed = 0.5;

  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  let ptrDirty = false, ptrIn = false, last = null;
  view.addEventListener("pointermove", (e) => { const rc = view.getBoundingClientRect(); ptr.set(((e.clientX - rc.left) / rc.width) * 2 - 1, -((e.clientY - rc.top) / rc.height) * 2 + 1); ptrDirty = true; ptrIn = true; });
  view.addEventListener("pointerleave", () => { ptrIn = false; ptrDirty = true; });
  const hover = () => {
    if (!ptrDirty) return;
    ptrDirty = false;
    let found = null;
    if (ptrIn) { ray.setFromCamera(ptr, camera); const hits = ray.intersectObjects(pickable, false); found = hits.length ? hits[0].object : null; }
    if (found === last) return;
    if (last && last.userData.mat0) last.material = last.userData.mat0;
    if (found && !found.userData.glass) { found.userData.mat0 = found.userData.mat0 || found.material; const hl = found.userData.mat0.clone(); hl.emissive = new THREE.Color(0x6b5a2a); hl.emissiveIntensity = 0.6; found.material = hl; }
    last = found; hot = found; say();
  };

  let lastT = 0, visible = true;
  new IntersectionObserver((es) => { visible = es[es.length - 1].isIntersecting; }, { rootMargin: "100px 0px" }).observe(view);
  const ease = (x) => x * x * (3 - 2 * x);
  function loop(now) {
    requestAnimationFrame(loop);
    if (!visible) { lastT = 0; return; }
    const dt = lastT ? Math.min((now - lastT) / 1000, 1 / 30) : 1 / 60;
    lastT = now;
    apart = still ? apartTo : apart + (apartTo - apart) * (1 - Math.exp(-dt / 0.28));
    // glass lifts out of the came, then the came lifts off the corner of the profile
    const close = closeOn ? 0.12 : 1;
    glassGroup.position.copy(N).multiplyScalar(ease(Math.min(1, apart * 1.25)) * 7 * close);
    cameGroup.position.copy(N).multiplyScalar(ease(Math.max(0, apart * 1.25 - 0.25)) * 3.2 * close);
    if (fly) {
      fly.t = Math.min(1, fly.t + dt / 1.1);
      const e = 1 - Math.pow(1 - fly.t, 3);
      camera.position.lerpVectors(fly.from.pos, fly.to.pos, e);
      controls.target.lerpVectors(fly.from.target, fly.to.target, e);
      if (fly.t >= 1) fly = null;
    }
    controls.update();
    hover();
    if (!hot) say();
    bApart.setAttribute("aria-pressed", apartTo > 0.5 ? "true" : "false");
    bClose.setAttribute("aria-pressed", closeOn ? "true" : "false");
    renderer.render(scene, camera);
  }
  requestAnimationFrame(loop);
}
