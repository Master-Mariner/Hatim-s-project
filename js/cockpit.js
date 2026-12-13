// Interactive cockpit: SVG panel + control handling, bound to the Sim state.
import * as I from './instruments.js';
import { FLAP_SET } from './sim.js';

const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };
const T = (x, y, s, size = 9, fill = '#ccd', anchor = 'middle', w = 'normal') => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" dominant-baseline="central" font-family="Helvetica,Arial,sans-serif" font-weight="${w}" style="pointer-events:none">${s}</text>`;

export class Cockpit {
  constructor(host, sim) {
    this.sim = sim; this.host = host; this.binds = []; this.ext = {}; this.bug = 276; this.rateHdg = null; this.lastHdg = 276;
    this.svg = el(`<svg viewBox="0 0 1500 900" class="cockpit-svg" xmlns="http://www.w3.org/2000/svg">${this.build()}</svg>`);
    host.innerHTML = ''; host.appendChild(this.svg);
    this.wire();
  }
  place(x, y, inner, ctl) { return `<g transform="translate(${x} ${y})">${inner}</g>`; }
  build() {
    const b = [];
    b.push(`<defs><linearGradient id="pbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2b2f"/><stop offset="1" stop-color="#1b1b1e"/></linearGradient></defs>`);
    b.push(`<rect x="0" y="0" width="1500" height="900" fill="#121214"/><path d="M10 10 H1490 V500 H10 Z" fill="url(#pbg)" stroke="#000" stroke-width="3"/>`);
    b.push(`<rect x="10" y="500" width="1480" height="390" fill="#3a2a22"/><rect x="10" y="500" width="1480" height="8" fill="#241a15"/>`);
    // six-pack
    b.push(this.place(130, 150, I.asi()), this.place(290, 150, I.attitude()), this.place(450, 150, I.altimeter()));
    b.push(this.place(130, 320, I.turnCoord()), this.place(290, 320, I.dirGyro()), this.place(450, 320, I.vsi()));
    b.push(T(130, 235, 'AIRSPEED', 8, '#789'), T(130, 405, 'TURN COORD', 8, '#789'));
    // heading bug buttons
    b.push(`<g class="btn" data-act="bug:-5" transform="translate(238 400)"><rect width="22" height="16" rx="3" fill="#333" stroke="#777"/>${T(11, 8, '◀', 9, '#fff')}</g><g class="btn" data-act="bug:5" transform="translate(320 400)"><rect width="22" height="16" rx="3" fill="#333" stroke="#777"/>${T(11, 8, '▶', 9, '#fff')}</g>${T(290, 408, 'HDG BUG', 8, '#789')}`);
    // annunciator + compass + display-only nav indicators
    b.push(this.place(40, 438, I.annunciator()));
    b.push(`<g class="btn" data-act="anntest" data-ctl="ann" transform="translate(278 440)"><rect width="64" height="20" rx="3" fill="#333" stroke="#777"/>${T(32, 10, 'PRESS TO TEST', 6.5, '#fff')}</g>`);
    b.push(this.place(580, 70, I.compass()));
    b.push(this.place(650, 62, I.navDial('vor1', 'VOR1/ILS')), this.place(720, 62, I.navDial('adf', 'ADF')), this.place(790, 62, I.navDial('vor2', 'VOR2')));
    b.push(T(720, 108, 'NAV indicators: display only — radio navigation signals not simulated', 8, '#a66'));
    // engine cluster
    b.push(this.place(580, 175, I.fuelQty('fql', 'FUEL L')), this.place(668, 175, I.oilT()), this.place(766, 175, I.fuelP()), this.place(864, 175, I.oilP()), this.place(955, 175, I.fuelQty('fqr', 'FUEL R')));
    b.push(this.place(650, 330, I.tach()), this.place(765, 330, I.egt()), this.place(850, 330, I.vac()), this.place(945, 330, I.ammeter()));
    b.push(T(650, 405, 'TACHOMETER', 8, '#789'));
    b.push(this.radios());
    // switch panel
    b.push(this.switches());
    // lower console
    b.push(this.quadrant(), this.flapsAndTrim(), this.fuelAndBrake(), this.magAndMisc(), this.flightPad(), this.breakers());
    return b.join('');
  }
  radios() {
    const R = (id, y, h, title) => `<g transform="translate(1010 ${y})"><rect width="470" height="${h}" rx="4" fill="#0d0d10" stroke="#555" stroke-width="2"/>${T(8, 11, title, 9, '#8ac', 'start', 'bold')}<g id="rd-${id}"></g></g>`;
    const knob = (id, x, y, lab) => `<g class="btn" data-act="radio:${id}" data-ctl="avionics" transform="translate(${x} ${y})"><circle r="11" fill="#222" stroke="#999"/><line x1="0" y1="0" x2="0" y2="-9" stroke="#fff" stroke-width="2" id="rk-${id}"/>${T(0, 20, lab, 7, '#8a9')}</g>`;
    let s = '';
    s += R('kma', 20, 50, 'KMA 20 AUDIO') + `<g id="kma-txt">${T(1100, 50, 'COM1  COM2  NAV  DME  MKR  ADF', 9, '#6c6')}</g>` + knob('kma', 1450, 45, 'PWR');
    s += R('kx170', 80, 62, 'KX 170B  COM 1 / NAV 1') + knob('kx170', 1450, 125, 'PWR') + `<text id="kx170-t" x="1030" y="130" font-size="22" fill="#ff9d2e" font-family="monospace" style="pointer-events:none"></text>`;
    s += R('kx175', 152, 62, 'KX 175B  COM 2 / NAV 2') + knob('kx175', 1450, 197, 'PWR') + `<text id="kx175-t" x="1030" y="202" font-size="22" fill="#ff9d2e" font-family="monospace" style="pointer-events:none"></text>`;
    s += R('kt76', 224, 62, 'KT 76A TRANSPONDER') + `<g class="btn" data-act="xpdr" data-ctl="avionics" transform="translate(1400 270)"><rect x="-44" y="-12" width="88" height="24" rx="4" fill="#333" stroke="#999"/>${T(0, 0, 'FUNCTION', 8, '#fff')}</g><text id="kt76-t" x="1030" y="274" font-size="22" fill="#ff9d2e" font-family="monospace" style="pointer-events:none"></text><circle id="kt76-r" cx="1370" cy="240" r="5" fill="#400"/>`;
    s += R('gps', 296, 62, 'GPS 100') + knob('gps', 1450, 340, 'ON/OFF') + `<text id="gps-t" x="1030" y="340" font-size="14" fill="#9fe" font-family="monospace" style="pointer-events:none"></text>`;
    s += R('kn62', 368, 50, 'KN 62A DME') + knob('kn62', 1450, 405, 'PWR') + `<text id="kn62-t" x="1030" y="410" font-size="18" fill="#ff5a3d" font-family="monospace" style="pointer-events:none"></text>`;
    s += R('kr85', 426, 50, 'KR 85 ADF') + knob('kr85', 1450, 463, 'PWR') + `<text id="kr85-t" x="1030" y="468" font-size="18" fill="#ff9d2e" font-family="monospace" style="pointer-events:none"></text>`;
    s += T(1245, 492, 'Radio tuning & navigation signals not simulated (power/avionics-bus behaviour only)', 8, '#a66');
    return s;
  }
  rocker(key, x, y, label, ctl, opts = {}) {
    return `<g class="sw" data-act="tog:${key}" data-ctl="${ctl || key}" data-bind="sw:${key}" transform="translate(${x} ${y})"><rect x="-22" y="-26" width="44" height="52" rx="5" fill="#0b0b0c" stroke="#666" stroke-width="2"/><rect class="knob" x="-15" y="-20" width="30" height="22" rx="3" fill="#c9c9c9" stroke="#fff"/>${T(0, 42, label, 8.5, '#d8d8d8', 'middle', 'bold')}<text class="state" x="0" y="-36" font-size="8" fill="#6c6" text-anchor="middle" style="pointer-events:none"></text></g>`;
  }
  switches() {
    let s = `<rect x="30" y="520" width="900" height="110" rx="6" fill="#16161a" stroke="#555" stroke-width="2"/>${T(840, 622, 'SWITCH PANEL', 8, '#789')}`;
    const L = [['batt', 'BATT MASTR'], ['alt', 'ALTR'], ['pump', 'FUEL PUMP'], ['land', 'LANDING'], ['anti', 'ANTI-COL'], ['nav', 'NAV LTS'], ['pitot', 'PITOT HT'], ['panel', 'PANEL'], ['avionics', 'AVIONICS'], ['fan', 'FAN']];
    L.forEach(([k, l], i) => { s += this.rocker(k, 75 + i * 84, 578, l, k === 'avionics' ? 'avionics' : k); });
    return s;
  }
  lever(key, x, label, col, ctl) {
    return `<g data-ctl="${ctl || key}"><rect x="${x - 4}" y="650" width="8" height="170" rx="4" fill="#050505" stroke="#555"/>${T(x, 835, label, 9, '#ddd', 'middle', 'bold')}${T(x, 641, key === 'throttle' ? 'FULL' : 'RICH', 7, '#9aa')}<g class="lever" data-drag="${key}" data-bind="lever:${key}"><rect x="${x - 20}" y="-16" width="40" height="32" rx="6" fill="${col}" stroke="#fff"/><rect x="${x - 6}" y="-12" width="12" height="24" rx="2" fill="#0003"/></g><g class="btn" data-act="step:${key}:0.1" transform="translate(${x - 38} 660)"><rect width="18" height="18" rx="3" fill="#333" stroke="#777"/>${T(9, 9, '+', 12, '#fff')}</g><g class="btn" data-act="step:${key}:-0.1" transform="translate(${x - 38} 690)"><rect width="18" height="18" rx="3" fill="#333" stroke="#777"/>${T(9, 9, '−', 12, '#fff')}</g></g>`;
  }
  quadrant() {
    return `<rect x="500" y="635" width="300" height="230" rx="8" fill="#1a1a1d" stroke="#555" stroke-width="2"/>${T(650, 866, 'THROTTLE QUADRANT', 8, '#789')}` +
      this.lever('throttle', 560, 'THROTTLE', '#222', 'throttle') + this.lever('mixture', 640, 'MIXTURE', '#c22', 'mixture') + this.carbLever(730) +
      T(560, 622, '', 1) ;
  }
  carbLever(x) {
    return `<g data-ctl="carb"><rect x="${x - 4}" y="650" width="8" height="170" rx="4" fill="#050505" stroke="#555"/>${T(x, 835, 'CARB HEAT', 9, '#ddd', 'middle', 'bold')}${T(x, 641, 'ON', 7, '#9aa')}${T(x, 826, 'OFF', 7, '#9aa')}<g class="btn lever" data-act="tog:carb"><rect x="${x - 20}" y="-16" width="40" height="32" rx="6" fill="#e8b100" stroke="#fff"/></g></g>`;
  }
  flapsAndTrim() {
    let s = `<rect x="30" y="645" width="190" height="230" rx="8" fill="#1a1a1d" stroke="#555" stroke-width="2"/>${T(125, 657, 'FLAP LEVER', 9, '#789')}`;
    FLAP_SET.forEach((fl, i) => { s += `<g class="btn" data-act="flaps:${fl}" data-ctl="flaps" data-bind="flap:${fl}" transform="translate(45 ${668 + i * 36})"><rect width="82" height="30" rx="5" fill="#2c2c30" stroke="#888"/>${T(41, 15, fl === 0 ? 'UP / 0°' : fl + '°', 11, '#fff', 'middle', 'bold')}</g>`; });
    s += T(172, 700, 'Pull up = extend', 8, '#889') + T(172, 715, 'VFE 103 KIAS', 8, '#e66');
    s += `<g transform="translate(150 832)">${T(30, -8, 'ELEV TRIM', 8, '#9ab')}<g class="btn" data-act="trim:0.1" data-ctl="trim"><rect x="0" width="28" height="22" rx="3" fill="#333" stroke="#777"/>${T(14, 11, '▲', 9, '#fff')}</g><g class="btn" data-act="trim:-0.1" data-ctl="trim"><rect x="32" width="28" height="22" rx="3" fill="#333" stroke="#777"/>${T(46, 11, '▼', 9, '#fff')}</g><text id="trim-v" x="30" y="38" font-size="9" fill="#9d9" text-anchor="middle"></text></g>`;
    s += `<g transform="translate(40 832)">${T(30, -8, 'RUDDER TRIM', 8, '#9ab')}<g class="btn" data-act="rtrim:-0.1" data-ctl="trim"><rect width="28" height="22" rx="3" fill="#333" stroke="#777"/>${T(14, 11, '◀', 9, '#fff')}</g><g class="btn" data-act="rtrim:0.1" data-ctl="trim"><rect x="32" width="28" height="22" rx="3" fill="#333" stroke="#777"/>${T(46, 11, '▶', 9, '#fff')}</g><text id="rtrim-v" x="30" y="38" font-size="9" fill="#9d9" text-anchor="middle"></text></g>`;
    return s;
  }
  fuelAndBrake() {
    let s = `<rect x="235" y="645" width="250" height="230" rx="8" fill="#1a1a1d" stroke="#555" stroke-width="2"/>${T(360, 657, 'FUEL SELECTOR (left sidewall)', 9, '#789')}`;
    ['OFF', 'LEFT', 'RIGHT'].forEach((p, i) => { s += `<g class="btn" data-act="fsel:${p}" data-ctl="fuelsel" data-bind="fsel:${p}" transform="translate(${250 + i * 76} 675)"><rect width="68" height="40" rx="5" fill="#2c2c30" stroke="#888"/>${T(34, 20, p === 'OFF' ? 'OFF' : p + ' TANK', 8, '#fff', 'middle', 'bold')}</g>`; });
    s += `<g class="btn" data-act="tog:parkbrake" data-ctl="parkbrake" data-bind="pb" transform="translate(250 735)"><rect width="215" height="42" rx="6" fill="#4a1f1f" stroke="#c66"/><text class="lbl" x="107" y="21" font-size="12" fill="#fff" text-anchor="middle" dominant-baseline="central" font-weight="bold" style="pointer-events:none">PARKING BRAKE: SET</text></g>`;
    s += `<g class="btn" data-act="primer" data-ctl="primer" data-bind="primer" transform="translate(250 790)"><rect width="100" height="40" rx="6" fill="#2c2c30" stroke="#888"/><text class="lbl" x="50" y="20" font-size="10" fill="#fff" text-anchor="middle" dominant-baseline="central" style="pointer-events:none">PRIMER: LOCKED</text></g>`;
    s += `<g class="btn" data-act="tog:cabinHeat" data-ctl="heat" data-bind="heat" transform="translate(365 790)"><rect width="100" height="40" rx="6" fill="#2c2c30" stroke="#888"/><text class="lbl" x="50" y="20" font-size="10" fill="#fff" text-anchor="middle" dominant-baseline="central" style="pointer-events:none">CABIN HEAT: OFF</text></g>`;
    return s;
  }
  magAndMisc() {
    let s = `<rect x="815" y="635" width="330" height="240" rx="8" fill="#1a1a1d" stroke="#555" stroke-width="2"/>${T(980, 647, 'IGNITION / DOORS / CHECK', 9, '#789')}`;
    ['OFF', 'R', 'L', 'BOTH', 'START'].forEach((p, i) => { s += `<g class="btn" data-act="mag:${p}" data-ctl="mag" data-bind="mag:${p}" transform="translate(${830 + i * 62} 662)"><rect width="56" height="40" rx="5" fill="#2c2c30" stroke="#888"/>${T(28, 20, p, 11, '#fff', 'middle', 'bold')}</g>`; });
    s += `<g class="btn" data-act="tog:doorPax" data-ctl="doors" data-bind="dpax" transform="translate(830 715)"><rect width="150" height="42" rx="6" fill="#2c2c30" stroke="#888"/><text class="lbl" x="75" y="21" font-size="10" fill="#fff" text-anchor="middle" dominant-baseline="central" style="pointer-events:none"></text></g>`;
    s += `<g class="btn" data-act="tog:doorBag" data-ctl="doors" data-bind="dbag" transform="translate(990 715)"><rect width="145" height="42" rx="6" fill="#2c2c30" stroke="#888"/><text class="lbl" x="72" y="21" font-size="10" fill="#fff" text-anchor="middle" dominant-baseline="central" style="pointer-events:none"></text></g>`;
    s += `<g class="btn" data-act="tog:emerBus" data-ctl="emer" data-bind="emer" transform="translate(830 770)"><rect width="150" height="38" rx="6" fill="#2c2c30" stroke="#c88"/><text class="lbl" x="75" y="19" font-size="10" fill="#fff" text-anchor="middle" dominant-baseline="central" style="pointer-events:none"></text></g>`;
    s += `<g class="btn" data-act="tog:cb" data-ctl="cb" data-bind="cb" transform="translate(990 770)"><rect width="145" height="38" rx="6" fill="#2c2c30" stroke="#888"/><text class="lbl" x="72" y="19" font-size="10" fill="#fff" text-anchor="middle" dominant-baseline="central" style="pointer-events:none"></text></g>`;
    s += `<g class="btn" data-act="tog:altField" data-ctl="cb" data-bind="altfield" transform="translate(830 818)"><rect width="305" height="36" rx="6" fill="#2c2c30" stroke="#888"/><text class="lbl" x="152" y="18" font-size="10" fill="#fff" text-anchor="middle" dominant-baseline="central" style="pointer-events:none"></text></g>`;
    return s;
  }
  flightPad() {
    return `<rect x="1160" y="520" width="330" height="355" rx="8" fill="#1a1a1d" stroke="#555" stroke-width="2"/>${T(1325, 532, 'FLIGHT CONTROLS (drag pad · keys: ↑↓ pitch, ←→ roll, Q/E rudder, B brake)', 8, '#789')}` +
      `<g id="pad" data-ctl="yoke" transform="translate(1180 545)"><rect width="150" height="150" rx="8" fill="#0d0d10" stroke="#777" data-pad="1"/><line x1="75" y1="0" x2="75" y2="150" stroke="#333"/><line x1="0" y1="75" x2="150" y2="75" stroke="#333"/><circle id="pad-dot" cx="75" cy="75" r="11" fill="#e8b100" stroke="#fff" style="pointer-events:none"/>${T(75, 10, 'PUSH (nose down)', 7, '#778')}${T(75, 140, 'PULL (nose up)', 7, '#778')}</g>` +
      `<g id="rud" data-ctl="rudder" transform="translate(1350 545)"><rect width="130" height="40" rx="6" fill="#0d0d10" stroke="#777" data-rud="1"/><line x1="65" y1="0" x2="65" y2="40" stroke="#333"/><circle id="rud-dot" cx="65" cy="20" r="10" fill="#e8b100" stroke="#fff" style="pointer-events:none"/>${T(65, 52, 'RUDDER PEDALS / NOSEWHEEL STEERING', 6.5, '#778')}</g>` +
      `<g class="btn" data-act="brake" data-ctl="brake" transform="translate(1350 610)"><rect width="130" height="46" rx="6" fill="#4a1f1f" stroke="#c66"/>${T(65, 23, 'TOE BRAKES (hold)', 10, '#fff', 'middle', 'bold')}</g>` +
      `<g id="flight-readout" transform="translate(1180 725)"><text id="fr1" x="0" y="0" font-size="12" fill="#9fe" font-family="monospace"></text><text id="fr2" x="0" y="20" font-size="12" fill="#9fe" font-family="monospace"></text><text id="fr3" x="0" y="40" font-size="12" fill="#9fe" font-family="monospace"></text><text id="fr4" x="0" y="60" font-size="12" fill="#fc8" font-family="monospace"></text><text id="fr5" x="0" y="80" font-size="12" fill="#f88" font-family="monospace"></text></g>`;
  }
  breakers() { return ''; }

