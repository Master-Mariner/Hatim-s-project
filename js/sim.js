// Simulation state & simplified physics for the PA-28-161 trainer.
// Values/limits quoted from the manual (see data.js). The dynamics themselves (engine, flight model) are an
// EDUCATIONAL APPROXIMATION written for this trainer — the manual publishes no performance data — and are
// labelled as such in the UI ("Simulation assumptions" panel).
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;

export const FLAP_SET = [0, 10, 25, 40];
export const MAG_SEQ = ['OFF', 'R', 'L', 'BOTH', 'START'];

export function freshState(opts = {}) {
  return {
    // switches / controls
    batt: false, alt: false, avionics: false, nav: false, anti: false, land: false, pitot: false, pump: false, panel: false,
    fuelSel: 'OFF', mag: 'OFF', throttle: 0, mixture: 0, carb: false, flaps: 0, parkbrake: true, primer: 'LOCKED', primed: 0,
    trim: 0, rtrim: 0, cb: true, altField: true, cabinHeat: false, doorPax: 'OPEN', doorBag: 'OPEN', fan: false, emerBus: false,
    radios: { kx170: false, kx175: false, kt76: false, gps: false, kn62: false, kr85: false, kma: false },
    xpdr: 'OFF', annTest: false,
    // exterior / ground
    ext: { chocks: true, tie: true, tow: false, oilQts: 7 }, insp: {},
    // engine
    eng: { running: false, rpm: 0, oilP: 0, oilT: 60, fuelP: 0, vac: 0, egt: 0, cranking: 0, runTime: 0, fuelFlow: 0 },
    tankL: 25, tankR: 25, battCharge: 1,
    elec: { amps: 0, altOut: false, bus: false },
    // flight
    fl: { onGround: true, ias: 0, alt: 0, vs: 0, pitch: 0, bank: 0, hdg: 276, pitchCmd: 0, bankCmd: 0, rudder: 0, brake: false, stalled: false, gyro: 0, hardLanding: false, fieldElev: 0 },
    baro: 29.92,
    faults: { alt: false, oil: false, badTank: null, fuelP: false, pitotBlock: false, fire: false },
    ack: {}, // instruments the pilot has looked at (clicked)
    flags: { hotStart: false },
    ...opts,
  };
}

