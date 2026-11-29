/* The Pythagoras Engine section's stage (2026-11-29): a formation built module
   by module as the page is scrolled. The stage holds the view (sticky, in a pin
   two screens taller than it, build.js buildStage) and the scroll through
   those two screens builds it: each module grows in where it was placed, in
   the order it was placed, while the view turns half round it. Complete, the
   page goes on to the next section; scrolled back, it comes apart again. The
   shown progress eases after the scroll, so a wheel's steps read as a build.

   The data is assets/models/build/<name>.json, made from the formation with
   PE's own engine (each module its own solid, in its own colour, standing on
   its lowest point): { name, modules: [{ c: '#rrggbb', v: [x,y,z…], f: [i,j,k…] }] }. */
(function () {
  const stages = document.querySelectorAll('.pe-build');
  if (!stages.length || !window.THREE) return;
  const ease = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const DONE = 0.9;     // built by 90% of the hold; the rest shows it whole
  const GROW = 1.5;     // a module grows over a module and a half of scroll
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
      size();
      shown = target();
      draw();
      wake();
    }).catch(e => console.warn('pe-build: could not read', el.dataset.build, e));

    function size() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
    }

    /* How far through the hold the page is: 0 as the stage reaches the top,
       1 as the pin lets it go. */
    function target() {
      const top = parseFloat(getComputedStyle(el).top) || 0;
      const span = pin.offsetHeight - el.offsetHeight;
      if (span <= 0) return 1;
      return Math.min(1, Math.max(0, (top - pin.getBoundingClientRect().top) / span));
    }

    let shown = 0;
    function draw() {
      const n = mods.length;
      const built = Math.min(1, shown / DONE) * (n - 1 + GROW);
      let placed = 0;
      for (let i = 0; i < n; i++) {
        const k = Math.min(1, Math.max(0, (built - i) / GROW));
        const m = mods[i];
        m.visible = k > 0;
        if (k > 0) m.scale.setScalar(Math.max(0.0001, ease(k)));
        if (k >= 1) placed++;
      }
      const countEl = el.querySelector('.pe-build-count b');   // asked each time: the page's text edits may put the words back
      if (countEl) countEl.textContent = String(placed).padStart(pad, '0');
      const bar = el.querySelector('.pe-build-bar i');
      if (bar) bar.style.transform = 'scaleX(' + (n ? placed / n : 0) + ')';
      // The view: a little above level, half round it over the hold, far enough
      // back that the whole formation fits whichever way it is turned (its
      // nearest side counted, which perspective draws larger).
      const turn = 0.55 + shown * Math.PI;
      const up = 0.3;
      const tv = Math.tan(cam.fov * Math.PI / 360), th = tv * cam.aspect;
      const d = (Math.max((half * Math.cos(up) + reach * Math.sin(up)) / tv, reach / th) + reach * 0.5) * 1.06;
      cam.position.set(centre.x + d * Math.cos(up) * Math.sin(turn), centre.y + d * Math.sin(up), centre.z + d * Math.cos(up) * Math.cos(turn));
      cam.lookAt(centre);
      renderer.render(scene, cam);
    }

    /* Drawn only while on screen and only while the shown progress is still
       catching up with the scroll. */
    let raf = 0, last = 0, onScreen = false;
    function tick(now) {
      raf = 0;
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
      last = now;
      const p = target();
      shown += (p - shown) * (1 - Math.exp(-dt * 9));
      if (Math.abs(p - shown) < 0.0005) shown = p;
      draw();
      if (shown !== p && onScreen && !document.hidden) raf = requestAnimationFrame(tick);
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