  // ------------------------------------------------------------------ wiring
  svgPoint(ev) { const p = this.svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(this.svg.getScreenCTM().inverse()); }
  wire() {
    const sim = this.sim, s = () => sim.s, svg = this.svg;
    svg.addEventListener('pointerdown', ev => {
      const dial = ev.target.closest('.dial'); if (dial) { sim.acknowledge(dial.dataset.ack); this.flash(dial); }
      const drag = ev.target.closest('[data-drag]'); if (drag) { this.dragKey = drag.dataset.drag; svg.setPointerCapture(ev.pointerId); this.dragTo(ev); ev.preventDefault(); return; }
      if (ev.target.closest('[data-pad]')) { this.padDrag = true; this.padTo(ev); svg.setPointerCapture(ev.pointerId); return; }
      if (ev.target.closest('[data-rud]')) { this.rudDrag = true; this.padTo(ev); svg.setPointerCapture(ev.pointerId); return; }
      const a = ev.target.closest('[data-act]'); if (!a) return; this.act(a.dataset.act, ev, a);
    });
    svg.addEventListener('pointermove', ev => { if (this.dragKey) this.dragTo(ev); if (this.padDrag || this.rudDrag) this.padTo(ev); });
    const up = ev => { if (this.dragKey) { this.dragKey = null; } if (this.padDrag) { this.padDrag = false; sim.keyP = sim.keyB = false; } if (this.rudDrag) { this.rudDrag = false; sim.keyR = false; } if (this.brakeHeld) { this.brakeHeld = false; s().fl.brake = false; } if (this.startHeld) { this.startHeld = false; if (s().mag === 'START') sim.set('mag', 'BOTH', 'mag → BOTH (released from START)'); } };
    svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
    window.addEventListener('keydown', ev => this.key(ev, true)); window.addEventListener('keyup', ev => this.key(ev, false));
  }
  key(ev, down) {
    if (!this.host.offsetParent || /INPUT|SELECT|TEXTAREA/.test(ev.target.tagName)) return; const f = this.sim.s.fl, k = ev.key;
    const m = { ArrowUp: ['pitchCmd', -1, 'keyP'], ArrowDown: ['pitchCmd', 1, 'keyP'], ArrowLeft: ['bankCmd', -1, 'keyB'], ArrowRight: ['bankCmd', 1, 'keyB'], q: ['rudder', -1, 'keyR'], e: ['rudder', 1, 'keyR'], Q: ['rudder', -1, 'keyR'], E: ['rudder', 1, 'keyR'] }[k];
    if (m) { ev.preventDefault(); this.sim[m[2]] = down; this.keyDir = this.keyDir || {}; this.keyDir[m[0]] = down ? m[1] : 0; if (!down) delete this.keyDir[m[0]]; }
    if (k === 'b' || k === 'B') f.brake = down;
  }
  dragTo(ev) {
    const p = this.svgPoint(ev); const y = Math.max(650, Math.min(820, p.y)); const v = 1 - (y - 650) / 170; const k = this.dragKey;
    if (k === 'throttle') this.sim.set('throttle', Math.round(v * 100) / 100, `throttle → ${Math.round(v * 100)}%`);
    else if (k === 'mixture') this.sim.set('mixture', Math.round(v * 100) / 100, `mixture → ${v < 0.05 ? 'IDLE CUT-OFF' : v > 0.95 ? 'FULL RICH' : Math.round(v * 100) + '%'}`);
  }
  padTo(ev) {
    const g = this.svg.querySelector(this.rudDrag ? '#rud' : '#pad'); const p = this.svgPoint(ev); const r = g.getBoundingClientRect(); const f = this.sim.s.fl;
    const m = g.getScreenCTM().inverse(); const pt = this.svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY; const q = pt.matrixTransform(m);
    if (this.rudDrag) { f.rudder = Math.max(-1, Math.min(1, (q.x - 65) / 55)); this.sim.keyR = true; }
    else { f.bankCmd = Math.max(-1, Math.min(1, (q.x - 75) / 65)); f.pitchCmd = Math.max(-1, Math.min(1, (q.y - 75) / 65)); this.sim.keyP = this.sim.keyB = true; }
  }
  flash(d) { d.classList.add('hit'); setTimeout(() => d.classList.remove('hit'), 250); }
  act(a, ev) {
    const sim = this.sim, s = sim.s, [k, x, y] = a.split(':');
    if (k === 'tog') { const v = typeof s[x] === 'boolean' ? !s[x] : (x === 'doorPax' ? (s[x] === 'LATCHED' ? 'OPEN' : 'LATCHED') : x === 'doorBag' ? (s[x] === 'CLOSED' ? 'OPEN' : 'CLOSED') : s[x]);
      const nm = { batt: 'BATT MASTR', alt: 'ALTR', pump: 'Fuel pump', land: 'Landing light', anti: 'Anti-collision', nav: 'Nav lights', pitot: 'Pitot heat', panel: 'Panel lights', avionics: 'Avionics master', fan: 'Fan', carb: 'Carburettor heat', parkbrake: 'Parking brake', cabinHeat: 'Cabin heat', emerBus: 'Emergency bus', cb: 'Circuit breakers', altField: 'ALNTR FIELD breaker' }[x] || x;
      sim.set(x, v, `${nm} → ${typeof v === 'boolean' ? (x === 'cb' || x === 'altField' ? (v ? 'IN' : 'OUT') : (x === 'carb' || x === 'cabinHeat') ? (v ? 'ON' : 'OFF') : x === 'parkbrake' ? (v ? 'SET' : 'RELEASED') : (v ? 'ON' : 'OFF')) : v}`); }
    else if (k === 'flaps') { const old = s.flaps; sim.set('flaps', +x, `Flaps → ${x}°`); if (old === 40 && +x === 0) this.flapCycle = true; if (+x === 40) this.flap40 = true; if (this.flap40 && +x === 0) sim.acknowledge('flapcycle'); }
    else if (k === 'fsel') sim.set('fuelSel', x, `Fuel selector → ${x}`);
    else if (k === 'mag') { sim.set('mag', x, `Magneto → ${x}`); if (x === 'START') { this.startHeld = true; this.svg.setPointerCapture && this.svg.setPointerCapture(ev.pointerId); } }
    else if (k === 'trim') { sim.set('trim', Math.max(-1, Math.min(1, +(s.trim + +x).toFixed(2))), `Elevator trim → ${(s.trim + +x).toFixed(1)}`); }
    else if (k === 'rtrim') { sim.set('rtrim', Math.max(-1, Math.min(1, +(s.rtrim + +x).toFixed(2))), `Rudder trim → ${(s.rtrim + +x).toFixed(1)}`); }
    else if (k === 'step') { const nv = Math.max(0, Math.min(1, +(s[x] + +y).toFixed(2))); sim.set(x, nv, `${x} → ${Math.round(nv * 100)}%`); }
    else if (k === 'primer') sim.prime();
    else if (k === 'brake') { s.fl.brake = true; this.brakeHeld = true; sim.record('action', 'Toe brakes applied', { key: 'brake', val: true }); }
    else if (k === 'bug') { this.bug = (this.bug + +x + 360) % 360; }
    else if (k === 'anntest') { s.annTest = true; sim.acknowledge('ann'); sim.record('action', 'Annunciator PRESS-TO-TEST', { key: 'anntest' }); setTimeout(() => { s.annTest = false; }, 1500); }
    else if (k === 'radio') { if (x === 'kma' || true) sim.setRadio(x, !s.radios[x]); }
    else if (k === 'xpdr') { const seq = ['OFF', 'SBY', 'ON', 'ALT']; const n = seq[(seq.indexOf(s.xpdr) + 1) % 4]; s.xpdr = n; sim.setRadio('kt76', n !== 'OFF'); sim.record('action', `Transponder → ${n}`, { key: 'xpdr', val: n }); }
  }
  highlight(ids = []) { this.svg.querySelectorAll('.hl').forEach(e => e.classList.remove('hl')); ids.forEach(id => this.svg.querySelectorAll(`[data-ctl="${id}"]`).forEach(e => e.classList.add('hl'))); }

