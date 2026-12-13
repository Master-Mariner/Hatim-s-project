// Procedural 3D PA-28-161 Warrior II built from primitives (dimensions from manual p.6: length 7.3 m, span 10.7 m, height 2.2 m).
// It is an original low-poly model — the manual's pictures are copyrighted and not used. Nose = +X, up = +Y, right wing = +Z.
import * as THREE from '../vendor/three/three.module.js';
import { OrbitControls } from '../vendor/three/controls/OrbitControls.js';

const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, metalness: 0.15, ...o });
export const HOTSPOTS = { cabin: [0.6, 0.3, 1.0], 'wing-l': [0.2, -0.3, -3.2], 'wing-r': [0.2, -0.3, 3.2], nose: [3.0, 0, 0], prop: [3.9, 0, 0], ngear: [2.2, -0.8, 0], mgear: [0.15, -0.8, 1.6], tail: [-3.4, 0.6, 0], door: [0.3, 0.1, 0.7], ant: [-0.4, 0.75, 0] };

export class Aircraft3D {
  constructor(host, onSelect) {
    this.host = host; this.onSelect = onSelect; this.parts = {}; this.done = new Set(); this.selected = null; this.running = false; this.spin = false;
    const w = host.clientWidth || 800, h = host.clientHeight || 500;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true }); this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); this.renderer.setSize(w, h);
    host.innerHTML = ''; host.appendChild(this.renderer.domElement);
    this.scene = new THREE.Scene(); this.scene.background = new THREE.Color(0x8fb4d6); this.scene.fog = new THREE.Fog(0x8fb4d6, 25, 70);
    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 200); this.camera.position.set(9, 3.2, 9);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement); this.controls.enableDamping = true; this.controls.maxPolarAngle = Math.PI * 0.49; this.controls.minDistance = 1.5; this.controls.maxDistance = 30; this.controls.target.set(0, 0, 0);
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x556655, 1.0)); const d = new THREE.DirectionalLight(0xffffff, 1.6); d.position.set(8, 12, 6); this.scene.add(d);
    const g = new THREE.Mesh(new THREE.CircleGeometry(60, 48), M(0x5d6b5a, { roughness: 1 })); g.rotation.x = -Math.PI / 2; g.position.y = -1.2; this.scene.add(g);
    const apron = new THREE.Mesh(new THREE.CircleGeometry(11, 48), M(0x6b6e72, { roughness: 1 })); apron.rotation.x = -Math.PI / 2; apron.position.y = -1.19; this.scene.add(apron);
    this.plane = new THREE.Group(); this.scene.add(this.plane); this.build();
    this.ray = new THREE.Raycaster(); this.mouse = new THREE.Vector2();
    const cv = this.renderer.domElement; let down = null;
    cv.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
    cv.addEventListener('pointerup', e => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 5) this.pick(e); down = null; });
    cv.addEventListener('pointermove', e => this.hover(e));
    new ResizeObserver(() => this.resize()).observe(host);
  }
  hs(mesh, id) { mesh.userData.hs = id; mesh.traverse(m => { m.userData.hs = id; }); (this.parts[id] = this.parts[id] || []).push(mesh); return mesh; }
  add(mesh, id, parent) { (parent || this.plane).add(mesh); if (id) this.hs(mesh, id); return mesh; }
  build() {
    const white = M(0xeeeeee), blue = M(0x1f6fb5), dark = M(0x151a20, { roughness: 0.2, metalness: 0.4 }), grey = M(0x888c92), black = M(0x111111), red = M(0xd22, { emissive: 0x330000 }), green = M(0x2c4, { emissive: 0x002200 });
    // fuselage (lathe about X)
    const prof = [[-3.8, 0.05], [-3.2, 0.12], [-2.4, 0.22], [-1.4, 0.4], [-0.4, 0.53], [0.6, 0.56], [1.4, 0.52], [2.1, 0.48]].map(([x, r]) => new THREE.Vector2(r, x));
    const fus = new THREE.Mesh(new THREE.LatheGeometry(prof, 28), white); fus.geometry.rotateZ(-Math.PI / 2); fus.scale.set(1, 1.05, 0.95); this.add(fus, 'cabin');
    const cowP = [[2.05, 0.48], [2.5, 0.47], [3.2, 0.42], [3.55, 0.3], [3.7, 0.15]].map(([x, r]) => new THREE.Vector2(r, x));
    const cow = new THREE.Mesh(new THREE.LatheGeometry(cowP, 28), blue); cow.geometry.rotateZ(-Math.PI / 2); this.add(cow, 'nose');
    const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.565, 0.565, 0.08, 28, 1, true), blue); stripe.rotation.z = Math.PI / 2; stripe.position.set(0.6, 0, 0); this.add(stripe, 'cabin');
    // inlet + landing light
    const inl = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), black); inl.scale.set(0.5, 0.7, 1.6); inl.position.set(3.45, -0.15, 0.2); this.add(inl, 'nose');
    const inl2 = inl.clone(); inl2.position.z = -0.2; this.add(inl2, 'nose');
    const ll = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), M(0xffeeaa, { emissive: 0x665500 })); ll.position.set(3.55, -0.05, 0); this.add(ll, 'nose');
    // windows & canopy
    const ws = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.42, 0.88), dark); ws.position.set(1.2, 0.5, 0); ws.rotation.z = -0.5; this.add(ws, 'cabin');
    for (const s of [-1, 1]) { [[0.6, 0.62], [-0.2, 0.62], [-1.0, 0.4]].forEach(([x, w]) => { const win = new THREE.Mesh(new THREE.BoxGeometry(w * 0.75, 0.3, 0.02), dark); win.position.set(x, 0.32, s * 0.5); this.add(win, 'cabin'); }); }
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.07, 0.8), white); roof.position.set(0.0, 0.62, 0); this.add(roof, 'cabin');
    // doors (right side +z)
    const pax = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.7, 0.03), M(0xdddddd)); pax.position.set(0.15, 0.22, 0.535); this.add(pax, 'door');
    const hnd = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.04), grey); hnd.position.set(0.5, 0.15, 0.56); this.add(hnd, 'door');
    const bag = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.4, 0.03), M(0xdddddd)); bag.position.set(-1.45, 0.17, 0.49); this.add(bag, 'door');
    // propeller & spinner
    const spin = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.3, 20), grey); spin.rotation.z = -Math.PI / 2; spin.position.set(3.85, 0, 0); this.add(spin, 'prop');
    this.propG = new THREE.Group(); this.propG.position.set(3.72, 0, 0); this.plane.add(this.propG); this.hs(this.propG, 'prop');
    const bl = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.88, 0.1), black); this.propG.add(bl); this.hs(bl, 'prop');
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.18, 0.1), M(0xe8b100)); tip.position.y = 0.85; this.propG.add(tip); tip.userData.hs = 'prop'; const tip2 = tip.clone(); tip2.position.y = -0.85; this.propG.add(tip2); tip2.userData.hs = 'prop';
    // wings
    const mkWing = side => {
      const sh = new THREE.Shape(); sh.moveTo(0.75, 0); sh.lineTo(-0.85, 0); sh.lineTo(-0.85, 1.8); sh.lineTo(-0.55, 5.35); sh.lineTo(0.15, 5.35); sh.lineTo(0.75, 1.8); sh.closePath();
      const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.1, bevelEnabled: false }); geo.rotateX(Math.PI / 2); // shape y -> z, extrude -> -y
      const id = side < 0 ? 'wing-l' : 'wing-r'; const w = new THREE.Mesh(geo, white); w.scale.z = side; w.position.set(0, -0.28, 0); this.add(w, id);
      const tank = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.012, 2.1), M(0xc9d6e4)); tank.position.set(0.5, -0.275, side * 2.2); this.add(tank, id);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.03, 14), M(0x222)); cap.position.set(0.45, -0.25, side * 3.4); this.add(cap, id);
      const flap = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.06, 1.55), M(0xe2e2e2)); flap.position.set(-0.68, -0.31, side * 1.35); this.add(flap, id);
      const ail = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.05, 1.75), M(0xdadada)); ail.position.set(-0.5, -0.31, side * 4.0); ail.rotation.y = side * -0.07; this.add(ail, id);
      const tl = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), side < 0 ? red : green); tl.position.set(-0.2, -0.24, side * 5.4); this.add(tl, id);
      const tie = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 6, 12), grey); tie.position.set(-0.1, -0.34, side * 4.6); tie.rotation.x = Math.PI / 2; this.add(tie, id);
      if (side < 0) { const pit = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.35, 8), grey); pit.rotation.z = Math.PI / 2; pit.position.set(0.9, -0.42, -2.0); this.add(pit, id); const ld = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.1), grey); ld.position.set(0.75, -0.26, -3.0); this.add(ld, id); }
    };
    mkWing(-1); mkWing(1);
    // tail
    const fs = new THREE.Shape(); fs.moveTo(0, 0); fs.lineTo(1.0, 0); fs.lineTo(0.55, 1.5); fs.lineTo(0.15, 1.5); fs.closePath();
    const fin = new THREE.Mesh(new THREE.ExtrudeGeometry(fs, { depth: 0.07, bevelEnabled: false }), white); fin.position.set(-3.95, 0.1, -0.035); this.add(fin, 'tail');
    const rud = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.25, 0.05), blue); rud.position.set(-4.2, 0.9, 0); this.add(rud, 'tail');
    const sab = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.06, 3.9), white); sab.position.set(-3.75, 0.12, 0); this.add(sab, 'tail');
    const tt = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 1.0), M(0xd0d0d0)); tt.position.set(-4.25, 0.12, 0); this.add(tt, 'tail');
    const cone = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), grey); cone.position.set(-3.85, 0.08, 0); this.add(cone, 'tail');
    for (const s of [-1, 1]) { const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.02, 10), black); sp.rotation.x = Math.PI / 2; sp.position.set(-2.3, 0.1, s * 0.2); this.add(sp, 'tail'); }
    // antennas
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.5, 6), black); wh.position.set(-0.4, 0.9, 0.1); wh.rotation.z = 0.25; this.add(wh, 'ant');
    const bladeA = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 0.012), black); bladeA.position.set(0.9, 0.66, -0.2); this.add(bladeA, 'ant');
    // landing gear
    const ng = new THREE.Group(); ng.position.set(2.2, -0.55, 0); this.plane.add(ng); this.hs(ng, 'ngear');
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.55, 8), grey); strut.position.y = -0.1; ng.add(strut);
    const nw = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.12, 20), black); nw.rotation.x = Math.PI / 2; nw.position.y = -0.4; ng.add(nw); const nh = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.14, 12), grey); nh.rotation.x = Math.PI / 2; nh.position.y = -0.4; ng.add(nh);
    this.hs(ng, 'ngear');
    for (const s of [-1, 1]) {
      const mg = new THREE.Group(); mg.position.set(0.15, -0.35, s * 1.55); this.plane.add(mg);
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.5, 8), grey); st.position.y = -0.1; mg.add(st);
      const wl = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.16, 22), black); wl.rotation.x = Math.PI / 2; wl.position.set(0, -0.55, s * 0.0); mg.add(wl);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.18, 14), grey); hub.rotation.x = Math.PI / 2; hub.position.set(0, -0.55, 0); mg.add(hub);
      const pant = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), white); pant.scale.set(1.4, 0.8, 0.55); pant.position.set(-0.05, -0.5, s * 0.14); mg.add(pant);
      this.hs(mg, 'mgear');
    }
    // chocks + towbar (toggled by sim state)
    this.chocks = new THREE.Group(); const cm = M(0xe8b100);
    [[2.2, -1.05, 0.28], [2.2, -1.05, -0.28], [0.15, -1.05, 1.9], [0.15, -1.05, -1.2]].forEach(([x, y, z]) => { const c = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.18, 0.12), cm); c.position.set(x + (x > 1 ? 0.0 : 0), y, z); this.chocks.add(c); });
    this.plane.add(this.chocks); this.hs(this.chocks, 'ngear');
    this.tow = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.04, 0.05), M(0xcc2222)); this.tow.position.set(2.9, -1.0, 0); this.plane.add(this.tow); this.hs(this.tow, 'ngear'); this.tow.visible = false;
    this.ties = new THREE.Group(); [[-0.1, -4.6], [-0.1, 4.6], [-4.3, 0]].forEach(([x, z]) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.2, 4), M(0x333333)); l.position.set(x, -0.8, z); l.rotation.z = 0.3; this.ties.add(l); }); this.plane.add(this.ties); this.hs(this.ties, 'wing-l');
    this.plane.position.y = 0.0;
    // hotspot markers
    this.markers = {}; const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g2 = cv.getContext('2d'); g2.beginPath(); g2.arc(32, 32, 26, 0, 7); g2.fillStyle = '#fff'; g2.fill(); g2.lineWidth = 6; g2.strokeStyle = '#000'; g2.stroke(); const dot = new THREE.CanvasTexture(cv);
    for (const [id, p] of Object.entries(HOTSPOTS)) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: 0xffb400, depthTest: false, transparent: true, opacity: 0.95 })); sp.scale.set(0.26, 0.26, 1); sp.position.set(...p); sp.renderOrder = 10; sp.userData.hs = id; sp.userData.marker = true; this.plane.add(sp); this.markers[id] = sp; }
  }
  resize() { const w = this.host.clientWidth, h = this.host.clientHeight; if (!w || !h) return; this.renderer.setSize(w, h); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); }
  rayFrom(e) { const r = this.renderer.domElement.getBoundingClientRect(); this.mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); this.ray.setFromCamera(this.mouse, this.camera); const hit = this.ray.intersectObjects(this.plane.children, true).find(h => h.object.userData.hs); return hit ? hit.object.userData.hs : null; }
  pick(e) { const id = this.rayFrom(e); if (id) { this.select(id, false); this.onSelect && this.onSelect(id); } }
  hover(e) { const id = this.rayFrom(e); this.renderer.domElement.style.cursor = id ? 'pointer' : 'grab'; if (id !== this.hov) { this.hov = id; this.paint(); } }
  paint() { for (const [id, list] of Object.entries(this.parts)) { const hot = id === this.selected ? 0x3a2a00 : id === this.hov ? 0x221800 : this.done.has(id) ? 0x052a08 : 0x000000; list.forEach(o => o.traverse(m => { if (m.material && m.material.emissive && !m.userData.noPaint) { if (!m.userData.baseEm) m.userData.baseEm = m.material.emissive.getHex(); m.material.emissive.setHex(hot || m.userData.baseEm); } })); }
    for (const [id, m] of Object.entries(this.markers)) { m.material.color.setHex(id === this.selected ? 0xffffff : this.done.has(id) ? 0x33dd55 : 0xffb400); m.scale.setScalar(id === this.selected ? 0.38 : 0.26); } }
  select(id, fly = true) { this.selected = id; this.paint(); if (fly && HOTSPOTS[id]) { const p = new THREE.Vector3(...HOTSPOTS[id]); this.flyTo = { target: p, t: 0, from: this.controls.target.clone(), camFrom: this.camera.position.clone(), camTo: p.clone().add(this.dirFor(id)) }; } }
  dirFor(id) { const p = HOTSPOTS[id]; const side = Math.sign(p[2]) || 1; if (id === 'prop' || id === 'nose') return new THREE.Vector3(3.2, 0.8, 2.2); if (id === 'tail') return new THREE.Vector3(-3, 1.6, 3.4); if (id === 'ngear') return new THREE.Vector3(2.0, 0.6, 2.4); if (id === 'cabin') return new THREE.Vector3(1.5, 1.6, 4.2); return new THREE.Vector3(1.5, 1.8, 2.8 * side + 0.1); }
  markDone(id) { this.done.add(id); this.paint(); }
  setState(s) { this.chocks.visible = !!s.chocks; this.ties.visible = !!s.tie; this.tow.visible = !!s.tow; this.spin = !!s.spin; }
  start() { if (this.running) return; this.running = true; const loop = () => { if (!this.running) return; requestAnimationFrame(loop); if (this.spin) this.propG.rotation.x += 0.6; if (this.flyTo) { const f = this.flyTo; f.t = Math.min(1, f.t + 0.04); const k = f.t * f.t * (3 - 2 * f.t); this.controls.target.lerpVectors(f.from, f.target, k); this.camera.position.lerpVectors(f.camFrom, f.camTo, k); if (f.t >= 1) this.flyTo = null; } this.controls.update(); this.renderer.render(this.scene, this.camera); }; this.resize(); loop(); }
  stop() { this.running = false; }
  reset() { this.flyTo = { target: new THREE.Vector3(0, 0, 0), t: 0, from: this.controls.target.clone(), camFrom: this.camera.position.clone(), camTo: new THREE.Vector3(9, 3.2, 9) }; }
}
