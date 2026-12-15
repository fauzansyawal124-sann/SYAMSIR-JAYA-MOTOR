/* Latar 3D: cincin piston yang bergerak mengikuti scroll.
   WebGPU jika tersedia (Three.js memakai fallback WebGL2 sendiri), lalu WebGL, lalu tanpa 3D. */
(function () {
  let canvas = document.getElementById('scene');
  if (!canvas) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CDN = 'https://cdn.jsdelivr.net/npm/three@0.172.0/build/';

  async function boot() {
    let THREE = null, renderer = null;
    if (navigator.gpu) {
      try {
        THREE = await import(CDN + 'three.webgpu.js');
        renderer = new THREE.WebGPURenderer({ canvas: canvas, antialias: true, alpha: true });
        await renderer.init();
      } catch (e) {
        renderer = null;
        const fresh = canvas.cloneNode(); canvas.replaceWith(fresh); canvas = fresh;
      }
    }
    if (!renderer) {
      try {
        THREE = await import(CDN + 'three.module.js');
        renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
      } catch (e) { canvas.remove(); return; }
    }
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
    cam.position.set(0, 0, 9);
    scene.add(new THREE.AmbientLight(0xffffff, 1.2));
    const sun = new THREE.DirectionalLight(0xffffff, 2.4); sun.position.set(3, 5, 6); scene.add(sun);

    const colors = [0x8B865C, 0xD87355, 0x0F1B36];
    const group = new THREE.Group(); scene.add(group);
    const geo = new THREE.TorusGeometry(1.6, 0.22, 16, 48);
    const rings = [];
    for (let i = 0; i < 7; i++) {
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: colors[i % 3], roughness: 0.45, metalness: 0.25 }));
      m.rotation.x = Math.PI / 2.4; group.add(m); rings.push(m);
    }

    let p = 0, dirty = true, last = performance.now(), spin = 0;
    function size() {
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
      renderer.setSize(innerWidth, innerHeight, false);
      cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); dirty = true;
    }
    function scroll() {
      const max = document.documentElement.scrollHeight - innerHeight;
      p = max > 0 ? Math.min(Math.max(scrollY / max, 0), 1) : 0; dirty = true;
    }
    addEventListener('resize', size, { passive: true });
    addEventListener('scroll', scroll, { passive: true });
    size(); scroll();

    renderer.setAnimationLoop(function (now) {
      if (document.hidden) return;
      if (reduce && !dirty) return;
      const dt = Math.min((now - last) / 1000, 0.1); last = now;
      if (!reduce) spin += dt;
      const wide = cam.aspect > 1;
      group.scale.setScalar(wide ? 1 : 0.65);
      group.position.x = wide ? Math.cos(p * Math.PI * 2) * 3.4 : 0;
      group.rotation.y = p * Math.PI * 3 + spin * 0.15;
      const gap = 0.85 + 0.3 * Math.sin(p * Math.PI);
      rings.forEach(function (m, i) { m.position.y = (i - 3) * gap; m.rotation.z = reduce ? 0 : spin * 0.3 * (i % 2 ? 1 : -1); });
      renderer.render(scene, cam);
      dirty = false;
    });
  }
  boot().catch(function () { canvas && canvas.remove(); });
})();