  // ------------------------------------------------------------------ per-frame update
  update(dt) {
    const sim = this.sim, s = sim.s, f = s.fl, e = s.eng, svg = this.svg;
    // key-held inputs
    if (this.keyDir) { for (const [k, d] of Object.entries(this.keyDir)) f[k] = Math.max(-1, Math.min(1, f[k] + d * dt * 1.2)); }
    if (Math.abs(f.pitchCmd) > 0.85) this.ext[f.pitchCmd > 0 ? 'pu' : 'pd'] = 1; if (Math.abs(f.bankCmd) > 0.85) this.ext[f.bankCmd > 0 ? 'br' : 'bl'] = 1;
    if (this.ext.pu && this.ext.pd && this.ext.br && this.ext.bl) sim.acknowledge('yoke');
    // gauges
    const ias = sim.ias(), pw = s.elec.bus;
    I.registry.asi(ias); I.registry.ai(f.pitch, f.bank, f.gyro); I.registry.alt(sim.altIndicated(), s.baro);
    const rate = ((f.hdg - this.lastHdg + 540) % 360 - 180) / Math.max(dt, 0.001); this.lastHdg = f.hdg; this.rate = (this.rate || 0) * 0.9 + rate * 0.1;
    I.registry.tc(pw ? this.rate : 0, pw ? f.rudder * 0.6 - (f.onGround ? 0 : f.bank / 60) * 0.0 : 0, pw);
    I.registry.dg(f.hdg * Math.min(1, f.gyro * 1.2) + (1 - Math.min(1, f.gyro * 1.2)) * 0, this.bug); I.registry.vsi(f.onGround ? 0 : f.vs); I.registry.comp(f.hdg);
    I.registry.tach(e.rpm); I.registry.oilp(e.oilP); I.registry.oilt(e.oilT); I.registry.fp(e.fuelP); I.registry.vac(e.vac); I.registry.amm(pw ? s.elec.amps : 0);
    I.registry.fql(s.tankL); I.registry.fqr(s.tankR); I.registry.egt(e.egt);
    I.registry.ann(sim.annunciators());
    // switches & levers
    svg.querySelectorAll('[data-bind]').forEach(n => {
      const [t, v] = n.dataset.bind.split(':');
      if (t === 'sw') { const on = !!s[v]; const kn = n.querySelector('.knob'); kn.setAttribute('y', on ? -20 : -2); kn.setAttribute('fill', on ? '#fff' : '#8a8a8a'); n.querySelector('.state').textContent = on ? 'ON' : 'OFF'; n.querySelector('.state').setAttribute('fill', on ? '#6f6' : '#899'); }
      else if (t === 'lever') { n.setAttribute('transform', `translate(0 ${650 + (1 - s[v]) * 170})`); }
      else if (t === 'flap') n.firstElementChild.setAttribute('fill', s.flaps === +v ? '#1c6d3a' : '#2c2c30');
      else if (t === 'fsel') n.firstElementChild.setAttribute('fill', s.fuelSel === v ? '#1c6d3a' : '#2c2c30');
      else if (t === 'mag') n.firstElementChild.setAttribute('fill', s.mag === v ? '#1c6d3a' : '#2c2c30');
      else if (t === 'pb') { n.querySelector('.lbl').textContent = 'PARKING BRAKE: ' + (s.parkbrake ? 'SET' : 'RELEASED'); n.firstElementChild.setAttribute('fill', s.parkbrake ? '#6a2020' : '#2c2c30'); }
      else if (t === 'primer') n.querySelector('.lbl').textContent = 'PRIMER: ' + s.primer;
      else if (t === 'heat') n.querySelector('.lbl').textContent = 'CABIN HEAT: ' + (s.cabinHeat ? 'ON' : 'OFF');
      else if (t === 'dpax') n.querySelector('.lbl').textContent = 'PASSENGER DOOR: ' + s.doorPax;
      else if (t === 'dbag') n.querySelector('.lbl').textContent = 'BAGGAGE DOOR: ' + s.doorBag;
      else if (t === 'emer') n.querySelector('.lbl').textContent = 'EMER BUS (guarded): ' + (s.emerBus ? 'ON' : 'OFF');
      else if (t === 'cb') n.querySelector('.lbl').textContent = 'CIRCUIT BREAKERS: ' + (s.cb ? 'ALL IN' : 'OUT');
      else if (t === 'altfield') n.querySelector('.lbl').textContent = 'ALNTR. FIELD breaker: ' + (s.altField ? 'IN' : 'OUT (popped)');
    });
    const carbEl = svg.querySelector('[data-ctl="carb"] .lever'); if (carbEl) carbEl.setAttribute('transform', `translate(0 ${650 + (s.carb ? 0 : 170)})`);
    // radios
    const on = (k) => s.avionics && pw && s.radios[k]; const txt = (id, t) => { const n = svg.querySelector('#' + id); if (n) n.textContent = t; };
    txt('kx170-t', on('kx170') ? '118.000  116.400' : ''); txt('kx175-t', on('kx175') ? '118.000  116.400' : '');
    txt('kt76-t', on('kt76') ? `${s.xpdr}   1200` : ''); txt('gps-t', on('gps') ? 'GPS 100  NO 3D NAV' : ''); txt('kn62-t', on('kn62') ? 'DME ---  RMT' : ''); txt('kr85-t', on('kr85') ? 'ADF 331.0' : '');
    ['kma', 'kx170', 'kx175', 'gps', 'kn62', 'kr85'].forEach(k => { const n = svg.querySelector('#rk-' + k); if (n) n.setAttribute('stroke', s.radios[k] ? '#6f6' : '#fff'); });
    const rr = svg.querySelector('#kt76-r'); if (rr) rr.setAttribute('fill', on('kt76') && s.xpdr !== 'OFF' && Math.floor(sim.t / 2) % 2 ? '#f33' : '#400');
    // pad
    const pd = svg.querySelector('#pad-dot'); if (pd) { pd.setAttribute('cx', 75 + f.bankCmd * 65); pd.setAttribute('cy', 75 + f.pitchCmd * 65); }
    const rd = svg.querySelector('#rud-dot'); if (rd) rd.setAttribute('cx', 65 + f.rudder * 55);
    txt('trim-v', 'trim ' + s.trim.toFixed(1) + (Math.abs(s.trim) < 0.05 ? ' (neutral)' : s.trim > 0 ? ' nose-up' : ' nose-down')); txt('rtrim-v', 'trim ' + s.rtrim.toFixed(1) + (Math.abs(s.rtrim) < 0.05 ? ' (neutral)' : s.rtrim > 0 ? ' nose-right' : ' nose-left'));
    txt('fr1', `IAS ${Math.round(ias)} kt   ALT ${Math.round(f.alt)} ft`); txt('fr2', `HDG ${Math.round(f.hdg)}°  VS ${Math.round(f.vs)} fpm`); txt('fr3', `RPM ${Math.round(e.rpm)}  FF ${e.fuelFlow.toFixed(1)} gph`);
    txt('fr4', f.onGround ? 'ON GROUND' + (s.ext.chocks || s.ext.tie ? ' · RESTRAINED (chocks/tie-downs)' : '') : 'AIRBORNE'); txt('fr5', (sim.stallHorn() ? 'STALL WARNING HORN ' : '') + (f.stalled ? 'STALLED' : ''));
    // power-dependent display dimming
    svg.classList.toggle('dead', !pw && !e.running);
  }
}
