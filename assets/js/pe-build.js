/* The Pythagoras Engine section's stage (2026-11-29): a formation built module
   by module as the page is scrolled. The stage holds the view (sticky, in a pin
   three quarters of a screen taller than it, index.css .pe-build-pin; 2026-12-04:
   was two screens, too long a build) and the scroll builds it, from the section
   rising into view (START below) to DONE of the way through that hold: each
   module grows in where it was placed, in
   the order it was placed, while the view turns half round it, ending on its
   front (2026-12-04: the figure's front, from the cast; so the figure that
   takes its place already faces the reader and need not turn). Complete, the
   page goes on to the next section; scrolled back, it comes apart again. The
   shown progress eases after the scroll, so a wheel's steps read as a build.

   The data is assets/models/build/<name>.json, made from the formation with
   PE's own engine (each module its own solid, in its own colour, standing on
   its lowest point): { name, modules: [{ c: '#rrggbb', v: [x,y,z…], f: [i,j,k…] }] }.

   Whole, it comes alive (2026-11-29): the formation's rigged figure from the
   cast takes its place, fitted to it, dressed as the 3D slots dress a figure
   (home-scene.js: its chrome and ink), playing its motion with the keys made
   for it in Studio, and turning round to face the reader (the view goes on
   circling with the scroll; it keeps turning to face it). What it plays is kept with
   the slots in data/site.json, as "pe-build": { figure, look, color, keys, build },
   `build` the formation it was fitted to (Studio's Formations tab marks it when the
   stage is given another formation; that one ends as itself). */
