/* ═══════════════════════════════════════════════════════════════════════════
   THE 3D SCENE (the homepage's, and every page with 3D rails)

   One model travels down the page: it docks in the rail (.model-rail) of the
   section in view and wears that section's look (STATES). Until 2026-11 this
   was an inline script in src/pages/index.html; it moved here when each
   section's slot became something Studio can set (data/site.json, `slots`,
   handed to the page by the build as <script id="sbf-site">). Since
   2026-11-29 Mirbreak plays it too, with its own STATES
   (window.SBF_SCENE_STATES, set in src/pages/mirbreak.html) and its own
   slots (data/site.json, pages.mirbreak.slots); the homepage's slots stay in
   the top-level `slots`. The model's colours follow Studio's Theme where it
   sets them (themeHex).

   A section's slot can say what the model becomes there, or leave it as it
   always was. With nothing set the scene is exactly the one before:
     - what plays: a geometric model (the PE formation, the PE model, the
       Pythagoras solid) or one of the five figures rigged in Pythagoras
       Engine's Theater (assets/models/cast/, with their Theater clips);
       or nothing at all;
     - its look (shaded, wireframe, clay, one colour, or a figure's own module
       colours), its colour, size and speed, and which way it is seen
       (front, angled, top, side);
     - how it answers the visitor: turning with the scroll (the scene's own
       way), tipping towards the pointer, facing the reader, or not at all;
       what it does when the pointer comes near (spins, grows, nods, hops, or
       a figure's clip or its own motion played once); and elements of the
       page (a button, a link, a card) that set it off when hovered or
       clicked;
     - whether it is cut off at its slot's border;
     - and for a figure, a motion of its own: keyed on its skeleton in
       Studio (window.SBF_SCENE.pose…), played round its loop, with the
       scroll through its section, or once when something sets it off.

   Studio's editor drives the same object live: window.SBF_SCENE.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (typeof THREE === 'undefined') return;

  /* The sections the model docks in, in document order, and the look it wears
     in each. These are the homepage's; another page with 3D rails (Mirbreak)
     sets its own as window.SBF_SCENE_STATES before loading this file. `v` is
     the theme colour a look stands for (themeHex below). */
  const STATES = Array.isArray(window.SBF_SCENE_STATES) && window.SBF_SCENE_STATES.length ? window.SBF_SCENE_STATES : [
    { id:'hero',     color:[0.91,0.77,0.28], wire:0, rotY:0.0028, label:'SHADED · GOLD',   hex:'#e8c547', scale:1.85, v:'accent' },
    { id:'pythagoras-engine', color:[0.81,0.84,0.86], wire:1, rotY:0.0034, label:'WIRE · MIRROR',  hex:'#cfd6dc', scale:1.30, v:'mirror' },
    { id:'mirbreak',      color:[0.91,0.77,0.28], wire:0, rotY:0.0044, label:'SHADED · GOLD',  hex:'#e8c547', scale:1.10, v:'accent' },
    { id:'death-culture', color:[0.85,0.28,0.30], wire:1, rotY:0.0062, label:'WIRE · RED',     hex:'#d9484c', scale:1.00, v:'red' },
    { id:'superadobe',    color:[0.79,0.54,0.29], wire:0, rotY:0.0069, label:'SHADED · EARTH', hex:'#c98a4b', scale:1.20, v:'earth' },
    { id:'about',    color:[0.42,0.31,0.64], wire:0, rotY:0.0075, label:'SHADED · PURPLE', hex:'#6b4ea3', scale:1.05 },
    { id:'more',     color:[0.30,0.69,0.49], wire:1, rotY:0.0100, label:'WIRE · GREEN',    hex:'#4caf7d', scale:1.00, v:'green' },
    { id:'contact',  color:[0.30,0.66,0.85], wire:1, rotY:0.0130, label:'WIRE · CYAN',     hex:'#4ca8d8', scale:1.15 }
  ];

  /* The theme reaches the model (Studio's Theme, and a section's ◐ Colours,
     assets/js/site-theme.js). A section whose look stands for a theme colour
     (`v`) wears that colour where the theme or the section sets it, read from
     the section itself, and its own stock colour where nothing does, so with
     no theme the scene is exactly as built. The stylesheets' stock values, by
     night and by day, tell the two apart. */
  const THEME_STOCK = {
    accent: ['#e8c547', '#6b4ea3'], mirror: ['#cfd6dc', '#1e7a45'], red: ['#e05c5c', '#9e2b2b'],
    earth: ['#c98a4b', '#8a5a22'], green: ['#4caf7d', '#4caf7d'],
  };
  function themeHex(el, v, isDay) {
    if (!v || !el || !THEME_STOCK[v]) return null;
    let c = getComputedStyle(el).getPropertyValue('--' + v).trim().toLowerCase();
    if (/^#[0-9a-f]{3}$/.test(c)) c = '#' + c.slice(1).split('').map(x => x + x).join('');
    return /^#[0-9a-f]{6}$/.test(c) && c !== THEME_STOCK[v][isDay ? 1 : 0] ? c : null;
  }

  /** The geometric models a slot can show (assets/models/). */
  const MODELS = {
    'pythagoras_m21.gltf': 'PE formation',
    'pe_model.obj': 'PE model',
    'pythagoras.obj': 'Pythagoras solid',
    'pythagoras_m80.obj': 'PE formation, 80 modules',
    'superadobe-complex.obj': 'SuperAdobe dome complex',
  };
  const DEFAULT_MODEL = 'pythagoras_m21.gltf';
  const GLTF_LOADER = 'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js';

  function readSite() {
    try { const el = document.getElementById('sbf-site'); return el ? JSON.parse(el.textContent) : null; } catch (e) { return null; }
  }
  let SLOTS = (readSite() || {}).slots || {};
  const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const canvas = document.getElementById('scene-canvas');
  if (!canvas) return;
  const scene  = new THREE.Scene();
  const renderer = new THREE.WebGLRenderer({ canvas, alpha:true, antialias:true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.localClippingEnabled = true;

  const cam = new THREE.PerspectiveCamera(35, 1, 0.1, 200);
  cam.position.set(0, 0, 14);

  scene.add(new THREE.AmbientLight(0xffffff, 0.55));
  const key  = new THREE.DirectionalLight(0xfff2c8, 0.9);  key.position.set(4, 6, 8);   scene.add(key);
  const fill = new THREE.DirectionalLight(0x6688aa, 0.45); fill.position.set(-6, -2, 4); scene.add(fill);
  const rim  = new THREE.DirectionalLight(0xe8c547, 0.55); rim.position.set(0, 4, -8);   scene.add(rim);

  /* The Pop look's colours: violet first and most, with as much pink (hot,
     light and deep), then indigo, lavender and a little gold, so a figure reads as purple with pops of colour. */
  const POP_PALETTE = ['#7c3aed', '#ec4899', '#4c1d95', '#f472b6', '#a78bfa', '#db2777', '#7c3aed', '#f5c542', '#ec4899', '#5b21b6'].map(h => new THREE.Color(h));
  /* By day the chrome's white (its brightest sky and its glints) turns a dark
     purple-red and its pink a deeper pink, so they hold on the light paper; its
     gold stays. */
  const DAY_SHINE = '#5f0f40', DAY_PINK = '#a3155a';

  /* "Chrome": an abstract chrome, as a comic draws it. A matcap (the colour a
     surface shows for each way it faces the camera) worked out from the view
     reflected in the surface: a pale sky in hard bands, a dark horizon line a
     little under the middle, a hot ground under it (the slot's colour, pink,
     then the site's gold), and a white window glint up to the left. No
     gradients: every band is flat, so it reads as drawn chrome. */
  /* The ink outline: each skinned mesh's hull, pushed out along its normals
     (smoothed over each corner, so it stays closed), drawn back-faced in ink. */
  function inkMaterial() {
    const m = new THREE.MeshLambertMaterial({ color: 0x120a1f, emissive: 0x120a1f, side: THREE.BackSide, skinning: true });
    m.onBeforeCompile = sh => {
      sh.uniforms.ink = { value: 0.55 };
      sh.vertexShader = 'uniform float ink;\n' + sh.vertexShader.replace('#include <skinning_vertex>', '#include <skinning_vertex>\n transformed += normalize( objectNormal ) * ink;');
    };
    return m;
  }
  function inkHulls(group, inkMat) {
    const pairs = [], meshes = [];
    group.traverse(o => { if (o.isSkinnedMesh) meshes.push(o); });
    for (const o of meshes) {
      const g = o.geometry.clone(), p = g.getAttribute('position'), sum = new Map(), key = i => p.getX(i).toFixed(3) + ',' + p.getY(i).toFixed(3) + ',' + p.getZ(i).toFixed(3);
      g.computeVertexNormals();
      const nr = g.getAttribute('normal');
      for (let i = 0; i < p.count; i++) { const k = key(i), v = sum.get(k) || [0, 0, 0]; v[0] += nr.getX(i); v[1] += nr.getY(i); v[2] += nr.getZ(i); sum.set(k, v); }
      for (let i = 0; i < p.count; i++) { const v = sum.get(key(i)), l = Math.hypot(v[0], v[1], v[2]) || 1; nr.setXYZ(i, v[0] / l, v[1] / l, v[2] / l); }
      const ink = new THREE.SkinnedMesh(g, inkMat);
      ink.frustumCulled = false; ink.visible = false;
      o.parent.add(ink);
      ink.bind(o.skeleton, o.bindMatrix);
      pairs.push({ mesh: o, own: o.material, ink });
    }
    return pairs;
  }

  /* "Mirror" (2026-11-29): a figure faced as the real Mirbreak pieces are, in
     silvered glass. A matcap of the room a mirror shows from each way it faces:
     the white studio wall above (brightest high, greying toward the horizon), a
     dark band where the edge of the room meets the floor, the grey floor below,
     and a soft window glint; drawn flat-faceted, so each face of the figure
     catches one of them, as each tile of a sculpture does. */
  const mirrorTex = {};
  /* tone 'black': black glass, as the Space Fox's tiles are: the same room, seen darker,
     its white glints kept. */
  function mirrorMatcap(tone) {
    tone = tone === 'black' || tone === 'white' ? tone : 'silver';
    if (mirrorTex[tone]) return mirrorTex[tone];
    const N = 256, cv = document.createElement('canvas');
    cv.width = cv.height = N;
    const g = cv.getContext('2d'), img = g.createImageData(N, N);
    const C = h => new THREE.Color(h);
    const black = tone === 'black', white = tone === 'white';
    /* tone 'white': glazed white, as porcelain: the room only as soft greys, no dark horizon. */
    const wall = white ? [C('#ffffff'), C('#f6f6f6'), C('#eaeaec'), C('#dcdde0')] : black ? [C('#d6d7da'), C('#76787d'), C('#3b3c40'), C('#222326')] : [C('#fbfbfb'), C('#e9e9eb'), C('#d2d3d6'), C('#b6b8bc')];
    const floor = white ? [C('#c8cace'), C('#d3d5d8'), C('#dedfe2'), C('#e8e9eb')] : black ? [C('#060607'), C('#101012'), C('#1b1b1e'), C('#26262a')] : [C('#2a2b2e'), C('#5d5f64'), C('#8b8d92'), C('#a9abaf')];
    const tmp = new THREE.Color();
    for (let py = 0; py < N; py++) for (let px = 0; px < N; px++) {
      let x = (px + 0.5) / N * 2 - 1, y = 1 - (py + 0.5) / N * 2;
      const d = x * x + y * y;
      if (d > 0.999) { const l = Math.sqrt(d / 0.999); x /= l; y /= l; }
      const z = Math.sqrt(Math.max(0, 1 - x * x - y * y));
      const rx = 2 * z * x, ry = 2 * z * y;
      let c;
      if (ry > -0.06) { const t = Math.min(1, (1 - ry) / 1.06) * 3; const i = Math.min(2, Math.floor(t)); c = tmp.copy(wall[i]).lerp(wall[i + 1], t - i); }
      else if (ry > -0.2) c = tmp.copy(C(white ? '#bfc1c5' : black ? '#030304' : '#141416'));
      else { const t = Math.min(1, (-ry - 0.2) / 0.8) * 3; const i = Math.min(2, Math.floor(t)); c = tmp.copy(floor[i]).lerp(floor[i + 1], t - i); }
      // a soft window glint up to the left
      const gl = Math.exp(-((rx + 0.45) ** 2 + (ry - 0.55) ** 2) / 0.02) * (black ? 0.8 : white ? 0.25 : 0.5);
      const r = Math.min(1, c.r + gl), gg = Math.min(1, c.g + gl), b = Math.min(1, c.b + gl);
      const k = (py * N + px) * 4;
      img.data[k] = r * 255; img.data[k + 1] = gg * 255; img.data[k + 2] = b * 255; img.data[k + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    mirrorTex[tone] = new THREE.CanvasTexture(cv);
    return mirrorTex[tone];
  }

  function chromeMatcap(hex, day, hex2) {
    const N = 256, cv = document.createElement('canvas');
    cv.width = cv.height = N;
    const g = cv.getContext('2d'), img = g.createImageData(N, N);
    const C = new THREE.Color(hex);
    /* A near-black colour is a black chrome (2026-11-29, Mirbreak's rose): black glass
       with white glints, its ground in greys, no pink or gold; the same by day. */
    const black = 0.2126 * C.r + 0.7152 * C.g + 0.0722 * C.b < 0.06;
    const W = new THREE.Color(day && !black ? DAY_SHINE : '#ffffff'), INK = new THREE.Color('#120a1f');
    const PINK = new THREE.Color(day ? DAY_PINK : '#ec4899'), GOLD = new THREE.Color('#f5c542');
    /* A second colour (a slot's `color2`; 2026-12-03, Mirbreak's rose in its photograph's
       pine green and pomegranate red) is the ground in place of the pink and gold: the
       first colour deep, then the second deep, full, and catching the light. */
    const H = hex2 && !black ? new THREE.Color(hex2) : null;
    /* With two colours the sky keeps the first's hue (a pine green stays green, where
       mixing it with white would grey it), lighter band by band. */
    const hsl = C.getHSL({}), tone = l => new THREE.Color().setHSL(hsl.h, Math.max(hsl.s, 0.35), l);
    const sky = black ? [W, C.clone().lerp(W, 0.55), C.clone().lerp(W, 0.22), C.clone().lerp(W, 0.08)]
      : H ? [W, tone(0.78), tone(0.55), tone(0.34)]
      : [W, C.clone().lerp(W, 0.78), C.clone().lerp(W, 0.5), C.clone().lerp(W, 0.22)];
    const ground = black ? [C.clone(), C.clone().lerp(W, 0.06), C.clone().lerp(W, 0.14), C.clone().lerp(W, 0.3)]
      : H ? [C.clone().multiplyScalar(0.45), H.clone().multiplyScalar(0.62), H.clone(), H.clone().lerp(W, 0.35)]
      : [C.clone().multiplyScalar(0.45), C.clone().lerp(PINK, 0.6), PINK.clone().lerp(GOLD, 0.5), GOLD];
    for (let py = 0; py < N; py++) for (let px = 0; px < N; px++) {
      let x = (px + 0.5) / N * 2 - 1, y = 1 - (py + 0.5) / N * 2;
      const d = x * x + y * y;
      if (d > 0.999) { const l = Math.sqrt(d / 0.999); x /= l; y /= l; }
      const z = Math.sqrt(Math.max(0, 1 - x * x - y * y));
      const rx = 2 * z * x, ry = 2 * z * y;          // where the reflected view goes
      let c;
      if (ry > -0.08) c = ry > 0.78 ? sky[0] : ry > 0.46 ? sky[1] : ry > 0.16 ? sky[2] : sky[3];
      else if (ry > -0.2) c = INK;                     // the horizon
      else { const t = -ry; c = t < 0.34 ? ground[0] : t < 0.6 ? ground[1] : t < 0.84 ? ground[2] : ground[3]; }
      // The window glint: a hard, slanted slab of white up to the left.
      const gx = rx + 0.42, gy = ry - 0.5, ga = gx * 0.86 - gy * 0.5, gb = gx * 0.5 + gy * 0.86;
      if ((ga * ga) / 0.06 + (gb * gb) / 0.012 < 1) c = W;
      // And a small one down to the right, on the ground.
      if (((rx - 0.55) ** 2) / 0.012 + ((ry + 0.62) ** 2) / 0.004 < 1) c = W;
      const i = (py * N + px) * 4;
      img.data[i] = c.r * 255; img.data[i + 1] = c.g * 255; img.data[i + 2] = c.b * 255; img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    return new THREE.CanvasTexture(cv);
  }

  const root = new THREE.Group();
  scene.add(root);

  /* ── reading models ──────────────────────────────────────────────────────
     Minimal glTF 2.0 reader — the Pythagoras Engine export is a single mesh
     with embedded base64 buffers, so no external loader is needed for it. */
  function gltfBuffer(uri){
    const bin = atob(uri.split(',')[1]);
    const u8 = new Uint8Array(bin.length);
    for (let i=0;i<bin.length;i++) u8[i] = bin.charCodeAt(i);
    return u8;
  }
  function gltfAccessor(json, bufs, index){
    const acc = json.accessors[index];
    const view = json.bufferViews[acc.bufferView];
    const comps = { SCALAR:1, VEC2:2, VEC3:3, VEC4:4 }[acc.type];
    const bytes = { 5120:1, 5121:1, 5122:2, 5123:2, 5125:4, 5126:4 }[acc.componentType];
    const start = (view.byteOffset||0) + (acc.byteOffset||0);
    const slice = bufs[view.buffer].slice(start, start + acc.count * comps * bytes);
    const Ctor  = { 5120:Int8Array, 5121:Uint8Array, 5122:Int16Array,
                    5123:Uint16Array, 5125:Uint32Array, 5126:Float32Array }[acc.componentType];
    return new Ctor(slice.buffer, 0, acc.count * comps);
  }
  function parseGLTF(json){
    const bufs = json.buffers.map(b => gltfBuffer(b.uri));
    const prim = json.meshes[0].primitives[0];
    const pos  = gltfAccessor(json, bufs, prim.attributes.POSITION);
    const tris = prim.indices != null
      ? Array.from(gltfAccessor(json, bufs, prim.indices))
      : Array.from({ length: pos.length/3 }, (_, i) => i);
    return { verts: Array.from(pos), tris };
  }
  function parseOBJ(text){
    const verts = [], tris = [];
    for (const line of text.split('\n')) {
      const p = line.trim().split(/\s+/);
      if (p[0] === 'v') verts.push(+p[1], +p[2], +p[3]);
      else if (p[0] === 'f') {
        const idx = p.slice(1).map(x => parseInt(x.split('/')[0], 10) - 1);
        for (let k = 1; k < idx.length - 1; k++) tris.push(idx[0], idx[k], idx[k + 1]);
      }
    }
    return { verts, tris };
  }
  function buildGeometry(parsed){
    const positions = new Float32Array(parsed.tris.length*3);
    for (let i=0;i<parsed.tris.length;i++){
      const vi = parsed.tris[i]*3;
      positions[i*3]   = parsed.verts[vi];
      positions[i*3+1] = parsed.verts[vi+1];
      positions[i*3+2] = parsed.verts[vi+2];
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.computeVertexNormals();
    geo.computeBoundingBox();
    const bb = geo.boundingBox;
    const cx=(bb.min.x+bb.max.x)/2, cy=(bb.min.y+bb.max.y)/2, cz=(bb.min.z+bb.max.z)/2;
    geo.translate(-cx,-cy,-cz);
    const size = Math.max(bb.max.x-bb.min.x, bb.max.y-bb.min.y, bb.max.z-bb.min.z) || 1;
    geo.scale(4.6/size, 4.6/size, 4.6/size);
    geo.computeVertexNormals();
    return geo;
  }

  /* ── the things a slot can show, each made once ─────────────────────────
     Every one is a group under `root`, faded in while it is the one shown
     (`vis`), so changing what plays between two sections is a cross-fade. */
  const things = {};   // key → thing
  const thingKey = s => (!s || s.kind !== 'figure') ? 'model:' + ((s && s.model) || DEFAULT_MODEL) : 'figure:' + s.figure + (smoothOf(s) ? '@' + smoothOf(s) : '');

  function modelThing(file) {
    const k = 'model:' + file;
    if (things[k]) return things[k];
    const group = new THREE.Group();
    group.visible = false;
    root.add(group);
    const mat = new THREE.MeshStandardMaterial({ color: 0xe8c547, roughness: 0.45, metalness: 0.35, flatShading: true, transparent: true, opacity: 0.92 });
    const wireMat = new THREE.LineBasicMaterial({ color: 0xe8c547, transparent: true, opacity: 0 });
    const t = things[k] = { key: k, kind: 'model', group, mat, wireMat, vis: 0, ready: false, mats: [mat, wireMat] };
    const url = '/assets/models/' + file;
    fetch(url).then(r => file.endsWith('.gltf') ? r.json().then(parseGLTF) : r.text().then(parseOBJ)).then(parsed => {
      const geo = buildGeometry(parsed);
      t.mesh = new THREE.Mesh(geo, mat);
      /* What the model stands in, so a slot can tip it (`rotX`, `rotY`, `rotZ`, radians, about its middle). */
      t.orient = new THREE.Group();
      group.add(t.orient);
      /* Its corners, each once, for drips to fall from. */
      const pa = geo.getAttribute('position'), seen = new Set();
      t.corners = [];
      for (let i = 0; i < pa.count; i++) {
        const key = pa.getX(i).toFixed(3) + ',' + pa.getY(i).toFixed(3) + ',' + pa.getZ(i).toFixed(3);
        if (!seen.has(key)) { seen.add(key); t.corners.push(new THREE.Vector3(pa.getX(i), pa.getY(i), pa.getZ(i))); }
      }
      t.orient.add(t.mesh);
      t.orient.add(new THREE.LineSegments(new THREE.WireframeGeometry(geo), wireMat));
      /* A slot's `solid` wireframe: the model's faces drawn into depth only (no colour),
         nudged back a hair, so the lines on its far side are hidden behind its near
         faces and the wireframe reads as a solid, not see-through. */
      t.occ = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, side: THREE.DoubleSide }));
      t.occ.renderOrder = -1;
      t.occ.visible = false;
      t.orient.add(t.occ);
      t.ready = true;
    }).catch(e => console.warn('model load failed:', url, e));
    return t;
  }

  /* A model in "Pop" or "Chrome", the figures' looks, in the slot's colour: a
     toon and a chrome material and the ink outline (a dark hull pushed out along
     normals smoothed over each corner, drawn from behind), made the first time. */
  let toonGradTex = null;
  function toonGrad() {
    if (toonGradTex) return toonGradTex;
    const g = toonGradTex = new THREE.DataTexture(new Uint8Array([22, 22, 22, 255, 72, 72, 72, 255, 165, 165, 165, 255]), 3, 1, THREE.RGBAFormat);
    g.minFilter = g.magFilter = THREE.NearestFilter; g.generateMipmaps = false; g.needsUpdate = true;
    return g;
  }
  function dressModel(t) {
    t.popMat = new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: toonGrad(), side: THREE.DoubleSide });
    t.chromeMat = new THREE.MeshMatcapMaterial({ side: THREE.DoubleSide });
    const inkMat = new THREE.MeshLambertMaterial({ color: 0x120a1f, emissive: 0x120a1f, side: THREE.BackSide });
    inkMat.onBeforeCompile = sh => {
      sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed += normalize( objectNormal ) * 0.045;');
    };
    const g = t.mesh.geometry.clone(), p = g.getAttribute('position'), nr = g.getAttribute('normal'), sum = new Map();
    const key = i => p.getX(i).toFixed(3) + ',' + p.getY(i).toFixed(3) + ',' + p.getZ(i).toFixed(3);
    for (let i = 0; i < p.count; i++) { const k = key(i), v = sum.get(k) || [0, 0, 0]; v[0] += nr.getX(i); v[1] += nr.getY(i); v[2] += nr.getZ(i); sum.set(k, v); }
    for (let i = 0; i < p.count; i++) { const v = sum.get(key(i)), l = Math.hypot(v[0], v[1], v[2]) || 1; nr.setXYZ(i, v[0] / l, v[1] / l, v[2] / l); }
    t.ink = new THREE.Mesh(g, inkMat);
    t.ink.visible = false;
    (t.orient || t.group).add(t.ink);   // tipped with the model
    t.mats.push(t.popMat, t.chromeMat, inkMat);
  }

  let castInfo = null;
  let loaderJob = null;
  function loadCast() {
    if (castInfo) return Promise.resolve(castInfo);
    return fetch('/assets/models/cast/cast.json').then(r => r.json()).then(c => (castInfo = c));
  }
  function loadLoader() {
    if (THREE.GLTFLoader) return Promise.resolve();
    if (!loaderJob) loaderJob = new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = GLTF_LOADER; s.onload = res; s.onerror = rej;
      document.head.appendChild(s);
    });
    return loaderJob;
  }
  /* ── Smooth: PE's ◍ Smooth on a figure ────────────────────────────────────
     The Catmull-Clark surface over the formation's own faces, step for step
     as the Form makes it (pe-web/src/engine/smooth.ts): a face point per face,
     an edge point per edge, a new place for every corner, a quad per corner of
     every face. An edge with other than two faces on it is a crease: its edge
     point is its middle and the corners on it follow that line. Every new
     point's skin weights are made from its parents' by the same sums, so the
     painted heat map goes on to the surface, and each quad keeps its face's
     colour. The faces are found again from the file's polygon edges
     (extras.polyEdges): triangles joined across an edge that is not one are
     one face. Out comes a triangle soup, its normals smooth over the surface. */
  const smoothOf = s => Math.max(0, Math.min(3, (s && s.smooth) | 0));
  function smoothFigure(geo, levels) {
    const pos = geo.getAttribute('position'), col = geo.getAttribute('color');
    const si = geo.getAttribute('skinIndex'), sw = geo.getAttribute('skinWeight');
    if (!pos || !si || !sw) return geo;
    const idx = geo.index ? geo.index.array : null;
    const nT = (idx ? idx.length : pos.count) / 3;
    const cornerOf = (t, k) => (idx ? idx[t * 3 + k] : t * 3 + k);
    // Weld the corners by position (within EPS, across grid cells too).
    const EPS = 2e-3, cells = new Map(), wid = new Int32Array(pos.count);
    const V = [];   // [{p:[x,y,z], w:Map(joint → weight)}]
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const cx = Math.floor(x / EPS), cy = Math.floor(y / EPS), cz = Math.floor(z / EPS);
      let found = -1;
      for (let a = -1; a <= 1 && found < 0; a++) for (let b = -1; b <= 1 && found < 0; b++) for (let c = -1; c <= 1 && found < 0; c++) {
        const list = cells.get((cx + a) + ',' + (cy + b) + ',' + (cz + c));
        if (list) for (const v of list) { const p = V[v].p; if (Math.abs(p[0] - x) <= EPS && Math.abs(p[1] - y) <= EPS && Math.abs(p[2] - z) <= EPS) { found = v; break; } }
      }
      if (found < 0) {
        found = V.length;
        const w = new Map(), J = [si.getX(i), si.getY(i), si.getZ(i), si.getW(i)], K = [sw.getX(i), sw.getY(i), sw.getZ(i), sw.getW(i)];
        for (let k = 0; k < 4; k++) if (K[k] > 0) w.set(J[k], (w.get(J[k]) || 0) + K[k]);
        V.push({ p: [x, y, z], w });
        const key = cx + ',' + cy + ',' + cz;
        (cells.get(key) || cells.set(key, []).get(key)).push(found);
      }
      wid[i] = found;
    }
    const eKey = (a, b) => (a < b ? a + ',' + b : b + ',' + a);
    // The faces' own edges, from the file.
    const pe = geo.userData && geo.userData.polyEdges;
    const polyEdge = new Set();
    if (pe) for (let i = 0; i + 1 < pe.length; i += 2) polyEdge.add(eKey(wid[pe[i]], wid[pe[i + 1]]));
    // Triangles joined across an edge that is no face edge are one face.
    const tri = [], parent = [], byEdge = new Map();
    for (let t = 0; t < nT; t++) {
      const c0 = cornerOf(t, 0);
      tri.push({ v: [wid[c0], wid[cornerOf(t, 1)], wid[cornerOf(t, 2)]], c: col ? [col.getX(c0), col.getY(c0), col.getZ(c0)] : [1, 1, 1] });
      parent.push(t);
      for (let k = 0; k < 3; k++) { const key = eKey(tri[t].v[k], tri[t].v[(k + 1) % 3]); (byEdge.get(key) || byEdge.set(key, []).get(key)).push(t); }
    }
    const root = t => { while (parent[t] !== t) t = parent[t] = parent[parent[t]]; return t; };
    if (pe) for (const [key, ts] of byEdge) if (ts.length === 2 && !polyEdge.has(key)) parent[root(ts[0])] = root(ts[1]);
    const groups = new Map();
    for (let t = 0; t < nT; t++) { const r = root(t); (groups.get(r) || groups.set(r, []).get(r)).push(t); }
    let F = [];     // [{f:[corner…], c:[r,g,b]}]
    for (const ts of groups.values()) {
      if (ts.length > 1) {
        // The face's outline: the edges its triangles use once, walked as wound.
        const used = new Set();
        for (const t of ts) for (let k = 0; k < 3; k++) used.add(tri[t].v[k] + '>' + tri[t].v[(k + 1) % 3]);
        const next = new Map();
        let ok = true, nB = 0;
        for (const t of ts) for (let k = 0; k < 3; k++) {
          const a = tri[t].v[k], b = tri[t].v[(k + 1) % 3];
          if (used.has(b + '>' + a)) continue;
          if (next.has(a)) ok = false;
          next.set(a, b); nB++;
        }
        const loop = [];
        if (ok && nB >= 3) {
          let v = next.keys().next().value;
          for (let n = 0; n < nB; n++) { loop.push(v); v = next.get(v); if (v === undefined) break; }
          ok = v === loop[0] && loop.length === nB && new Set(loop).size === nB;
        } else ok = false;
        if (ok) { F.push({ f: loop, c: tri[ts[0]].c }); continue; }
      }
      for (const t of ts) F.push({ f: tri[t].v.slice(), c: tri[t].c });
    }
    // A point made from others: its place and its weights by the same sums.
    const mix = parts => {
      const p = [0, 0, 0], w = new Map();
      for (const [q, k] of parts) {
        p[0] += q.p[0] * k; p[1] += q.p[1] * k; p[2] += q.p[2] * k;
        for (const [j, x] of q.w) w.set(j, (w.get(j) || 0) + x * k);
      }
      return { p, w };
    };
    let P = V;
    for (let lv = 0; lv < levels; lv++) {
      const nV = P.length;
      const fp = F.map(f => mix(f.f.map(i => [P[i], 1 / f.f.length])));
      const E = new Map();
      F.forEach((f, fi) => { const k = f.f.length; for (let i = 0; i < k; i++) { const a = f.f[i], b = f.f[(i + 1) % k], key = eKey(a, b); const e = E.get(key); if (e) e.F.push(fi); else E.set(key, { a, b, F: [fi] }); } });
      const eIdx = new Map(), ep = [];
      for (const [key, e] of E) {
        eIdx.set(key, nV + ep.length);
        ep.push(e.F.length === 2 ? mix([[P[e.a], 0.25], [P[e.b], 0.25], [fp[e.F[0]], 0.25], [fp[e.F[1]], 0.25]]) : mix([[P[e.a], 0.5], [P[e.b], 0.5]]));
      }
      const touchF = P.map(() => []), touchE = P.map(() => []), crease = P.map(() => []);
      F.forEach((f, fi) => f.f.forEach(i => touchF[i].push(fi)));
      for (const e of E.values()) { touchE[e.a].push(e); touchE[e.b].push(e); if (e.F.length !== 2) { crease[e.a].push(e.b); crease[e.b].push(e.a); } }
      const vp = P.map((q, i) => {
        const cr = crease[i];
        if (cr.length) {
          if (cr.length !== 2) return mix([[q, 1]]);
          return mix([[q, 6 / 8 + 2 / 16], [P[cr[0]], 1 / 16], [P[cr[1]], 1 / 16]]);
        }
        const n = touchF[i].length;
        if (n < 3 || touchE[i].length !== n) return mix([[q, 1]]);
        const parts = [[q, (n - 3) / n]];
        for (const fi of touchF[i]) parts.push([fp[fi], 1 / (n * n)]);
        for (const e of touchE[i]) { parts.push([P[e.a], 1 / (n * n)]); parts.push([P[e.b], 1 / (n * n)]); }
        return mix(parts);
      });
      const fBase = nV + ep.length, NF = [];
      F.forEach((f, fi) => {
        const k = f.f.length;
        for (let i = 0; i < k; i++) {
          const prev = f.f[(i + k - 1) % k], cur = f.f[i], nxt = f.f[(i + 1) % k];
          NF.push({ f: [cur, eIdx.get(eKey(cur, nxt)), fBase + fi, eIdx.get(eKey(prev, cur))], c: f.c });
        }
      });
      P = vp.concat(ep, fp); F = NF;
    }
    // Normals smooth over the surface, each face's area counted.
    const nrm = P.map(() => [0, 0, 0]);
    for (const f of F) {
      const a = P[f.f[0]].p, b = P[f.f[1]].p, c = P[f.f[2]].p, d = P[f.f[3]].p;
      const u = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], v = [d[0] - b[0], d[1] - b[1], d[2] - b[2]];
      const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      for (const i of f.f) { nrm[i][0] += n[0]; nrm[i][1] += n[1]; nrm[i][2] += n[2]; }
    }
    // Each point's four heaviest joints, summing to one.
    const top = P.map(q => {
      const all = [...q.w].filter(x => x[1] > 0).sort((x, y) => y[1] - x[1]).slice(0, 4);
      const s = all.reduce((t, x) => t + x[1], 0) || 1;
      while (all.length < 4) all.push([0, 0]);
      return all.map(x => [x[0], x[1] / s]);
    });
    const nC = F.length * 6;
    const oP = new Float32Array(nC * 3), oN = new Float32Array(nC * 3), oC = new Float32Array(nC * 3), oJ = new Uint16Array(nC * 4), oW = new Float32Array(nC * 4);
    let o = 0;
    for (const f of F) for (const k of [0, 1, 2, 0, 2, 3]) {
      const i = f.f[k], q = P[i].p, n = nrm[i], l = Math.hypot(n[0], n[1], n[2]) || 1;
      oP.set(q, o * 3); oN.set([n[0] / l, n[1] / l, n[2] / l], o * 3); oC.set(f.c, o * 3);
      for (let j = 0; j < 4; j++) { oJ[o * 4 + j] = top[i][j][0]; oW[o * 4 + j] = top[i][j][1]; }
      o++;
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.BufferAttribute(oP, 3));
    out.setAttribute('normal', new THREE.BufferAttribute(oN, 3));
    out.setAttribute('color', new THREE.BufferAttribute(oC, 3));
    out.setAttribute('skinIndex', new THREE.BufferAttribute(oJ, 4));
    out.setAttribute('skinWeight', new THREE.BufferAttribute(oW, 4));
    out.computeBoundingSphere();
    return out;
  }

  /** A figure's name is its file's name without .gltf (assets/models/cast/);
      `lvl` is its Smooth level (0, the faces as built, to 3). */
  function figureThing(name, lvl) {
    lvl = lvl | 0;
    const k = 'figure:' + name + (lvl ? '@' + lvl : '');
    if (things[k]) return things[k];
    const group = new THREE.Group();
    group.visible = false;
    root.add(group);
    const t = things[k] = { key: k, kind: 'figure', name, group, vis: 0, ready: false, mats: [], bones: [], rest: [], actions: {}, mixer: null, info: null };
    Promise.all([loadCast(), loadLoader()]).then(([cast]) => {
      t.info = cast.find(c => c.file === name + '.gltf') || null;
      new THREE.GLTFLoader().load('/assets/models/cast/' + name + '.gltf', gltf => {
        const inner = gltf.scene;
        const info = t.info || {};
        inner.traverse(o => {
          if (o.isSkinnedMesh || o.isMesh) {
            o.frustumCulled = false; // skinned: its rest bounds are not where it is
            const smooth = lvl > 0 && o.isSkinnedMesh;
            if (smooth) o.geometry = smoothFigure(o.geometry, lvl);
            o.material = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: !smooth, roughness: 0.55, metalness: 0.1, side: THREE.DoubleSide, skinning: !!o.isSkinnedMesh });
            t.mats.push(o.material);
            if (o.isSkinnedMesh && !t.bones.length) t.bones = o.skeleton.bones.slice();
          }
        });
        t.rest = t.bones.map(b => b.quaternion.clone());
        /* Stood up a model's size: its height to the model's 4.6, its base's middle on the slot's point, facing the reader. */
        const h = info.height || 50;
        const k2 = 4.6 / h;
        const turnG = new THREE.Group();
        turnG.rotation.y = (info.turn || 0) + Math.PI;
        const base = info.base || [0, 0, 0];
        inner.position.set(-base[0], -base[1], -base[2]);
        turnG.add(inner);
        const scaleG = new THREE.Group();
        scaleG.scale.setScalar(k2);
        scaleG.position.y = -2.3;
        scaleG.add(turnG);
        group.add(scaleG);
        t.mixer = new THREE.AnimationMixer(inner);
        for (const clip of gltf.animations) t.actions[clip.name] = t.mixer.clipAction(clip);
        t.clips = gltf.animations.map(c => c.name);
        t.ready = true;
        if (pending.pose && pending.pose.key === k) pending.pose.resolve(t);
      }, undefined, e => console.warn('figure load failed:', name, e));
    }).catch(e => console.warn('figure load failed:', name, e));
    return t;
  }
  const thingFor = s => (s && s.kind === 'figure' && s.figure) ? figureThing(s.figure, smoothOf(s)) : modelThing((s && s.model) || DEFAULT_MODEL);

  /* ── where the slots are ──────────────────────────────────────────────── */
  /* The page's own slots, then any 3D slot put in a section added in Studio
     (assets/js/blocks.js, .sbf-slot): the model docks in those too, and its
     settings are kept under the slot's id as a section's are under its own. */
  let ALL = STATES;
  function getSections(){
    const own = STATES.map(s=>{
      const sectEl = s.id==='hero' ? document.querySelector('.hero') : document.getElementById(s.id);
      const railEl = sectEl ? sectEl.querySelector('.model-rail') : null;
      return { sectEl, railEl };
    });
    const extra = Array.from(document.querySelectorAll('.sbf-slot[data-sbf-slot]'));
    ALL = STATES.concat(extra.map(el => ({ id: el.dataset.sbfSlot, color:[0.91,0.77,0.28], wire:0, rotY:0.005, label:'SHADED · GOLD', hex:'#e8c547', scale:1.0, v:'accent' })));
    /* A slot whose model a visitor can turn by hand is marked, so its section lets
       a touch screen's sideways drags through to it (TURN_CSS). */
    const marks = own.map((o, i) => [STATES[i].id, o.railEl]).concat(extra.map(el => [el.dataset.sbfSlot, el]));
    for (const [id, el] of marks) {
      if (!el) continue;
      const on = !!(SLOTS[id] && SLOTS[id].hand && !SLOTS[id].hidden);
      if (el.hasAttribute('data-sbf-hand') !== on) el.toggleAttribute('data-sbf-hand', on);
    }
    return own.concat(extra.map(el => ({ sectEl: el.closest('section'), railEl: el })));
  }
  let sections = getSections();

  /* The section in view: the lowest whose top has passed the probe, by where it
     stands (Studio can reorder and hide sections). */
  /* A section that ends in a button (Open the builder, …) keeps the model until
     that button has risen past the top fifth of the window (on a phone, or the
     next slot has come well up the screen), and lets it go to the next slot then,
     wherever the next section's top stands. A section
     with no button hands over as before, when the next one's top passes 45%. */
  const lastButton = el => {
    if (!el || el.classList.contains('hero')) return null;
    const bs = el.querySelectorAll('a.btn, button.btn');
    return bs.length ? bs[bs.length - 1] : null;
  };
  function activeIndex(){
    const probe = window.scrollY + window.innerHeight*0.45;
    const doneLine = window.innerHeight*0.20;
    let idx = 0, best = -Infinity, prevBtn = null;
    for (let i=0;i<sections.length;i++){
      const el = sections[i].sectEl;
      if (!el || el.offsetParent === null && el !== document.body && getComputedStyle(el).display === 'none') continue;
      const top = el.getBoundingClientRect().top + window.scrollY;
      /* On a phone the next slot is in plain view well before the button has gone
         up that far: there the model also goes on once that slot's top has passed
         70% of the window. */
      const rail = sections[i].railEl;
      const railIn = window.innerWidth <= 980 && rail && rail.offsetParent !== null && rail.getBoundingClientRect().top <= window.innerHeight * 0.7;
      const reached = prevBtn ? (prevBtn.getBoundingClientRect().top <= doneLine || railIn) : top <= probe;
      if (reached && top > best) { best = top; idx = i; }
      const b = lastButton(el);
      prevBtn = b && b.offsetParent !== null ? b : null;
    }
    return idx;
  }

  const visDims = () => {
    const visH = 2 * Math.tan(cam.fov*0.5 * Math.PI/180) * cam.position.z;
    return { visH, visW: visH * cam.aspect };
  };
  const toWorld = (px, py) => {
    const { visH, visW } = visDims();
    return { x: ((px / window.innerWidth) * 2 - 1) * visW * 0.5, y: -((py / window.innerHeight) * 2 - 1) * visH * 0.5 };
  };
  function railWorldPos(railEl){
    if (!railEl) return null;
    const rect = railEl.getBoundingClientRect();
    if (rect.width === 0) return null;
    const cx = rect.left + rect.width*0.5;
    const vh = window.innerHeight;
    const span = Math.max(1, rect.height + vh);
    const moved = vh - rect.top;
    const progress = Math.min(1, Math.max(0, moved / span));
    const railTop = rect.top + 24;
    const railBottom = rect.bottom - 24;
    const cy = railTop + (railBottom - railTop) * progress;
    return toWorld(cx, cy);
  }
  function fallbackPos(idx){
    const xs = [0.45,-0.45,0.45,-0.45,0.45,-0.45,0];
    const { visW } = visDims();
    return { x: (xs[idx]||0) * visW * 0.5, y: 0 };
  }
  /** How far the reader is through a section, 0 coming in at the foot of the window to 1 gone at the top. */
  function progressOf(el) {
    if (!el) return 0;
    const r = el.getBoundingClientRect();
    return Math.min(1, Math.max(0, (window.innerHeight - r.top) / Math.max(1, r.height + window.innerHeight)));
  }

  /* A slot that stands in a picture (`stand`) is not in its column: its rail (the
     frame, its ticks, and Studio's ◈ 3D slot) goes round the model where it stands,
     the feet's point at the middle of its foot, as tall as the model (4.6 of its
     units) and half as wide (a model: as wide as tall). Where the picture is hidden,
     or the rail is in the page's flow (a phone), the stylesheet places it as before.
     Written only when it changes, so Studio's sliders move it as they are dragged. */
  function placeStandRails() {
    for (let i = 0; i < sections.length; i++) {
      const { sectEl, railEl } = sections[i];
      if (!railEl || !sectEl) continue;
      const s = SLOTS[(ALL[i] || {}).id];
      let box = '';
      if (s && s.stand && !s.hidden && getComputedStyle(railEl).position === 'absolute') {
        const pic = sectEl.querySelector(s.stand.sel || '.bd-img');
        const pr = pic && pic.offsetParent !== null ? pic.getBoundingClientRect() : null;
        const op = railEl.offsetParent;
        if (pr && pr.width && op) {
          const or = op.getBoundingClientRect();
          const R = 2.3 * (ALL[i].scale || 1) * (s.size || 1) * Math.min(1, 0.42 + cam.aspect * 0.8) * window.innerHeight / visDims().visH;
          const w = s.kind === 'figure' ? R : 2 * R;
          const fx = pr.left + pr.width * ((s.stand.x ?? 50) / 100) - or.left - op.clientLeft;
          const fy = pr.top + pr.height * ((s.stand.y ?? 90) / 100) - or.top - op.clientTop;
          box = [fx - w / 2, fy - 2 * R, w, 2 * R].map(v => Math.round(v) + 'px').join(' ');
        }
      }
      if ((railEl.dataset.sbfStand || '') === box) continue;
      const [left, top, width, height] = box ? box.split(' ') : ['', '', '', ''];
      Object.assign(railEl.style, { left, top, width, height, right: box ? 'auto' : '', bottom: box ? 'auto' : '' });
      if (box) railEl.dataset.sbfStand = box; else delete railEl.dataset.sbfStand;
    }
  }

  /** Four planes keeping a drawing inside a slot's column as the camera sees it. */
  const clipPlanes = [0, 1, 2, 3].map(() => new THREE.Plane());
  function setClipPlanes(railEl) {
    const r = railEl && railEl.getBoundingClientRect();
    if (!r || !r.width) return false;
    const a = toWorld(r.left, r.top), b = toWorld(r.right, r.bottom);
    const c = [new THREE.Vector3(a.x, a.y, 0), new THREE.Vector3(b.x, a.y, 0), new THREE.Vector3(b.x, b.y, 0), new THREE.Vector3(a.x, b.y, 0)];
    const mid = new THREE.Vector3((a.x + b.x) / 2, (a.y + b.y) / 2, 0);
    for (let i = 0; i < 4; i++) {
      clipPlanes[i].setFromCoplanarPoints(cam.position, c[i], c[(i + 1) % 4]);
      if (clipPlanes[i].distanceToPoint(mid) < 0) clipPlanes[i].negate();
    }
    return true;
  }

  /* ── a figure's own motion (keys made in Studio) ────────────────────────
     { figure, bones: [bone names], clip: { d, e, k: [{ t, q: [[x,y,z,w]|null] }] } }
     A key holds one local turn per bone, null at its rest. Between keys every
     bone goes the short way round; past the last key the loop is on its way
     back to the first. "ease" slows into and out of every key. */
  const tmpQ = new THREE.Quaternion(), tmpQ2 = new THREE.Quaternion();
  function keysValid(s, t) {
    const k = s && s.keys;
    return !!(k && t && t.kind === 'figure' && t.ready && k.figure === t.name && Array.isArray(k.bones) &&
      k.bones.length === t.bones.length && k.bones.every((n, i) => n === t.bones[i].name) && k.clip && k.clip.k && k.clip.k.length);
  }
  function sampleKeys(t, clip, time, out) {
    const ks = clip.k, n = t.bones.length, d = clip.d || 2;
    const qOf = (key, i) => (key.q[i] ? tmpQ.fromArray(key.q[i]) : tmpQ.copy(t.rest[i]));
    if (ks.length === 1) { for (let i = 0; i < n; i++) out[i].copy(qOf(ks[0], i)); return out; }
    const tt = ((time % d) + d) % d;
    let b = ks.findIndex(k => k.t > tt);
    let a, span, u;
    if (b < 0) { a = ks.length - 1; b = 0; span = d - ks[a].t + ks[0].t; u = (tt - ks[a].t) / (span || 1); }
    else if (b === 0) { a = ks.length - 1; span = d - ks[a].t + ks[0].t; u = (tt + d - ks[a].t) / (span || 1); }
    else { a = b - 1; span = ks[b].t - ks[a].t; u = (tt - ks[a].t) / (span || 1); }
    u = Math.min(1, Math.max(0, u));
    if (clip.e === 'ease' || clip.e === 'smooth') u = u * u * (3 - 2 * u);
    for (let i = 0; i < n; i++) {
      tmpQ2.copy(qOf(ks[a], i));
      out[i].copy(tmpQ2).slerp(qOf(ks[b], i), u);
    }
    return out;
  }

  /* ── the pointer, and what the page sets off ──────────────────────────── */
  let pointer = null;
  window.addEventListener('pointermove', e => { pointer = { x: e.clientX, y: e.clientY }; }, { passive: true });
  document.addEventListener('mouseout', e => { if (!e.relatedTarget) pointer = null; });

  /* ── turning a model by hand (2026-12-04) ─────────────────────────────────
     A visitor can take hold of the model the page shows and turn it: dragged
     sideways it turns round, up and down (a mouse or a pen) it tips, on top of
     whatever the page is doing with it (the scroll's turn, its own spin, the
     build stage's half turn). The wheel always scrolls the page. On a touch
     screen an upright swipe scrolls the page and a sideways one turns the model:
     in a section a model stands in the page lets only upright panning (and
     pinching) through (touch-action, TURN_CSS). Let go, it runs on a little, then eases
     back the short way to where the page had it. A grab hand over it, and until
     the visitor's first turn a small "drag to turn" under it, say it can be
     turned. Only where Studio says so: a slot's "Visitors can turn it by hand"
     (`hand: true`), the build stage's in the Formations tab (data-turn). Off
     while Studio edits the page. makeTurner is shared with the build stage
     (pe-build.js) as window.SBF_SCENE.turner. */
  const TURN_CSS = [
    '.sbf-turn-hover,.sbf-turn-hover *{cursor:grab}',
    '.sbf-turn-hover :is(a,button,input,select,textarea,label,summary,[contenteditable]),.sbf-turn-hover :is(a,button) *{cursor:pointer}',
    '.sbf-turn-drag,.sbf-turn-drag *{cursor:grabbing!important;-webkit-user-select:none!important;user-select:none!important}',
    // Upright panning only, in a section whose model a visitor can turn (its slot
    // marked data-sbf-hand, markHands; the rails themselves stay out of the way of
    // the words and links over them). Two rules: a browser without :has() drops
    // only the first.
    'html:not(.sbf-editing) :is(section,.hero):has([data-sbf-hand]){touch-action:pan-y pinch-zoom}',
    'html:not(.sbf-editing) .pe-build[data-turn]{touch-action:pan-y pinch-zoom}',
    '.sbf-turn-hint{position:fixed;left:0;top:0;z-index:3;pointer-events:none;white-space:nowrap;font-family:var(--ff-m,monospace);font-size:9px;letter-spacing:.18em;text-transform:uppercase;color:rgba(var(--accent-night-rgb,232,197,71),.62);opacity:0;transition:opacity .35s}',
    '.sbf-turn-hint.on{opacity:1}',
    'body.day .sbf-turn-hint{color:rgba(var(--accent-day-rgb,107,78,163),.7)}',
    '.pe-build .sbf-turn-hint{position:absolute;z-index:2}',
    '@media print{.sbf-turn-hint{display:none}}',
  ].join('\n');
  if (!document.getElementById('sbf-turn-css')) {
    const st = document.createElement('style');
    st.id = 'sbf-turn-css';
    st.textContent = TURN_CSS;
    document.head.appendChild(st);
  }
  const editing = () => document.documentElement.classList.contains('sbf-editing');
  /* What a press on keeps for itself: links, buttons, fields, Studio's own. */
  const NOT_TURN = 'a,button,input,select,textarea,label,summary,[contenteditable],.sbf-ui,.sbf-turn-off';
  const turned = () => { try { return sessionStorage.getItem('sbf-turned') === '1'; } catch (e) { return false; } };
  const wrapPi = a => ((a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
  /**
   * o.surface    where a press starts (an element, or the document)
   * o.hit(x, y, target)  is the point (client px) on the model?
   * o.enabled()  may it be turned now? (optional)
   * o.hoverEl    what wears the grab hand (default: <html>)
   * o.hintParent where the "drag to turn" goes (default: <body>, fixed)
   * o.hintAt()   { x, y } for it, in hintParent's px, or null (not shown)
   * o.onMove()   a frame wanted (a stage that draws only when asked)
   * Call step(dt) once a frame and add .yaw / .pitch to the model's turn.
   */
  function makeTurner(o) {
    const K = 0.0105;          // radians per pixel dragged
    const TIP = 0.75;          // how far up or down it tips
    const HOLD = 1.4;          // seconds it stays as left before easing back
    const VMAX = 9;            // fastest run-on after a flick, radians a second
    const t = { yaw: 0, pitch: 0, vy: 0, vp: 0, idle: 0, drag: null, hover: false, showUntil: 0, noClick: 0 };
    const hoverEl = o.hoverEl || document.documentElement;
    const coarse = window.matchMedia ? window.matchMedia('(pointer: coarse)') : { matches: false };
    const hint = document.createElement('div');
    hint.className = 'sbf-turn-hint';
    hint.setAttribute('aria-hidden', 'true');
    hint.setAttribute('data-sbf-skip', '');
    hint.textContent = '⟲ drag to turn';
    (o.hintParent || document.body).appendChild(hint);
    const clampTip = p => Math.max(-TIP, Math.min(TIP, p));
    const may = e => !editing() && (!o.enabled || o.enabled()) && !(e.target && e.target.closest && e.target.closest(NOT_TURN));
    const want = () => { if (o.onMove) o.onMove(); };

    o.surface.addEventListener('pointerdown', e => {
      if (e.sbfTurn || !e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return;
      if (!may(e) || !o.hit(e.clientX, e.clientY, e.target)) return;
      e.sbfTurn = true;   // taken: a turner further out leaves it
      t.drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, at: performance.now(), live: false, touch: e.pointerType === 'touch' };
      t.vy = t.vp = 0;
      if (!t.drag.touch) e.preventDefault();   // no text selected under it
    });
    window.addEventListener('pointermove', e => {
      const d = t.drag;
      if (d && e.pointerId === d.id) {
        if (!d.live) {
          const tx = e.clientX - d.x0, ty = e.clientY - d.y0;
          if (Math.hypot(tx, ty) < (d.touch ? 8 : 4)) return;
          if (d.touch && Math.abs(ty) > Math.abs(tx)) { t.drag = null; return; }   // an upright swipe: the page's
          d.live = true;
          hoverEl.classList.add('sbf-turn-drag');
          try { sessionStorage.setItem('sbf-turned', '1'); } catch (err) { /* private mode */ }
        }
        const now = performance.now(), dts = Math.max(0.008, (now - d.at) / 1000);
        const dx = (e.clientX - d.x) * K, dy = d.touch ? 0 : (e.clientY - d.y) * K;
        t.yaw += dx;
        t.pitch = clampTip(t.pitch + dy);
        // How fast it goes when let go: a flick runs on, but no wilder than a turn or so.
        t.vy = Math.max(-VMAX, Math.min(VMAX, t.vy * 0.4 + (dx / dts) * 0.6));
        t.vp = Math.max(-VMAX / 3, Math.min(VMAX / 3, t.vp * 0.4 + (dy / dts) * 0.6));
        d.x = e.clientX; d.y = e.clientY; d.at = now; t.idle = 0;
        want();
        return;
      }
      if (t.drag || (e.pointerType !== 'mouse' && e.pointerType !== 'pen')) return;
      const over = may(e) && o.hit(e.clientX, e.clientY, e.target);
      if (over !== t.hover) { t.hover = over; hoverEl.classList.toggle('sbf-turn-hover', over); want(); }
    }, { passive: true });
    const end = e => {
      const d = t.drag;
      if (!d || e.pointerId !== d.id) return;
      t.drag = null;
      hoverEl.classList.remove('sbf-turn-drag');
      if (d.live) t.noClick = performance.now() + 250;   // the click a drag ends in is not a click
      // A hand held still before letting go, a cancelled touch, or reduced motion: no run-on.
      if (!d.live || e.type === 'pointercancel' || still || performance.now() - d.at > 90) t.vy = t.vp = 0;
      t.idle = 0;
      want();
    };
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    window.addEventListener('click', e => { if (performance.now() < t.noClick) { e.preventDefault(); e.stopPropagation(); } }, true);

    return {
      get yaw() { return t.yaw; },
      get pitch() { return t.pitch; },
      step(dt) {
        if (t.drag) return this;
        if (t.vy || t.vp) {
          t.yaw += t.vy * dt;
          t.pitch = clampTip(t.pitch + t.vp * dt);
          const f = Math.exp(-dt * 4.5);
          t.vy *= f; t.vp *= f;
          if (Math.abs(t.vy) < 0.02 && Math.abs(t.vp) < 0.02) t.vy = t.vp = 0;
        } else if (t.yaw || t.pitch) {
          t.idle += dt;
          if (t.idle > HOLD) {
            t.yaw = wrapPi(t.yaw);   // the short way back
            const f = Math.exp(-dt * 2.4);
            t.yaw *= f; t.pitch *= f;
            if (Math.abs(t.yaw) < 1e-3 && Math.abs(t.pitch) < 1e-3) t.yaw = t.pitch = 0;
          }
        }
        return this;
      },
      /** Still moving, or held: a stage that draws only when asked keeps drawing. */
      busy: () => !!(t.drag || t.yaw || t.pitch || t.vy || t.vp || performance.now() < t.showUntil),
      reset() { t.yaw = t.pitch = t.vy = t.vp = 0; t.drag = null; hoverEl.classList.remove('sbf-turn-drag'); },
      /** On a touch screen, until the first turn: show "drag to turn" a moment (a model just come into view). */
      nudge() { if (coarse.matches && !turned()) t.showUntil = performance.now() + 3200; },
      /** Put "drag to turn" under the model (once a frame, from the owner's draw). */
      place() {
        const p = o.hintAt ? o.hintAt() : null;
        const on = !!p && !t.drag && !editing() && !turned() && (t.hover || performance.now() < t.showUntil);
        if (p) hint.style.transform = 'translate(' + Math.round(p.x) + 'px,' + Math.round(p.y) + 'px) translate(-50%,0)';
        if (hint.classList.contains('on') !== on) hint.classList.toggle('on', on);
      },
    };
  }

  /* The scene's own model: taken hold of where it is drawn, a circle round
     where it stands as big as it is drawn (worked out each frame, below). The
     build stage keeps its own (pe-build.js). */
  const handHit = { on: false, x: 0, y: 0, r: 0, rail: null };
  /* Not taken hold of through the build stage (its own), nor through running
     words over the model (they stay for selecting). */
  const HAND_SKIP = '.pe-build,p,li,blockquote,figcaption,pre,code';
  const handTurn = makeTurner({
    surface: document,
    hit: (x, y, target) => handHit.on && !(target && target.closest && target.closest(HAND_SKIP)) && Math.hypot(x - handHit.x, y - handHit.y) < handHit.r,
    enabled: () => !pose.slot,
    hintAt: () => {
      if (!handHit.on) return null;
      let y = handHit.y + handHit.r * 0.9;
      // Inside the slot's own frame, not over the words under it.
      if (handHit.rail) { const b = handHit.rail.getBoundingClientRect(); if (b.height > 60) y = Math.min(y, b.bottom - 26); }
      return { x: handHit.x, y: Math.min(window.innerHeight - 22, y) };
    },
  });
  let handSlot = null, handNudged = false;
  const handV = new THREE.Vector3();

  /* One thing at a time: a reaction (spin, grow, nod, hop, a clip once, its own
     motion once), or a look at an element, on the slot in view. */
  const react = { kind: null, t: 0, slot: null };
  /* The pounce (desktop): a click anywhere in the hero sends its figure after the
     spot, a leap in an arc with its jump, a beat there, then it turns and walks
     back to where it stood. Offsets in the scene's units, from where it stands. */
  const pounce = { t: -1, dx: 0, dy: 0, dir: 1 };   // (the pounce: no longer started)
  const tailHit = { t: -1, x: 0, y: 0 };
  document.addEventListener('click', e => {
    if (still || document.documentElement.classList.contains('sbf-editing')) return;
    const hero = document.querySelector('.hero');
    if (!hero || !hero.contains(e.target) || e.target.closest('a,button,input,textarea,select')) return;
    if (ALL[activeIndex()] && ALL[activeIndex()].id !== 'hero') return;
    const w = toWorld(e.clientX, e.clientY);
    let dx = w.x - cur.x, dy = w.y - cur.y;
    const d = Math.hypot(dx, dy), max = 3.2;
    if (d > max) { dx *= max / d; dy *= max / d; }
    void dx; void dy;
    tailHit.t = 0; tailHit.x = w.x; tailHit.y = w.y;
  });
  const focus = { x: 0, y: 0, until: 0 };
  function trigger(slotId, does, rect) {
    const idx = activeIndex();
    if (ALL[idx].id !== slotId || still) return;
    if (does === 'look') {
      if (rect) { const w = toWorld(rect.left + rect.width / 2, rect.top + rect.height / 2); focus.x = w.x; focus.y = w.y; focus.until = performance.now() + 2200; }
      return;
    }
    react.kind = does; react.t = 0; react.slot = slotId;
  }
  function linkHits(target, on) {
    for (const [id, s] of Object.entries(SLOTS)) {
      if (!s || !Array.isArray(s.links)) continue;
      for (const l of s.links) {
        if (l.on !== on || !l.sel) continue;
        let el = null;
        try { el = target.closest && target.closest(l.sel); } catch (e) { el = null; }
        if (el) trigger(id, l.does, el.getBoundingClientRect());
      }
    }
  }
  let lastOver = null;
  document.addEventListener('pointerover', e => { if (e.target !== lastOver) { lastOver = e.target; linkHits(e.target, 'hover'); } }, { passive: true });
  document.addEventListener('click', e => { if (!document.documentElement.classList.contains('sbf-editing')) linkHits(e.target, 'click'); }, true);

  /* ── posing a figure (Studio) ─────────────────────────────────────────── */
  const pending = { pose: null };
  const pose = { slot: null, figure: null, q: null, handles: [], thing: null };

  /* ── the frame ───────────────────────────────────────────────────────── */
  const cur = {
    x:0, y:0,
    r:STATES[0].color[0], g:STATES[0].color[1], b:STATES[0].color[2],
    wire:0, rotY:STATES[0].rotY, yaw:0, pitch:0, scale:STATES[0].scale
  };
  const lerp = (a,b,t) => a+(b-a)*t;

  const stateLbl = document.getElementById('scene-state-lbl');
  const stateBox = document.getElementById('scene-state-hud');
  let lastLabel = '';

  let autoYaw = 0;   // only a slot set to spin on its own turns this

  function scrollDrivenYaw(){
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    return -Math.min(1, Math.max(0, window.scrollY / max)) * Math.PI * 8;
  }

  function resize(){
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    cam.aspect = w/h;
    cam.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', ()=>{ resize(); sections = getSections(); });

  const hexRGB = h => { const n = parseInt(String(h || '#e8c547').slice(1), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
  const VIEW_PITCH = { front: 0, angle: 0.35, top: Math.PI / 2, side: 0.1 };
  const keyedQ = [];
  let lastT = performance.now();
  let kTime = 0, kPlay = -1, lastSlot = null, lastNear = false, frames = 0;

  /* ── the drip (a slot's `drip`: Death Culture's) ───────────────────────────
     When the reader scrolls down past it, one drop of red gathers on the
     model's tip (its lowest corner as it is turned now), swells there, lets go
     and falls, stretching as it speeds up, and fades. One at a time: the next
     comes with a later scroll down once this one has gone. Scrolling back up
     brings none. */
  const dripMat = new THREE.MeshBasicMaterial({ color: 0xc21d28, transparent: true, depthWrite: false });
  const drop = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 12), dripMat);
  drop.visible = false; drop.frustumCulled = false;
  scene.add(drop);
  const DROP_R = 0.11, GATHER = 0.5, FALL = 1.1;
  const dripState = { on: false, t: 0, v: 0, p: new THREE.Vector3() };
  let dripY = window.scrollY, dripDown = 0, dripUpAt = 0;
  const dTip = new THREE.Vector3(), dV = new THREE.Vector3();
  function runDrips(s, shown, dt, isDay) {
    const y = window.scrollY, dy = y - dripY, now = performance.now();
    dripY = y;
    // A real scroll down: some steady way down, and not just after going up.
    if (dy < 0) { dripDown = 0; dripUpAt = now; } else if (dy > 0) dripDown += dy;
    const goingDown = dripDown >= 24 && now - dripUpAt > 400;
    dripMat.color.set(isDay ? 0x9e1b24 : 0xc21d28);
    const on = s && s.drip && shown && shown.kind === 'model' && shown.ready && shown.corners && shown.corners.length && shown.group.visible && shown.vis > 0.5;
    if (on) {
      // The tip: the corner lowest in the scene as the model is turned now.
      shown.mesh.updateMatrixWorld(true);
      let low = Infinity;
      for (const c of shown.corners) { dV.copy(c).applyMatrix4(shown.mesh.matrixWorld); if (dV.y < low) { low = dV.y; dTip.copy(dV); } }
    }
    const d = dripState;
    if (!d.on && on && goingDown && dy > 0) { d.on = true; d.t = 0; d.v = 0; dripDown = 0; }
    if (!d.on) { drop.visible = false; return; }
    d.t += dt;
    let r = DROP_R, sy = 1, fade = 1;
    if (d.t < GATHER) {
      // Gathering on the tip, which it keeps to as the model turns.
      const g = d.t / GATHER;
      d.p.copy(on ? dTip : d.p);
      r = DROP_R * (0.25 + 0.75 * g);
      sy = 1 + 0.45 * g;
    } else {
      d.v += 9 * dt;
      d.p.y -= d.v * dt;
      sy = 1.3 + Math.min(1.6, d.v * 0.22);
      fade = Math.max(0, 1 - (d.t - GATHER) / FALL);
      if (fade <= 0) { d.on = false; drop.visible = false; return; }
    }
    drop.visible = true;
    const w = r / Math.sqrt(sy);   // as long as it stretches, as much narrower
    drop.scale.set(w, r * sy, w);
    drop.position.set(d.p.x, d.p.y - r * sy * (d.t < GATHER ? 0.9 : 0), d.p.z);
    dripMat.opacity = Math.min(1, fade * 1.4);
  }

  function tick(now){
    const dtMs = Math.min(50, (now || performance.now()) - lastT);
    lastT = now || performance.now();
    const dt = dtMs / 1000;
    const isDay = document.body.classList.contains('day');
    /* Sections added in Studio come and go while it edits: look for their slots again now and then. */
    if (++frames % 30 === 0) sections = getSections();
    placeStandRails();
    const idx = activeIndex();
    const baseTgt = ALL[idx] || STATES[0];
    /* A slot deleted in Studio (its column gone) plays nothing. */
    const railGone = !sections[idx] || !sections[idx].railEl || getComputedStyle(sections[idx].railEl).display === 'none';
    const s = railGone ? { hidden: true } : SLOTS[baseTgt.id] || null;

    /* What this section's slot is: the scene's own look, or the slot's. */
    let tgt = (isDay && idx===0)
      ? { color:[0.42,0.31,0.64], wire:baseTgt.wire, rotY:baseTgt.rotY, hex:'#6b4ea3', scale:baseTgt.scale, label:'SHADED · PURPLE' }
      : baseTgt;
    /* Its colour from the theme, where the theme (or the section's own colours) set it. */
    const th = themeHex(sections[idx] && sections[idx].sectEl, baseTgt.v, isDay);
    if (th) tgt = { ...tgt, color: hexRGB(th), hex: th, label: tgt.label.replace(/·\s*\S+$/, '· ' + baseTgt.v.toUpperCase()) };
    if (s) {
      const look = s.look || 'auto';
      const color = s.color ? hexRGB(s.color) : tgt.color;
      tgt = {
        color: look === 'clay' ? [0.85, 0.82, 0.78] : color,
        wire: look === 'wire' ? 1 : (look === 'shaded' || look === 'clay' || look === 'tint' || look === 'own' || look === 'pop' || look === 'chrome' || look === 'mirror') ? 0 : tgt.wire,
        rotY: tgt.rotY * (s.speed == null ? 1 : s.speed),
        hex: s.color || tgt.hex,
        // On a phone (the page's own breakpoint, 980px) the slot's phone size on top.
        scale: tgt.scale * (s.size || 1) * (window.innerWidth <= 980 ? (s.sizePhone || 1) : 1) * (s.hidden ? 0 : 1),
        label: s.hidden ? 'EMPTY SLOT' : s.kind === 'figure' ? String((s.figure || 'figure')).replace(/-/g, ' ').toUpperCase() + ' · THEATER' : tgt.label,
      };
    }
    rim.color.set(themeHex(document.body, 'accent', isDay) || (isDay ? 0x6b4ea3 : 0xe8c547));

    const k = 0.07;
    cur.r     = lerp(cur.r,     tgt.color[0], k);
    cur.g     = lerp(cur.g,     tgt.color[1], k);
    cur.b     = lerp(cur.b,     tgt.color[2], k);
    cur.wire  = lerp(cur.wire,  tgt.wire,     k);
    cur.rotY  = lerp(cur.rotY,  tgt.rotY,     k);
    cur.scale = lerp(cur.scale, tgt.scale,    k);

    /* What is shown: this slot's thing faded in, every other faded out. */
    const shown = thingFor(s);
    for (const t of Object.values(things)) {
      t.vis = lerp(t.vis, t === shown && t.ready ? 1 : 0, 0.12);
      t.group.visible = t.vis > 0.01;
      t.group.scale.setScalar(Math.max(0.0001, t.vis));
    }
    if (lastSlot !== baseTgt.id) { lastSlot = baseTgt.id; kTime = 0; kPlay = -1; react.kind = null; }

    let posTarget = railWorldPos(sections[idx].railEl);
    if (!posTarget) posTarget = fallbackPos(idx);
    /* A slot's `stand` (Mirbreak's rose, 2026-11-29): the model stands in the
       section's photograph, its foot on a point of it ({ x, y } in % of the picture,
       the floor beside the fox), and walks in from the screen's edge (`from`) as the
       picture comes up into the window, settling there once most of it is in view.
       Where the picture is not drawn over the page (a phone), it keeps its rail. */
    if (s && s.stand && sections[idx].sectEl) {
      const pic = sections[idx].sectEl.querySelector(s.stand.sel || '.bd-img');
      const pr = pic && pic.offsetParent !== null ? pic.getBoundingClientRect() : null;
      if (pr && pr.width) {
        const sc = cur.scale * Math.min(1, 0.42 + cam.aspect * 0.8);
        const foot = toWorld(pr.left + pr.width * (s.stand.x / 100), pr.top + pr.height * (s.stand.y / 100));
        const come = Math.min(1, Math.max(0, (window.innerHeight - pr.top) / (pr.height * 0.75)));
        const e = come * come * (3 - 2 * come);
        const edge = toWorld(s.stand.from === 'right' ? window.innerWidth + 220 : -220, 0).x;
        posTarget = { x: edge + (foot.x - edge) * e, y: foot.y + 2.3 * sc };
      }
    }
    cur.x = lerp(cur.x, posTarget.x, k);
    cur.y = lerp(cur.y, posTarget.y, k);

    /* The pointer coming near it. */
    const sp = new THREE.Vector3(cur.x, cur.y, 0).project(cam);
    const sx = (sp.x + 1) / 2 * window.innerWidth, sy = (1 - sp.y) / 2 * window.innerHeight;
    const radiusPx = cur.scale * 2.3 * window.innerHeight / visDims().visH;
    const near = !!pointer && Math.hypot(pointer.x - sx, pointer.y - sy) < radiusPx;
    if (s && near && !lastNear && s.hover && s.hover !== 'none' && !react.kind && !still) { react.kind = s.hover; react.t = 0; react.slot = baseTgt.id; }
    lastNear = near;
    if (react.kind) { react.t += dt / 1.1; if (react.t >= 1) react.kind = null; }
    const rk = react.kind, rt = react.t, bump = Math.sin(Math.PI * rt);

    /* Sized by the window's height, so a tall narrow window (a phone) would get a
       figure far wider than it is: there it is taken down with the width. */
    const narrow = Math.min(1, 0.42 + cam.aspect * 0.8);
    root.scale.setScalar(cur.scale * narrow * (rk === 'grow' ? 1 + 0.18 * bump : 1));
    root.position.x = cur.x;
    root.position.y = cur.y + (rk === 'hop' ? cur.scale * 0.6 * bump : 0);
    let pYaw = 0; pounce.clip = null;
    if (pounce.t >= 0) {
      pounce.t += dt;
      const T = pounce.t, OUT = 0.8, HOLD = 0.35, BACK = 1.2;
      const ez = x => x * x * (3 - 2 * x);
      let ox = 0, oy = 0;
      if (T < OUT) { const p = ez(T / OUT); ox = pounce.dx * p; oy = pounce.dy * p + 0.55 * Math.sin(Math.PI * p); pYaw = pounce.dir * 1.1 * Math.min(1, T / 0.2); pounce.clip = 'jump'; }
      else if (T < OUT + HOLD) { ox = pounce.dx; oy = pounce.dy; pYaw = pounce.dir * 1.1; }
      else if (T < OUT + HOLD + BACK) { const q = ez((T - OUT - HOLD) / BACK); ox = pounce.dx * (1 - q); oy = pounce.dy * (1 - q); pYaw = -pounce.dir * 1.1 * Math.min(1, (T - OUT - HOLD) / 0.25, (OUT + HOLD + BACK - T) / 0.25); pounce.clip = 'walk'; }
      else pounce.t = -1;
      root.position.x += ox; root.position.y += oy;
    }

    /* How it turns. Nothing turns by itself unless its slot says "Spins on its
       own" (interact 'none'): a slot with nothing set turns with the scroll, a
       figure stands three quarters to the reader and tips towards the pointer
       or faces the reader as its slot says. It used to keep spinning in every
       mode but "faces the reader", and before the first scroll in the scene's
       own, which turned figures round and round on their own. */
    const interact = (s && s.interact) || 'scroll';
    const view = (s && s.view) || 'auto';
    const figure = shown.kind === 'figure';
    /* At rest a figure looks three quarters out of the page, towards its middle; a model faces it. */
    /* A slot can pin the turn it rests at (`yaw`, radians): a slot in the middle of
       the screen sits on the line between the two three-quarter turns, and which one
       it took flipped from one phone to another. */
    const rest = s && typeof s.yaw === 'number' ? s.yaw : figure ? (cur.x < 0 ? 0.45 : -0.45) : 0;   // a model can be turned too (2026-11-29)
    let yawT, pitchT, rate = 0.10;
    if (interact === 'scroll') {
      /* `scrollTurn: 'section'`: it turns with the scroll past its own slot, at its
         resting turn when the slot stands in the middle of the screen (on a phone as on
         a desktop), `turns` half turns for each screen's height scrolled; so a side of it
         can be set to face the reader as it is seen. Otherwise with the whole page's
         scroll, as before. */
      let byScroll;
      if (s && s.scrollTurn === 'section') {
        const rail = sections[idx].railEl || sections[idx].sectEl, rr = rail ? rail.getBoundingClientRect() : null;
        const off = rr ? ((rr.top + rr.bottom) / 2 - window.innerHeight / 2) / window.innerHeight : 0;
        byScroll = -off * Math.PI * (typeof s.turns === 'number' ? s.turns : 1);
      } else byScroll = scrollDrivenYaw();
      yawT = rest + byScroll;
      pitchT = view === 'auto' ? (figure ? 0.12 : (yawT - rest) * 0.32) : VIEW_PITCH[view];
    } else {
      if (interact === 'none' && !still) autoYaw += cur.rotY * (s && s.spin != null ? s.spin / 0.17 : 1);
      yawT = interact === 'none' ? autoYaw : rest;
      pitchT = view === 'auto' ? (figure ? 0.12 : 0.3) : VIEW_PITCH[view];
      const toward = focus.until > performance.now() ? { x: focus.x, y: focus.y } : (interact === 'pointer' && pointer ? toWorld(pointer.x, pointer.y) : null);
      /* "Head follows": the body keeps its turn, only the head looks (below). */
      if (toward) { yawT += Math.max(-0.7, Math.min(0.7, (toward.x - cur.x) * 0.12)); pitchT += Math.max(-0.6, Math.min(0.6, -(toward.y - cur.y) * 0.12)); }
    }
    if (view === 'side') yawT += Math.PI / 2;
    /* The short way round: a figure arriving from a slot that turned it with the scroll does not unwind its turns. */
    const dYaw = ((yawT - cur.yaw) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI;
    cur.yaw   = interact === 'scroll' || interact === 'none' ? lerp(cur.yaw, yawT, rate) : cur.yaw + dYaw * rate;
    cur.pitch = lerp(cur.pitch, pitchT, rate);
    root.rotation.y = cur.yaw + (rk === 'spin' ? Math.PI * 2 * (rt * rt * (3 - 2 * rt)) : 0);
    root.rotation.x = cur.pitch + (rk === 'nod' ? 0.35 * Math.sin(Math.PI * 2 * rt) * (1 - rt) : 0);
    root.rotation.y += pYaw;
    /* Turned by hand (makeTurner): on top of all that. A new slot starts square. */
    if (handSlot !== baseTgt.id) { handSlot = baseTgt.id; handTurn.reset(); handNudged = false; }
    handTurn.step(dt);
    root.rotation.y += handTurn.yaw;
    root.rotation.x += handTurn.pitch;
    /* Where a hand can take hold of it: round where it stands, as big as it is drawn. */
    handV.copy(root.position).project(cam);
    handHit.x = (handV.x + 1) / 2 * window.innerWidth;
    handHit.y = (1 - handV.y) / 2 * window.innerHeight;
    handHit.r = 2.3 * root.scale.x * window.innerHeight / visDims().visH * 1.05;
    handHit.on = !!(s && s.hand && !s.hidden && shown.ready && shown.vis > 0.6 && handHit.r > 12);
    handHit.rail = railGone ? null : sections[idx].railEl;
    if (handHit.on && !handNudged) { handNudged = true; handTurn.nudge(); }   // a touch screen: "drag to turn", once it shows
    handTurn.place();

    /* Its look. */
    const clipOn = !!(s && s.clip) && setClipPlanes(sections[idx].railEl);
    for (const t of Object.values(things)) {
      if (!t.group.visible) continue;
      const planes = clipOn && t === shown ? clipPlanes : null;
      for (const m of t.mats) if (m.clippingPlanes !== planes) { m.clippingPlanes = planes; m.needsUpdate = true; }
      if (t.kind === 'model') {
        const mlook = (s && t === shown && s.look) || '';
        const mPop = mlook === 'pop', mChrome = mlook === 'chrome', mInk = mPop || mChrome;
        if (mInk && t.mesh && !t.ink) dressModel(t);
        if (mChrome) {
          const key = tgt.hex + '|' + ((s && s.color2) || '') + (isDay ? '|day' : '');
          if (t.chromeKey !== key) {
            t.chromeKey = key;
            if (t.chromeMat.matcap) t.chromeMat.matcap.dispose();
            t.chromeMat.matcap = chromeMatcap(tgt.hex, isDay, s && s.color2);
            t.chromeMat.needsUpdate = true;
          }
        }
        if (t.mesh) { const want = mPop ? t.popMat : mChrome ? t.chromeMat : t.mat; if (t.mesh.material !== want) t.mesh.material = want; }
        if (t.ink) t.ink.visible = mInk;
        if (t.popMat) t.popMat.color.setRGB(cur.r, cur.g, cur.b);
        t.mat.color.setRGB(cur.r, cur.g, cur.b);
        t.mat.opacity   = (1 - cur.wire) * 0.95 + 0.04;
        t.mat.depthWrite = cur.wire < 0.5;
        t.wireMat.color.setRGB(cur.r, cur.g, cur.b);
        t.wireMat.opacity = mInk ? 0 : cur.wire * 0.85 + 0.06;
        if (t.occ) t.occ.visible = !!(s && t === shown && s.solid) && cur.wire > 0.5;
        if (t.orient) t.orient.rotation.x = s && t === shown && typeof s.rotX === 'number' ? s.rotX : 0;
        if (t.orient) t.orient.rotation.z = s && t === shown && typeof s.rotZ === 'number' ? s.rotZ : 0;
        if (t.orient) t.orient.rotation.y = s && t === shown && typeof s.rotY === 'number' ? s.rotY : 0;
      } else {
        const look = (s && t === shown && s.look) || 'own';
        /* "Shade": every face keeps how light or dark its own colour is, laid on
           a range of one colour (the slot's), from deep to pale. Worked out once
           per colour, the figure's own colours kept to go back to. */
        const shadeKey = look === 'shade' ? (s.color || '#6b4ea3') : look === 'pop' ? 'pop' : 'own';
        if (t.shadeKey !== shadeKey) {
          t.shadeKey = shadeKey;
          const base = new THREE.Color(shadeKey === 'own' || shadeKey.startsWith('pop') ? '#ffffff' : shadeKey);
          const deep = base.clone().multiplyScalar(0.28), pale = base.clone().lerp(new THREE.Color('#ffffff'), 0.3);
          t.group.traverse(o => {
            const g = o.geometry, c = g && g.getAttribute && g.getAttribute('color');
            if (!c) return;
            if (!g.userData.ownColor) g.userData.ownColor = Float32Array.from(c.array);
            const own = g.userData.ownColor;
            for (let i = 0; i < c.count; i++) {
              if (shadeKey === 'own') { c.setXYZ(i, own[i * 3], own[i * 3 + 1], own[i * 3 + 2]); continue; }
              if (shadeKey.startsWith('pop')) {
                // Pop: each module's own hue picks a colour of a violet-led palette (a module keeps one colour).
                const hsl = {}; new THREE.Color(own[i * 3], own[i * 3 + 1], own[i * 3 + 2]).getHSL(hsl);
                const P = POP_PALETTE, q = P[Math.floor(hsl.h * P.length) % P.length];
                c.setXYZ(i, q.r, q.g, q.b); continue;
              }
              const l = Math.min(1, 0.2126 * own[i * 3] + 0.7152 * own[i * 3 + 1] + 0.0722 * own[i * 3 + 2]);
              const k = 0.15 + 0.85 * l;
              c.setXYZ(i, deep.r + (pale.r - deep.r) * k, deep.g + (pale.g - deep.g) * k, deep.b + (pale.b - deep.b) * k);
            }
            c.needsUpdate = true;
          });
        }
        /* "Pop": comic, flat cel shading. Each face takes one of three flat tones
           of the slot's colour (shadow, mid, light) by which way it faces the
           light, and an ink outline runs round the figure (a dark hull, pushed out
           along smoothed normals and drawn from behind). Made once per figure; the
           figure's own materials are swapped back for any other look.
           "Chrome" is the same figure, inked the same, in an abstract chrome
           (chromeMatcap): drawn once per colour. */
        const pop = look === 'pop', chrome = look === 'chrome', mirror = look === 'mirror', inked = pop || chrome;
        if (mirror && !t.mirrorMat) {
          t.mirrorMat = new THREE.MeshMatcapMaterial({ matcap: mirrorMatcap(s && s.mirror), flatShading: true, side: THREE.DoubleSide, skinning: true });
          t.mirrorTone = s && s.mirror;
          /* Each face's own tint (mtint): silver, or a red mirror tile. */
          t.mirrorMat.extensions = { derivatives: true };
          t.mirrorMat.userData.seam = { value: new THREE.Color('#000000') };
          t.mirrorMat.userData.seamOn = { value: 0 };
          t.mirrorMat.onBeforeCompile = sh => {
            sh.uniforms.seam = t.mirrorMat.userData.seam;
            sh.uniforms.seamOn = t.mirrorMat.userData.seamOn;
            sh.vertexShader = 'attribute vec3 mtint;\nattribute vec3 bary;\nvarying vec3 vMtint;\nvarying vec3 vBary;\n' +
              sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vMtint = mtint;\n vBary = bary;');
            /* A red face is red mirror whatever the glass round it; a seam is a fine line, the same width at any distance. */
            sh.fragmentShader = 'uniform vec3 seam;\nuniform float seamOn;\nvarying vec3 vMtint;\nvarying vec3 vBary;\n' +
              sh.fragmentShader.replace('vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;',
                'vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;\n float redTile = 1.0 - vMtint.g;\n float lum = dot(matcapColor.rgb, vec3(0.299, 0.587, 0.114));\n outgoingLight = mix(outgoingLight, vec3(1.0, 0.09, 0.1) * (0.45 + 0.85 * lum), redTile);\n float e = min(min(vBary.x, vBary.y), vBary.z);\n float w = fwidth(e) * 1.1;\n outgoingLight = mix(outgoingLight, seam, seamOn * (1.0 - smoothstep(w * 0.4, w * 1.4, e)));');
          };
        }
        if (mirror && t.mirrorTone !== (s && s.mirror)) { t.mirrorTone = s && s.mirror; t.mirrorMat.matcap = mirrorMatcap(t.mirrorTone); t.mirrorMat.needsUpdate = true; }
        /* Which faces are red, and where the seams are, for the mirror look:
           - \`redFaces\` (0 to 1): that share of the faces red mirror tiles, picked the same way every time;
           - \`flower\` (0 to 1): every face above that height of the figure red (Mirbreak's rose: its bloom);
           - \`seams\` ('#rrggbb'): the edges between the figure's flat faces drawn in that colour, the
             edges inside a flat face (two triangles in one plane) left out.
           The faces are split apart (non-indexed) once so each can be its own. */
        const faceKey = mirror ? JSON.stringify([(s && s.redFaces) || 0, (s && s.flower) || 0, !!(s && s.seams)]) : '';
        if (mirror && t.faceKey !== faceKey && t.popPairs) {
          t.faceKey = faceKey;
          let seed = 7;
          const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
          const share = (s && s.redFaces) || 0, flower = (s && s.flower) || 0;
          for (const pp of t.popPairs) {
            if (pp.mesh.geometry.index) pp.mesh.geometry = pp.mesh.geometry.toNonIndexed();
            const g = pp.mesh.geometry, P = g.getAttribute('position'), n = P.count;
            g.computeBoundingBox();
            const y0 = g.boundingBox.min.y, yH = g.boundingBox.max.y - y0;
            const tint = new Float32Array(n * 3), bary = new Float32Array(n * 3);
            // Each triangle's normal, and its edges by their two ends, to find the seams.
            const vk = i => P.getX(i).toFixed(3) + ',' + P.getY(i).toFixed(3) + ',' + P.getZ(i).toFixed(3);
            const nrm = [], edges = new Map(), va = new THREE.Vector3(), vb = new THREE.Vector3(), vc = new THREE.Vector3();
            for (let i = 0; i < n; i += 3) {
              va.fromBufferAttribute(P, i); vb.fromBufferAttribute(P, i + 1); vc.fromBufferAttribute(P, i + 2);
              nrm.push(vb.clone().sub(va).cross(vc.clone().sub(va)).normalize());
              const keys = [vk(i), vk(i + 1), vk(i + 2)];
              for (let e = 0; e < 3; e++) {
                const k = [keys[(e + 1) % 3], keys[(e + 2) % 3]].sort().join('|');   // the edge opposite corner e
                (edges.get(k) || edges.set(k, []).get(k)).push(i / 3);
              }
            }
            for (let i = 0; i < n; i += 3) {
              const tri = i / 3;
              const cy = (P.getY(i) + P.getY(i + 1) + P.getY(i + 2)) / 3;
              const red = (flower > 0 && (cy - y0) / yH > flower) || (share > 0 && rnd() < share);
              const keys = [vk(i), vk(i + 1), vk(i + 2)];
              for (let k = 0; k < 3; k++) {
                tint[(i + k) * 3] = 1; tint[(i + k) * 3 + 1] = red ? 0.09 : 1; tint[(i + k) * 3 + 2] = red ? 0.1 : 1;
                for (let e = 0; e < 3; e++) bary[(i + k) * 3 + e] = k === e ? 1 : 0;
              }
              // An edge inside a flat face (its neighbour in the same plane) is no seam: lift it out of reach.
              for (let e = 0; e < 3; e++) {
                const ek = [keys[(e + 1) % 3], keys[(e + 2) % 3]].sort().join('|');
                const other = (edges.get(ek) || []).find(o => o !== tri);
                if (other !== undefined && nrm[other].dot(nrm[tri]) > 0.995) for (let k = 0; k < 3; k++) bary[(i + k) * 3 + e] = 1;
              }
            }
            g.setAttribute('mtint', new THREE.BufferAttribute(tint, 3));
            g.setAttribute('bary', new THREE.BufferAttribute(bary, 3));
          }
        }
        if (mirror) {
          t.mirrorMat.userData.seam.value.set((s && s.seams) || '#000000');
          t.mirrorMat.userData.seamOn.value = s && s.seams ? 1 : 0;
        }
        if (chrome) {
          const day = isDay, key = ((s && s.color) || '#7c3aed') + '|' + ((s && s.color2) || '') + (day ? '|day' : '');
          if (t.chromeKey !== key) {
            t.chromeKey = key;
            if (!t.chromeMat) t.chromeMat = new THREE.MeshMatcapMaterial({ side: THREE.DoubleSide, skinning: true });
            if (t.chromeMat.matcap) t.chromeMat.matcap.dispose();
            t.chromeMat.matcap = chromeMatcap((s && s.color) || '#7c3aed', day, s && s.color2);
            t.chromeMat.needsUpdate = true;
          }
        }
        if ((inked || mirror) && !t.popReady) {
          t.popReady = true; t.popPairs = [];
          const grad = new THREE.DataTexture(new Uint8Array([22, 22, 22, 255, 72, 72, 72, 255, 165, 165, 165, 255]), 3, 1, THREE.RGBAFormat);
          grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.generateMipmaps = false; grad.needsUpdate = true;
          t.popMat = new THREE.MeshToonMaterial({ color: 0xffffff, vertexColors: true, gradientMap: grad, side: THREE.DoubleSide, skinning: true });
          t.inkMat = inkMaterial();
          t.popPairs = inkHulls(t.group, t.inkMat);
        }
        if (t.popPairs) for (const pp of t.popPairs) {
          const want = pop ? t.popMat : chrome ? t.chromeMat : mirror ? t.mirrorMat : pp.own;
          if (pp.mesh.material !== want) pp.mesh.material = want;
          pp.ink.visible = inked;
        }

        for (const m of t.mats) {
          const vc = look === 'own' || look === 'auto' || look === 'shade';
          if (m.vertexColors !== vc) { m.vertexColors = vc; m.needsUpdate = true; }
          m.color.setRGB(vc ? 1 : cur.r, vc ? 1 : cur.g, vc ? 1 : cur.b);
          m.wireframe = look === 'wire';
        }
      }
    }

    /* A figure's motion: its Theater clip, its own keys, or the pose being made in Studio. */
    if (figure && shown.ready && shown.mixer) {
      const t = shown;
      const posing = pose.thing === t && pose.q;
      const speed = s && s.speed != null ? s.speed : 1;
      /* motion 'none': it stands still at its rest, no clip. */
      const stillPose = s && s.motion === 'none';
      if (!posing && stillPose) {
        for (const a of Object.values(t.actions)) if (a.__on || a.isRunning()) { a.stop(); a.__on = false; }
        for (let i = 0; i < t.bones.length; i++) t.bones[i].quaternion.copy(t.rest[i]);
      } else if (!posing) {
        const want = (pounce.clip && t.actions[pounce.clip]) ? pounce.clip : (rk && t.actions[rk]) ? rk : ((s && s.motion && s.motion !== 'auto' && t.actions[s.motion]) ? s.motion : ((t.info && t.info.play) || 'idle'));
        for (const [name, a] of Object.entries(t.actions)) {
          const on = name === want;
          if (on && !a.__on) { if (!a.isRunning()) a.reset(); a.fadeIn(0.3).play(); a.__on = true; }
          else if (!on && a.__on) { a.fadeOut(0.3); a.__on = false; }
          a.timeScale = speed;
        }
        t.mixer.update(still ? 0 : dt);
      }
      /* Its own motion, over the clip. */
      const own = s && keysValid(s, t) ? s.keys : null;
      if (posing) {
        for (let i = 0; i < t.bones.length; i++) t.bones[i].quaternion.copy(pose.q[i] ? tmpQ.fromArray(pose.q[i]) : t.rest[i]);
      } else if (own) {
        const clip = own.clip, d = clip.d || 2, drive = s.drive || 'loop';
        if (rk === 'play' && kPlay < 0) { kPlay = 0; react.kind = null; }
        let time = -1, w = 1;
        if (drive === 'loop') { kTime = (kTime + (still ? 0 : dt * speed)) % d; time = kTime; }
        else if (drive === 'scroll') time = progressOf(sections[idx].sectEl) * d * 0.999;
        else if (kPlay >= 0) {
          kPlay += dt * speed;
          if (kPlay >= d) kPlay = -1; else { time = kPlay; w = Math.min(1, kPlay / 0.2, (d - kPlay) / 0.2); }
        }
        if (time >= 0) {
          while (keyedQ.length < t.bones.length) keyedQ.push(new THREE.Quaternion());
          sampleKeys(t, clip, time, keyedQ);
          /* A bone no key turns keeps its Theater motion: the keys are laid over the clip. */
          for (let i = 0; i < t.bones.length; i++) if (clip.k.some(kk => kk.q[i])) t.bones[i].quaternion.slerp(keyedQ[i], w);
        }
      }
    }

    /* "Head follows" (interact 'look'): the figure keeps its place and turn, and
       its head (and neck, a share each, top first in the cast's look rig) turns
       towards the pointer, at most 60 degrees in all, eased. Laid over whatever
       pose the clip and the keys gave this frame, so it never piles up. */
    if (figure && shown.ready && interact === 'look' && shown.info && shown.info.look) {
      const t = shown;
      if (!t.lookBones) {
        const by = n => t.bones.find(b => b.name === THREE.PropertyBinding.sanitizeNodeName(n));
        const lk = t.info.look;
        t.lookBones = [...(lk.neck || []).slice().reverse().map(by), by(lk.head)].filter(Boolean);
        t.lookDir = null;
      }
      const head = t.lookBones[t.lookBones.length - 1];
      if (head) {
        t.group.updateMatrixWorld(true);
        const hp = head.getWorldPosition(new THREE.Vector3());
        // Out of the page towards the reader, unless the pointer is on the page.
        const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(root.quaternion).setY(0).normalize();
        const aim = pointer ? (() => { const w = toWorld(pointer.x, pointer.y); return new THREE.Vector3(w.x, w.y, 3.5); })() : hp.clone().addScaledVector(new THREE.Vector3(0, 0, 1), 4);
        const want = aim.sub(hp).normalize();
        t.lookDir = t.lookDir ? t.lookDir.lerp(want, still ? 1 : Math.min(1, dt * 5)).normalize() : want.clone();
        let d = new THREE.Quaternion().setFromUnitVectors(fwd, t.lookDir);
        const ang = 2 * Math.acos(Math.min(1, Math.abs(d.w))), MAX = 60 * Math.PI / 180;
        if (ang > MAX) d = new THREE.Quaternion().slerp(d, MAX / ang);
        const n = t.lookBones.length;
        t.lookBones.forEach((b, i) => {
          const share = n === 1 ? 1 : (i === n - 1 ? 0.5 : 0.5 / (n - 1));
          const part = new THREE.Quaternion().slerp(d, share);
          b.parent.updateMatrixWorld(true);
          const pw = b.parent.getWorldQuaternion(new THREE.Quaternion());
          const bw = pw.clone().multiply(b.quaternion);
          b.quaternion.copy(pw.invert().multiply(part.multiply(bw)));
          b.updateMatrixWorld(true);
        });
      }
    }

    /* The tail strike (a click or a tap in the hero): the figure stays put and swings
       its tail at the spot: drawn back, whipped at it, held, let go. The tail is
       the cast entry's `tail` (base first); each bone takes a share of the turn
       that points the tail from its base at the spot, the tip a little more. */
    if (tailHit.t >= 0 && figure && shown.ready && shown.info && Array.isArray(shown.info.tail)) {
      const t = shown;
      tailHit.t += dt;
      const T = tailHit.t, ez = x => x * x * (3 - 2 * x);
      // Each bone's own envelope, a beat behind the one before it: the base leads, the tip follows and snaps.
      const env = u => u < 0 ? 0 : u < 0.22 ? -0.35 * ez(u / 0.22) : u < 0.42 ? -0.35 + 1.35 * ez((u - 0.22) / 0.2) : u < 0.75 ? 1 : u < 1.35 ? 1 - ez((u - 0.75) / 0.6) : 0;
      if (!t.tailBones) { const by = n => t.bones.find(b => b.name === THREE.PropertyBinding.sanitizeNodeName(n)); t.tailBones = t.info.tail.map(by).filter(Boolean); }
      const tb = t.tailBones, n = tb.length, LAG = 0.045;
      if (T >= 1.35 + LAG * n) tailHit.t = -1;
      if (n > 1) {
        const aimAt = new THREE.Vector3(tailHit.x, tailHit.y, 0);
        const MAX = 75 * Math.PI / 180;
        const turn = (b, q) => {
          b.parent.updateMatrixWorld(true);
          const pw = b.parent.getWorldQuaternion(new THREE.Quaternion());
          const bw = pw.clone().multiply(b.quaternion);
          b.quaternion.copy(pw.invert().multiply(q.multiply(bw)));
          b.updateMatrixWorld(true);
        };
        t.group.updateMatrixWorld(true);
        let last = null;
        for (let i = 0; i < n; i++) {
          const e = env(T - i * LAG);
          if (e === 0) continue;
          // How hard this bone turns: a little at the base, most towards the tip.
          const w = Math.abs(e) * (0.12 + 0.5 * i / (n - 1));
          let d;
          if (i < n - 1) {
            // Point the rest of the tail (this bone to the tip) at the spot, as far as this bone's share goes.
            const p = tb[i].getWorldPosition(new THREE.Vector3()), tip = tb[n - 1].getWorldPosition(new THREE.Vector3());
            const now = tip.sub(p), aim = aimAt.clone().sub(p);
            if (now.lengthSq() < 1e-9 || aim.lengthSq() < 1e-9) continue;
            d = new THREE.Quaternion().setFromUnitVectors(now.normalize(), aim.normalize());
            const ang = 2 * Math.acos(Math.min(1, Math.abs(d.w)));
            if (ang > MAX) d = new THREE.Quaternion().slerp(d, MAX / ang);
            last = d.clone();
          } else if (last) d = last.clone();
          else continue;
          if (e < 0) d.invert();
          turn(tb[i], new THREE.Quaternion().slerp(d, Math.min(1, w)));
        }
      }
    }

    if (tgt.label !== lastLabel && stateLbl && stateBox){
      stateLbl.textContent = tgt.label;
      stateBox.style.color = tgt.hex;
      stateBox.style.borderColor = tgt.hex + '55';
      lastLabel = tgt.label;
    }

    if (!still) runDrips(s, shown, dt, isDay);   // none with reduced motion
    renderer.render(scene, cam);

    /* Where a posed figure's joints are on the screen, for Studio's handles. */
    if (pose.thing && pose.thing === shown && shown.group.visible) {
      const v = new THREE.Vector3();
      pose.handles = shown.bones.map((b, j) => {
        b.getWorldPosition(v);
        v.project(cam);
        return { j, x: (v.x + 1) / 2 * window.innerWidth, y: (1 - v.y) / 2 * window.innerHeight, root: !(b.parent && b.parent.isBone), name: b.name };
      });
    } else pose.handles = [];

    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  /* ── what Studio's editor drives ─────────────────────────────────────── */
  window.SBF_SCENE = {
    STATES, MODELS,
    figures: () => loadCast().then(c => c.map(x => ({ id: x.file.replace(/\.gltf$/, ''), name: x.name, clips: Object.keys(x.clips || {}), play: x.play }))),
    getSlots: () => SLOTS,
    /** Put a draft of the slots on the page as it is drawn. */
    setSlots(slots) { SLOTS = slots || {}; sections = getSections(); },
    active: () => (ALL[activeIndex()] || STATES[0]).id,
    trigger,
    /* Turning a model by hand, for the build stage (pe-build.js): see makeTurner. */
    turner: makeTurner,
    /* For the Pythagoras Engine section's build stage (pe-build.js): a figure from
       the cast, dressed in this scene's chrome and ink, and its keys sampled as here. */
    loadFigure: name => Promise.all([loadCast(), loadLoader()]).then(([cast]) => new Promise((res, rej) =>
      new THREE.GLTFLoader().load('/assets/models/cast/' + name + '.gltf', gltf => res({ gltf, info: cast.find(c => c.file === name + '.gltf') || {} }), undefined, rej))),
    dressChrome(root, color) {
      const mat = new THREE.MeshMatcapMaterial({ side: THREE.DoubleSide, skinning: true });
      const pairs = inkHulls(root, inkMaterial());
      for (const p of pairs) { p.mesh.material = mat; p.ink.visible = true; }
      let key = '';
      return { update(day) {
        const k = (color || '#7c3aed') + (day ? '|day' : '');
        if (k === key) return;
        key = k;
        if (mat.matcap) mat.matcap.dispose();
        mat.matcap = chromeMatcap(color || '#7c3aed', day);
        mat.needsUpdate = true;
      } };
    },
    sampleKeys,
    /** The drip as it is now (to check it): showing, its age, its height. */
    drip: () => ({ on: dripState.on, t: +dripState.t.toFixed(2), y: +dripState.p.y.toFixed(2) }),
    pose: {
      /** Start posing the figure a slot plays: resolves to its bones once it is loaded. */
      start(slotId) {
        const s = SLOTS[slotId];
        if (!s || s.kind !== 'figure' || !s.figure) return Promise.reject(new Error('that slot plays no figure'));
        const t = figureThing(s.figure, smoothOf(s));
        const begin = th => {
          pose.slot = slotId; pose.figure = s.figure; pose.thing = th;
          pose.q = th.bones.map(() => null);
          return { bones: th.bones.map(b => b.name), rest: th.rest.map(q => q.toArray()) };
        };
        if (t.ready) return Promise.resolve(begin(t));
        return new Promise(res => { pending.pose = { figure: s.figure, key: t.key, resolve: th => { pending.pose = null; res(begin(th)); } }; });
      },
      stop() { pose.slot = null; pose.thing = null; pose.q = null; pose.handles = []; },
      /** The pose shown: one local turn a bone, null at its rest. */
      set(q) { if (pose.thing) pose.q = q.map(x => (x ? x.slice() : null)); },
      get: () => (pose.q ? pose.q.map(x => (x ? x.slice() : null)) : null),
      handles: () => pose.handles,
      /**
       * Aim bone j at a point on the screen: the bone it hangs from swings so
       * it points there (the Theater's Pose Mode drag), on the plane through
       * the joint facing the camera. A root has no bone to aim. Returns the
       * new pose, or null.
       */
      aim(j, x, y) {
        const t = pose.thing;
        if (!t || !pose.q) return null;
        const b = t.bones[j], p = b && b.parent;
        if (!b || !p || !p.isBone) return null;
        const pi = t.bones.indexOf(p);
        if (pi < 0) return null;
        t.group.updateMatrixWorld(true);
        const bw = b.getWorldPosition(new THREE.Vector3()), pw = p.getWorldPosition(new THREE.Vector3());
        const ndc = new THREE.Vector3((x / window.innerWidth) * 2 - 1, -(y / window.innerHeight) * 2 + 1, 0.5);
        const dir = ndc.unproject(cam).sub(cam.position).normalize();
        const nrm = new THREE.Vector3(); cam.getWorldDirection(nrm);
        const den = dir.dot(nrm);
        if (Math.abs(den) < 1e-6) return null;
        const hit = cam.position.clone().addScaledVector(dir, bw.clone().sub(cam.position).dot(nrm) / den);
        const from = bw.sub(pw).normalize(), to = hit.sub(pw).normalize();
        if (from.lengthSq() < 1e-12 || to.lengthSq() < 1e-12) return null;
        const dq = new THREE.Quaternion().setFromUnitVectors(from, to);
        const pwq = p.getWorldQuaternion(new THREE.Quaternion());
        const parentWq = p.parent ? p.parent.getWorldQuaternion(new THREE.Quaternion()) : new THREE.Quaternion();
        const local = parentWq.invert().multiply(dq.multiply(pwq));
        p.quaternion.copy(local);
        pose.q[pi] = local.toArray();
        return this.get();
      },
    },
  };
})();