export class Sim {
  constructor() { this.s = freshState(); this.t = 0; this.log = []; this.subs = []; this.limitHits = {}; this.reset(); }
  on(fn) { this.subs.push(fn); }
  emit(type, d) { this.subs.forEach(f => f(type, d)); }
  reset(kind = 'cold') {
    this.s = freshState(); this.t = 0; this.log = []; this.limitHits = {}; this.runStartedAt = null;
    if (kind === 'cruise') this.setupAirborne();
    if (kind === 'warm') { this.s.eng.oilT = 150; this.s.flags.hotStart = true; }
    this.emit('reset');
  }
  setupAirborne() {
    const s = this.s; Object.assign(s, { batt: true, alt: true, avionics: true, nav: true, anti: true, pitot: false, pump: false, fuelSel: 'LEFT', mag: 'BOTH', throttle: 0.88, mixture: 1, parkbrake: false, doorPax: 'LATCHED', doorBag: 'CLOSED', cabinHeat: false });
    Object.assign(s.radios, { kx170: true, kx175: true, kt76: true, gps: true, kn62: true, kr85: true, kma: true });
    s.ext = { chocks: false, tie: false, tow: false, oilQts: 8 }; s.tankL = 20; s.tankR = 20;
    Object.assign(s.eng, { running: true, rpm: 2400, oilP: 75, oilT: 185, fuelP: 4, vac: 5, runTime: 600 });
    Object.assign(s.fl, { onGround: false, ias: 105, alt: 3000, vs: 0, pitch: 0, hdg: 276, gyro: 1, fieldElev: 0 }); s.trim = 0.92;
    s.battCharge = 1;
  }
  // ---- user actions (all go through here so they are logged for the performance report) ----
  set(key, val, label) {
    const s = this.s; const old = s[key];
    if (old === val) return;
    s[key] = val;
    this.record('action', label || `${key} → ${val}`, { key, val });
    // sim side effects of discrete actions
    if (key === 'mag' && val === 'START') { s.eng.cranking = 0; }
    this.emit('change', key);
  }
  setRadio(k, v) { this.s.radios[k] = v; this.record('action', `${k} → ${v ? 'ON' : 'OFF'}`, { key: 'radio.' + k, val: v }); this.emit('change', 'radio'); }
  acknowledge(id) { if (!this.s.ack[id]) { this.s.ack[id] = this.t + 1e-3; this.record('check', `Checked ${id}`, { key: 'ack.' + id }); } else this.s.ack[id] = this.t + 1e-3; this.emit('change', 'ack'); }
  record(type, text, d = {}) { this.log.push({ t: +this.t.toFixed(1), type, text, ...d }); if (this.log.length > 4000) this.log.shift(); }
  limit(id, text) { if (!this.limitHits[id]) { this.limitHits[id] = { t: this.t, text, n: 0 }; this.record('limit', 'LIMIT: ' + text, { id }); } this.limitHits[id].n++; this.emit('limit', text); }
  prime() { this.s.primer = 'OUT'; this.s.primed = 3; this.record('action', 'Primer used', { key: 'primer', val: 'PRIME' }); setTimeout(() => { this.s.primer = 'LOCKED'; this.record('action', 'Primer → LOCKED', { key: 'primer', val: 'LOCKED' }); this.emit('change', 'primer'); }, 1200); this.emit('change', 'primer'); }
  injectFault(f) { Object.assign(this.s.faults, f); this.record('fault', 'Fault injected: ' + JSON.stringify(f)); this.emit('change', 'fault'); }
  fuelAvail() { const s = this.s; return s.fuelSel !== 'OFF' && this.tankQty() > 1 && s.fuelSel !== s.faults.badTank; }
  tankQty(sel = this.s.fuelSel) { return sel === 'LEFT' ? this.s.tankL : sel === 'RIGHT' ? this.s.tankR : 0; }