(function () {
  const stages = document.querySelectorAll('.pe-build');
  if (!stages.length || !window.THREE) return;
  const ease = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const DONE = 0.8;     // built by 80% of the way; the rest shows it whole before the page goes on
  const GROW = 1.5;     // a module grows over a module and a half of scroll
  const FACE = 4;      // how quickly the finished figure turns to face the reader
  const START = 0.9;    // the build begins as the section's top rises past 90% of the view
  const CATCH = 12;     // how quickly the shown build catches up with the scroll (per second; was 9)
  const TURN = Math.PI; // how far the view goes round the formation while it is built
  const finale = (() => { try { return (JSON.parse(document.getElementById('sbf-site').textContent).slots || {})['pe-build'] || null; } catch (e) { return null; } })();
  stages.forEach(stage);

  function stage(el) {
    const pin = el.closest('.pe-build-pin') || el;
    const canvas = el.querySelector('canvas');
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 5000);
    scene.add(cam);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x2a2238, 0.7));
    const key = new THREE.DirectionalLight(0xffffff, 0.75);
    key.position.set(-1, 1.6, 1.2);
    cam.add(key);   // the light goes round with the view, so every side is lit as it comes round
    const fill = new THREE.DirectionalLight(0xffffff, 0.25);
    fill.position.set(1.4, -0.4, 0.6);
    cam.add(fill);

    const mods = [];
    const centre = new THREE.Vector3();
    let reach = 1, half = 1, pad = 2, ready = false;

    /* Turned by hand (2026-12-04, home-scene.js makeTurner), where Studio's
       Formations tab says a visitor may (data-turn, build.js): a drag sideways
       takes the view round the formation, up and down raises or lowers it, on
       top of the build's own half turn; let go, it eases back to the build's.
       Taken hold of where the formation is drawn (hitRect, from draw). */
    let hitRect = null, wasShown = false;
    const hv = new THREE.Vector3();
    const turner = el.hasAttribute('data-turn') && window.SBF_SCENE && window.SBF_SCENE.turner ? window.SBF_SCENE.turner({
      surface: el, hoverEl: el, hintParent: el,
      hit: (x, y) => !!hitRect && x >= hitRect.l && x <= hitRect.r && y >= hitRect.t && y <= hitRect.b,
      enabled: () => ready && onScreen,
      hintAt: () => {
        if (!hitRect) return null;
        const er = el.getBoundingClientRect();
        return { x: (hitRect.l + hitRect.r) / 2 - er.left, y: Math.min(er.height - 26, hitRect.b - er.top + 4) };
      },
      onMove: () => wake(),
    }) : null;

    fetch(el.dataset.build).then(r => r.json()).then(data => {
      const box = new THREE.Box3();
      for (const m of data.modules) {
        const pos = new Float32Array(m.f.length * 3);
        for (let i = 0; i < m.f.length; i++) { const k = m.f[i] * 3; pos[i * 3] = m.v[k]; pos[i * 3 + 1] = m.v[k + 1]; pos[i * 3 + 2] = m.v[k + 2]; }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        geo.computeBoundingBox();
        const mid = geo.boundingBox.getCenter(new THREE.Vector3());
        geo.translate(-mid.x, -mid.y, -mid.z);   // so it grows from its own middle
        geo.computeVertexNormals();
        box.union(geo.boundingBox.clone().translate(mid));
        const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: m.c, flatShading: true, roughness: 0.62, metalness: 0.05 }));
        mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 20), new THREE.LineBasicMaterial({ color: 0x120a1f, transparent: true, opacity: 0.35 })));
        mesh.position.copy(mid);
        mesh.visible = false;
        scene.add(mesh);
        mods.push(mesh);
      }
      // Framed by what the view can see turning round its upright axis: its
      // half height, and how far it reaches from that axis.
      box.getCenter(centre);
      half = Math.max(0.01, (box.max.y - box.min.y) / 2);
      reach = 0.01;
      for (const m of data.modules) for (let i = 0; i < m.v.length; i += 3) reach = Math.max(reach, Math.hypot(m.v[i] - centre.x, m.v[i + 2] - centre.z));
      pad = String(mods.length).length;
      ready = true;
      // The figure was fitted to one formation: another one built here ends as itself.
      const fitted = !finale || !finale.build || '/assets/models/' + finale.build === el.dataset.build;
      if (finale && finale.figure && fitted && window.SBF_SCENE && window.SBF_SCENE.loadFigure) alive(box);
      size();
      shown = target();
      draw();
      wake();
    }).catch(e => console.warn('pe-build: could not read', el.dataset.build, e));

    /* The figure that takes the finished formation's place. */
    let fig = null;
    function alive(box) {
      window.SBF_SCENE.loadFigure(finale.figure).then(({ gltf, info }) => {
        const inner = gltf.scene;
        let bones = [];
        inner.traverse(o => { if (o.isSkinnedMesh) { o.frustumCulled = false; if (!bones.length) bones = o.skeleton.bones.slice(); } });
        const dress = window.SBF_SCENE.dressChrome(inner, finale.color);
        // Fitted to the formation: as tall, standing where it stood, about the same upright axis.
        inner.updateMatrixWorld(true);
        const fb = new THREE.Box3().setFromObject(inner), fc = fb.getCenter(new THREE.Vector3());
        inner.position.set(-fc.x, -fb.min.y, -fc.z);
        const fit = new THREE.Group();
        fit.scale.setScalar((box.max.y - box.min.y) / Math.max(1e-6, fb.max.y - fb.min.y));
        fit.add(inner);
        const holder = new THREE.Group();
        holder.position.set(centre.x, box.min.y, centre.z);
        holder.add(fit);
        holder.visible = false;
        scene.add(holder);
        const mixer = new THREE.AnimationMixer(inner);
        const clip = gltf.animations.find(a => a.name === (finale.motion || info.play || 'idle')) || gltf.animations[0];
        if (clip) mixer.clipAction(clip).play();
        const k = finale.keys;
        const keyed = !!(k && k.clip && k.clip.k && k.clip.k.length && Array.isArray(k.bones) &&
          k.bones.length === bones.length && k.bones.every((n, i) => n === bones[i].name));
        fig = { holder, mixer, dress, bones, rest: bones.map(b => b.quaternion.clone()), keys: keyed ? k : null,
          q: bones.map(() => new THREE.Quaternion()), kt: 0, yaw: 0, front: (info.turn || 0) + Math.PI };
        aimAt(-fig.front);   // the view that sees the figure's front, as it stands at yaw 0 where the formation stood
        draw(); wake();
      }).catch(e => console.warn('pe-build: the figure did not load', e));
    }
    function liven(dt) {
      if (!fig) return;
      fig.dress.update(document.body.classList.contains('day'));
      fig.mixer.update(dt);
      if (fig.keys) {
        const clip = fig.keys.clip, d = clip.d || 2;
        fig.kt = (fig.kt + dt) % d;
        window.SBF_SCENE.sampleKeys(fig, clip, fig.kt, fig.q);
        for (let i = 0; i < fig.bones.length; i++) if (clip.k.some(kk => kk.q[i])) fig.bones[i].quaternion.copy(fig.q[i]);
      }
      // Its front (the cast's turn, as the slots read it) to the view: the short way round, eased.
      let d = (viewTurn + fig.front - fig.yaw) % (Math.PI * 2);
      if (d > Math.PI) d -= Math.PI * 2; else if (d < -Math.PI) d += Math.PI * 2;
      fig.yaw += d * (1 - Math.exp(-dt * FACE));
      fig.holder.rotation.y = fig.yaw;
    }
    const whole = () => fig && shown >= DONE;

    function size() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
    }

    /* How far through the build the page is: 0 as the section's top rises past
       START of the view (2026-12-03: so it is already building as the section
       comes up, not only once the stage reaches the top), 1 as the pin lets it go. */
    function target() {
      const top = parseFloat(getComputedStyle(el).top) || 0;          // where the stage sticks
      const span = pin.offsetHeight - el.offsetHeight;                 // the hold
      const lead = Math.max(0, window.innerHeight * START - top);      // the rise before it sticks
      if (span + lead <= 0) return 1;
      return Math.min(1, Math.max(0, (top + lead - pin.getBoundingClientRect().top) / (span + lead)));
    }

    /* Where the view's turn ends, as the last module is placed: the figure's
       front where there is one (its front is known once it has loaded: the
       end eases over to it if the stage is in view by then), otherwise half
       round from where the view started before 2026-12-04. */
    let shown = 0, endAim = 0.55 + TURN, endTurn = endAim;
    let viewTurn = endTurn - TURN;
    function aimAt(a) {
      a += Math.PI * 2 * Math.round((endTurn - a) / (Math.PI * 2));   // the short way round
      endAim = a;
      if (!onScreen || !ready) endTurn = a;
    }
    function draw() {
      const n = mods.length;
      const built = Math.min(1, shown / DONE) * (n - 1 + GROW);
      let placed = 0, any = false;
      const done = whole();
      if (fig) fig.holder.visible = done;
      if (!done && fig) fig.yaw = 0;    // it turns to the reader from where the formation stood
      for (let i = 0; i < n; i++) {
        const k = Math.min(1, Math.max(0, (built - i) / GROW));
        const m = mods[i];
        m.visible = k > 0 && !done;
        if (m.visible) any = true;
        if (k > 0) m.scale.setScalar(Math.max(0.0001, ease(k)));
        if (k >= 1) placed++;
      }
      const countEl = el.querySelector('.pe-build-count b');   // asked each time: the page's text edits may put the words back
      if (countEl) countEl.textContent = String(placed).padStart(pad, '0');
      const bar = el.querySelector('.pe-build-bar i');
      if (bar) bar.style.transform = 'scaleX(' + (n ? placed / n : 0) + ')';
      // The view: a little above level, half round it while it is built, ending
      // on its front and staying there; far enough back that the whole formation
      // fits whichever way it is turned (its nearest side counted, which
      // perspective draws larger). A hand's turn goes on top; the finished figure
      // keeps facing the build's own view, so turning it by hand shows its sides.
      viewTurn = endTurn - TURN * (1 - Math.min(1, shown / DONE));
      const turn = viewTurn - (turner ? turner.yaw : 0);
      const up = Math.min(1.25, Math.max(-0.3, 0.3 + (turner ? turner.pitch : 0)));
      const tv = Math.tan(cam.fov * Math.PI / 360), th = tv * cam.aspect;
      const d = (Math.max((half * Math.abs(Math.cos(up)) + reach * Math.abs(Math.sin(up))) / tv, reach / th) + reach * 0.5) * 1.06;
      cam.position.set(centre.x + d * Math.cos(up) * Math.sin(turn), centre.y + d * Math.sin(up), centre.z + d * Math.cos(up) * Math.cos(turn));
      cam.lookAt(centre);
      renderer.render(scene, cam);

      // Where the formation is drawn, for a hand to take hold of it: its
      // upright box (as far as it reaches round its axis) seen from here.
      const shownNow = any || (done && !!fig);
      hitRect = null;
      if (shownNow && turner) {
        const cr = canvas.getBoundingClientRect();
        let l = Infinity, r = -Infinity, t = Infinity, b = -Infinity;
        for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
          hv.set(centre.x + sx * reach, centre.y + sy * half, centre.z + sz * reach).project(cam);
          const px = cr.left + (hv.x + 1) / 2 * cr.width, py = cr.top + (1 - hv.y) / 2 * cr.height;
          l = Math.min(l, px); r = Math.max(r, px); t = Math.min(t, py); b = Math.max(b, py);
        }
        hitRect = { l: Math.max(cr.left, l), r: Math.min(cr.right, r), t: Math.max(cr.top, t), b: Math.min(cr.bottom, b) };
      }
      if (turner) {
        if (shownNow && !wasShown) turner.nudge();   // a touch screen: "drag to turn", once it shows
        wasShown = shownNow;
        turner.place();
      }
    }

    /* Drawn only while on screen and only while the shown progress is still
       catching up with the scroll. */
    let raf = 0, last = 0, onScreen = false;
    function tick(now) {
      raf = 0;
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
      last = now;
      const p = target();
      shown += (p - shown) * (1 - Math.exp(-dt * CATCH));
      if (Math.abs(p - shown) < 0.0005) shown = p;
      if (endTurn !== endAim) {
        endTurn += (endAim - endTurn) * (1 - Math.exp(-dt * 3));
        if (Math.abs(endAim - endTurn) < 0.001) endTurn = endAim;
      }
      if (whole()) liven(dt);
      if (turner) turner.step(dt);
      draw();
      // Kept going while it is catching up with the scroll, while the figure lives, and while a hand turns it.
      if ((shown !== p || endTurn !== endAim || whole() || (turner && turner.busy())) && onScreen && !document.hidden) raf = requestAnimationFrame(tick);
    }
    function wake() {
      if (!ready || raf || !onScreen || document.hidden) return;
      last = 0;
      raf = requestAnimationFrame(tick);
    }
    window.addEventListener('scroll', wake, { passive: true });
    document.addEventListener('visibilitychange', wake);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => { onScreen = es.some(e => e.isIntersecting); wake(); }, { rootMargin: '80px' }).observe(pin);
    } else onScreen = true;
    const resized = () => { size(); if (ready) { shown = target(); draw(); } };
    if ('ResizeObserver' in window) new ResizeObserver(resized).observe(canvas);
    else window.addEventListener('resize', resized);
  }
})();