  // ---- stepping ----
  tick(dtReal) {
    const dt = Math.min(dtReal, 0.1); this.t += dt; const s = this.s, e = s.eng, f = s.fl;
    // --- electrics (bus alive?) ---
    s.elec.bus = s.batt && s.battCharge > 0.02 && s.cb;
    const rpmFrac0 = e.rpm / 2700;
    s.elec.altOut = s.batt && s.alt && s.altField && e.running && e.rpm > 650 && !s.faults.alt && s.elec.bus;
    let load = 0;
    if (s.elec.bus) {
      load = (s.pump ? 4 : 0) + (s.nav ? 3 : 0) + (s.anti ? 5 : 0) + (s.land ? 8 : 0) + (s.pitot ? 6 : 0) + (s.panel ? 3 : 0) + (s.fan ? 2 : 0) + 3; // 3 A baseline (stall horn/turn coordinator, assumed)
      if (s.avionics) load += Object.values(s.radios).filter(Boolean).length * 2.5;
      if (e.cranking > 0) load += 120;
    }
    s.elec.amps = s.elec.altOut ? load + 2 : 0;
    if (s.elec.bus && !s.elec.altOut) s.battCharge = Math.max(0, s.battCharge - load / (35 * 3600) * 2);
    if (s.elec.altOut && s.battCharge < 1) s.battCharge = Math.min(1, s.battCharge + 0.0008);
    // --- starter / engine ---
    const fuelAvail = this.fuelAvail();
    const fuelFlowOK = fuelAvail && (s.pump && s.elec.bus || e.running);
    if (s.mag === 'START' && s.elec.bus && !e.running) {
      e.cranking += dt; e.rpm = lerp(e.rpm, 220, 0.2);
      const prop = (s.mixture > 0.5) && (s.throttle < 0.45) && (fuelFlowOK || s.primed > 0) && (s.throttle > 0.02 || s.flags.hotStart);
      if (prop && e.cranking > (s.flags.hotStart || e.oilT > 110 ? 1.5 : 2.5)) { e.running = true; e.runTime = 0; e.rpm = 700; this.record('event', 'Engine started', { key: 'engine.start' }); this.runStartedAt = this.t; if (s.primed > 0) s.primed--; }
      if (e.cranking > 12 && !e.running) { if (!this.limitHits['crank']) this.limit('crank', 'Starter cranked > 10 s without start (prime and repeat — p.76)'); }
    } else { if (e.cranking > 0 && !e.running) e.cranking = 0; if (!e.running) e.rpm = lerp(e.rpm, e.rpm > 150 ? (f.onGround ? 0 : this.windmill()) : 0, 0.05); }
    if (e.running) {
      e.runTime += dt;
      const magOK = s.mag === 'BOTH' || s.mag === 'L' || s.mag === 'R' || s.mag === 'START';
      let fuelOK = fuelAvail && s.mixture > 0.08;
      if (!fuelAvail) { e.starve = (e.starve || 0) + dt; if (e.starve > 4) fuelOK = false; else fuelOK = s.mixture > 0.08; } else e.starve = 0;
      if (!magOK || !fuelOK || (s.faults.fire && false)) { e.running = false; this.record('event', `Engine stopped (${!magOK ? 'magnetos OFF' : s.mixture <= 0.08 ? 'mixture IDLE CUT-OFF' : 'fuel starvation'})`, { key: 'engine.stop' }); this.emit('change', 'engine'); }
      else {
        const thr = s.throttle, ias = f.ias;
        let tgt = 600 + 1700 * thr + thr * ias * 3.2 + (f.onGround ? 0 : Math.max(0, ias - 100) * 4 * (1 - thr * 0.5));
        if (s.mag === 'L' || s.mag === 'R') tgt -= 95 + Math.sin(this.t * 3) * 8;
        if (s.carb) tgt -= 60 + thr * 30;
        tgt *= 0.82 + 0.18 * Math.min(1, s.mixture * 1.05);
        e.rpm = lerp(e.rpm, tgt, 1 - Math.exp(-dt * 2.2));
        e.rpm += Math.sin(this.t * 7) * 3;
        const gph = (1.8 + 9 * Math.pow(e.rpm / 2700, 2.2)) * (0.72 + 0.28 * s.mixture); e.fuelFlow = gph;
        const used = gph / 3600 * dt; if (s.fuelSel === 'LEFT') s.tankL = Math.max(0, s.tankL - used); else if (s.fuelSel === 'RIGHT') s.tankR = Math.max(0, s.tankR - used);
        if (e.rpm > 2700) this.limit('rpm', `RPM above 2,700 red line (${Math.round(e.rpm)})`);
      }
    }
    if (!e.running && !(s.mag === 'START' && s.elec.bus)) e.fuelFlow = 0;
    // engine gauges
    const run = e.running;
    const oilTgtP = run ? (s.faults.oil ? 18 : (35 + (e.rpm / 2700) * 50 + Math.max(0, 140 - e.oilT) * 0.25)) : 0;
    e.oilP = lerp(e.oilP, oilTgtP, 1 - Math.exp(-dt * (run ? 1.2 : 0.8)));
    e.oilT = lerp(e.oilT, run ? 150 + (e.rpm / 2700) * 60 : 60, 1 - Math.exp(-dt * (run ? 0.012 : 0.003)));
    if (run && e.oilT > 160 && e.oilT < 240 && f.onGround && s.throttle < 0.2) e.oilT += 0.05;
    const fpTgt = !s.elec.bus && !run ? 0 : (run ? (s.faults.fuelP && !s.pump ? 0.2 : 4.0 + (s.pump ? 0.6 : 0)) : (s.pump && fuelAvail ? 3.0 : 0));
    e.fuelP = lerp(e.fuelP, s.faults.fuelP && !s.pump ? 0.2 : fpTgt, 1 - Math.exp(-dt * 2));
    e.vac = lerp(e.vac, run ? Math.min(5.0, e.rpm / 150) : 0, 1 - Math.exp(-dt * 1.0));
    e.egt = lerp(e.egt, run ? 900 + 600 * (e.rpm / 2700) * (1.15 - 0.3 * s.mixture * 0.5) : 100, 1 - Math.exp(-dt * 0.3));
    if (run && e.runTime > 30 && e.oilP < 25 && !s.faults.oil) this.limit('oilp', 'Oil pressure below 25 PSI after 30 s (stop engine — p.76)');
    if (run && e.oilP > 100) this.limit('oilp+', 'Oil pressure above 100 PSI');
    if (run && e.oilT > 245) this.limit('oilt', 'Oil temperature above 245°F');
    if (run && e.runTime > 30 && e.oilP < 25 && s.faults.oil) { /* scenario: handled by emergency checks */ }
    if (this.runStartedAt != null && run && e.runTime > 30 && e.oilP < 1 && !s.faults.oil) { /* silent */ }
    // --- flight model ---
    this.flight(dt);
    if (f.ias > 160) this.limit('vne', 'VNE 160 KIAS exceeded');
    if (f.ias > 103 && s.flaps > 0) this.limit('vfe', `Flaps extended above 103 KIAS (flaps ${s.flaps}°)`);
    if (f.ias > 126 && !f.onGround) this.limit('vno', 'Above 126 KIAS (yellow arc) — caution, smooth air only', 1);
    if (!f.onGround && f.ias > 60 && (s.doorPax !== 'LATCHED' || s.doorBag !== 'CLOSED')) this.limit('door', 'Took off with a door not latched/closed (p.15)');
    if (f.hardLanding) this.limit('hard', 'Hard / fast landing');
    if (Math.abs(f.bank) > 60) this.limit('bank', 'Bank exceeded 60° (Normal category limit — p.12)');
    if (f.pitch > 30) this.limit('pitch', 'Pitch exceeded 30° (p.12)');
    this.emit('tick');
  }
  windmill() { return this.s.fl.onGround ? 0 : Math.max(0, this.s.fl.ias * 12); }
  stallSpeed() { const fl = this.s.flaps; return fl >= 40 ? 44 : fl >= 25 ? 46 : fl >= 10 ? 48 : 50; }
  flight(dt) {
    const s = this.s, f = s.fl, e = s.eng;
    f.gyro = lerp(f.gyro, e.vac > 3.5 ? 1 : 0, 1 - Math.exp(-dt * 0.15));
    const r = e.running ? clamp(e.rpm / 2700, 0, 1.05) : 0; const flapDrag = 1 + s.flaps / 55;
    const restrained = f.onGround && (s.ext.chocks || s.ext.tie);
    const brk = f.brake || false; const parked = s.parkbrake;
    // keep pilot input springs
    f.pitchCmd = clamp(f.pitchCmd, -1, 1); f.bankCmd = clamp(f.bankCmd, -1, 1);
    if (!this.keyP) f.pitchCmd = lerp(f.pitchCmd, 0, 1 - Math.exp(-dt * 1.2));
    if (!this.keyB) f.bankCmd = lerp(f.bankCmd, 0, 1 - Math.exp(-dt * 1.2));
    if (!this.keyR) f.rudder = lerp(f.rudder, 0, 1 - Math.exp(-dt * 3));
    const thrustAcc = 6.0 * r * r * (1 - f.ias / 190) * (e.running ? 1 : 0);
    const drag = 0.00019 * f.ias * f.ias * flapDrag + (e.running ? 0 : 0.00012 * f.ias * f.ias);
    if (f.onGround) {
      f.pitch = lerp(f.pitch, f.ias > 50 ? f.pitchCmd * 12 : 0, 0.1); f.bank = 0; f.vs = 0;
      let acc = thrustAcc - drag - (f.ias > 0.3 ? 0.35 : 0) - 0.008 * f.ias;
      if (brk) acc -= 3.2; if (parked) acc = (r > 0.92 ? acc * 0.3 : -5);
      if (restrained) acc = Math.min(0, acc);
      f.ias = Math.max(0, f.ias + acc * dt);
      const steer = f.rudder * (f.ias > 0.5 ? Math.min(1, 6 / Math.max(f.ias, 6) + 0.25) * 14 : 0);
      f.hdg = (f.hdg + steer * dt + 360) % 360;
      if (f.ias >= 55 && f.pitchCmd > 0.1 && !restrained && f.pitch > 2) { f.onGround = false; f.alt = Math.max(f.alt, f.fieldElev + 0.5); this.record('event', `Lift-off at ${Math.round(f.ias)} KIAS`, { key: 'liftoff', ias: f.ias }); this.emit('change', 'liftoff'); }
      if (f.ias > 130 && f.onGround) f.onGround = false;
    } else {
      const trimSpd = 82 + s.trim * 25 - s.flaps * 0.45;
      let pT = f.pitchCmd * 14 + (f.ias - trimSpd) * 0.12 + (e.running ? 0.8 : 0) * 0;
      f.pitch = lerp(f.pitch, pT, 1 - Math.exp(-dt * 0.9));
      const alpha = clamp(2 + (80 - f.ias) * 0.1, -2, 16);
      const stall = f.ias < this.stallSpeed() - 2;
      if (stall && !f.stalled) { f.stalled = true; this.record('event', 'Aerodynamic stall', { key: 'stall' }); this.limit('stall', 'Stall (below ' + this.stallSpeed() + ' KIAS)'); }
      if (!stall && f.ias > this.stallSpeed() + 8) f.stalled = false;
      if (f.stalled) f.pitch = lerp(f.pitch, -15, 1 - Math.exp(-dt * 0.8));
      const gamma = (f.pitch - alpha) * Math.PI / 180;
      const gammaS = f.stalled ? -0.3 : gamma;
      let acc = thrustAcc - drag - 19.1 * Math.sin(f.pitch * Math.PI / 180) + 0.0 ;
      acc += 19.1 * Math.sin(alpha * Math.PI / 180) * 0.0;
      f.ias = clamp(f.ias + acc * dt, 20, 220);
      f.vs = lerp(f.vs, f.ias * 101.3 * Math.sin(gammaS), 1 - Math.exp(-dt * 1.5));
      f.alt += f.vs / 60 * dt;
      const tb = clamp(f.bankCmd * 45, -60, 60); f.bank = lerp(f.bank, tb, 1 - Math.exp(-dt * 1.2));
      f.hdg = (f.hdg + 1091 * Math.tan(f.bank * Math.PI / 180) / Math.max(f.ias * 1.04, 40) * dt + 360) % 360;
      if (f.alt <= f.fieldElev) {
        f.alt = f.fieldElev;
        const hard = f.vs < -700 || f.ias > 90 || Math.abs(f.bank) > 12 || f.ias < 38;
        f.onGround = true; f.hardLanding = hard; f.vs = 0; f.bank = 0; f.stalled = false;
        this.record('event', `Touchdown at ${Math.round(f.ias)} KIAS${hard ? ' (hard/fast)' : ''}`, { key: 'touchdown', ias: f.ias, hard });
        this.emit('change', 'touchdown');
      }
      // engine-out windmilling & airstart
      if (!e.running) { e.rpm = lerp(e.rpm, this.windmill() * 0.9, 0.05); const s2 = s; if (e.rpm > 700 && s2.mixture > 0.5 && this.fuelAvail() && s2.pump && s2.elec.bus && (s2.mag === 'BOTH')) { e.running = true; e.runTime = 0; this.record('event', 'Engine restarted in flight', { key: 'engine.airstart' }); } }
    }
  }
  // ---- derived instrument values ----
  ias() { const f = this.s.fl; if (this.s.faults.pitotBlock && !this.s.pitot) return f.onGround ? f.ias : Math.max(0, 140 - (this.t % 60)); return f.ias; }
  altIndicated() { return this.s.fl.alt + (29.92 - this.s.baro) * 1000; }
  annunciators() {
    const s = this.s, e = s.eng; const p = s.elec.bus;
    return { alt: p && !s.elec.altOut || (p && s.annTest), oil: p && (e.oilP < 25) || (p && s.annTest), vac: p && (e.vac < 3.5) || (p && s.annTest), lowv: p && (!s.elec.altOut) || (p && s.annTest) };
  }
  stallHorn() { const f = this.s.fl; return this.s.elec.bus && !f.onGround && f.ias < this.stallSpeed() + 7; }
}
