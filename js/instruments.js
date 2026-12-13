// SVG instrument faces drawn for this trainer. Markings (arc ranges, red lines) come from the manual, p.11.
// The drawings are original artwork modelled on the instrument types listed in the manual's PANEL GUIDE (pp.15-22);
// the manual's own screenshots are copyrighted and are not reproduced.
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const P = (a, r) => { const t = (a - 90) * Math.PI / 180; return [r * Math.cos(t), r * Math.sin(t)]; };
const f = n => (+n).toFixed(1);
const arcPath = (r, a0, a1) => { const [x0, y0] = P(a0, r), [x1, y1] = P(a1, r); return `M${f(x0)} ${f(y0)} A${r} ${r} 0 ${(a1 - a0) > 180 ? 1 : 0} 1 ${f(x1)} ${f(y1)}`; };
const txt = (x, y, s, size = 9, fill = '#e8e8e8', extra = '') => `<text x="${f(x)}" y="${f(y)}" font-size="${size}" fill="${fill}" text-anchor="middle" dominant-baseline="central" font-family="Helvetica,Arial,sans-serif" ${extra}>${s}</text>`;
export const registry = {};

function face(id, R, ctl) { return `<g id="d-${id}" class="dial" data-ctl="${ctl || id}" data-ack="${ctl || id}"><circle r="${R + 7}" fill="#1a1a1c" stroke="#444" stroke-width="2"/><circle r="${R + 2}" fill="#0a0a0b" stroke="#222" stroke-width="2"/>`; }
const needle = (id, len, w = 3, col = '#f4f4f4', tail = 10) => `<g id="${id}"><polygon points="0,${-len} ${w},${tail} ${-w},${tail}" fill="${col}"/></g><circle r="5" fill="#222" stroke="#666"/>`;

// generic round gauge. c: id,R,min,max,a0,a1,arcs[[from,to,colour,width,radiusOffset]],ticks{major,minor,label,fmt},title,unit
export function gauge(c) {
  const R = c.R || 56, map = v => c.a0 + (clamp(v, c.min, c.max) - c.min) / (c.max - c.min) * (c.a1 - c.a0);
  let s = face(c.id, R, c.ctl);
  (c.arcs || []).forEach(([a, b, col, w = 5, off = 6]) => { s += `<path d="${arcPath(R - off, map(a), map(b))}" stroke="${col}" stroke-width="${w}" fill="none"/>`; });
  const t = c.ticks || {};
  if (t.minor) for (let v = c.min; v <= c.max + 1e-6; v += t.minor) { const [x0, y0] = P(map(v), R - 2), [x1, y1] = P(map(v), R - 8); s += `<line x1="${f(x0)}" y1="${f(y0)}" x2="${f(x1)}" y2="${f(y1)}" stroke="#bbb" stroke-width="1"/>`; }
  if (t.major) for (let v = c.min; v <= c.max + 1e-6; v += t.major) { const [x0, y0] = P(map(v), R - 2), [x1, y1] = P(map(v), R - 13); s += `<line x1="${f(x0)}" y1="${f(y0)}" x2="${f(x1)}" y2="${f(y1)}" stroke="#fff" stroke-width="2"/>`; const [lx, ly] = P(map(v), R - 22); s += txt(lx, ly, (t.fmt || (x => x))(v), c.font || 9); }
  (c.labels || []).forEach(([v, l]) => { const [lx, ly] = P(map(v), R - 22); s += txt(lx, ly, l, c.font || 9); });
  if (c.title) s += txt(0, R * 0.5, c.title, R < 50 ? 6.5 : 8, '#cfd4d8', 'font-weight="bold"');
  if (c.unit) s += txt(0, R * 0.68, c.unit, R < 50 ? 5.5 : 7, '#9aa');
  s += needle(c.id + '-n', R - 10, 2.5, c.needleCol || '#fff');
  s += `</g>`;
  registry[c.id] = (v) => { const el = document.getElementById(c.id + '-n'); if (el) el.setAttribute('transform', `rotate(${f(c.map ? c.map(v) : map(v))})`); };
  return s;
}

export function asi() { // 0-200 KIAS linear 25..335 deg (scale shape is a trainer approximation)
  const c = { id: 'asi', R: 62, min: 40, max: 200, a0: 25, a1: 335, ticks: { major: 20, minor: 10 }, title: 'AIRSPEED', unit: 'KNOTS', arcs: [[44, 103, '#fff', 4, 4], [50, 126, '#2fbf4f', 4, 9], [126, 160, '#f2d21b', 4, 9], [160, 162, '#e22', 8, 9]] };
  c.ticks.fmt = v => v % 40 === 0 ? v : ''; return gauge(c);
}
export function altimeter() {
  let s = face('alt', 62);
  for (let i = 0; i < 50; i++) { const a = i * 7.2, [x0, y0] = P(a, 60), [x1, y1] = P(a, i % 5 === 0 ? 48 : 54); s += `<line x1="${f(x0)}" y1="${f(y0)}" x2="${f(x1)}" y2="${f(y1)}" stroke="#fff" stroke-width="${i % 5 === 0 ? 2 : 1}"/>`; }
  for (let i = 0; i < 10; i++) { const [x, y] = P(i * 36, 38); s += txt(x, y, i, 13, '#fff', 'font-weight="bold"'); }
  s += txt(0, -18, 'ALT', 8, '#9aa') + `<rect x="20" y="-8" width="30" height="14" fill="#000" stroke="#777"/>` + `<text id="alt-baro" x="35" y="0" font-size="9" fill="#eee" text-anchor="middle" dominant-baseline="central">29.92</text>`;
  s += `<g id="alt-h3"><polygon points="0,-28 3,0 -3,0" fill="#ddd"/></g><g id="alt-h2"><polygon points="0,-40 2,0 -2,0" fill="#fff"/></g><g id="alt-h1"><polygon points="0,-52 1.6,0 -1.6,0" fill="#fff"/></g><circle r="4" fill="#222"/></g>`;
  registry.alt = (v, baro) => { const set = (i, a) => { const el = document.getElementById(i); if (el) el.setAttribute('transform', `rotate(${f(a)})`); };
    set('alt-h1', (v % 1000) / 1000 * 360); set('alt-h2', (v % 10000) / 10000 * 360 * 1); set('alt-h3', (v / 100000) * 360);
    const b = document.getElementById('alt-baro'); if (b) b.textContent = baro.toFixed(2); };
  return s;
}
export function attitude() {
  let s = face('ai', 62), k = 2.1;
  s += `<defs><clipPath id="ai-clip"><circle r="60"/></clipPath></defs><g clip-path="url(#ai-clip)"><g id="ai-h"><rect x="-120" y="-200" width="240" height="200" fill="#3f86c9"/><rect x="-120" y="0" width="240" height="200" fill="#7a5530"/><line x1="-120" y1="0" x2="120" y2="0" stroke="#fff" stroke-width="2"/>`;
  for (let p = -30; p <= 30; p += 5) if (p) { const w = p % 10 === 0 ? 22 : 10; s += `<line x1="${-w}" y1="${-p * k}" x2="${w}" y2="${-p * k}" stroke="#fff" stroke-width="1.2"/>`; if (p % 10 === 0) s += txt(w + 8, -p * k, Math.abs(p), 7, '#fff'); }
  s += `</g></g><g id="ai-bank"><path d="${arcPath(56, -60, 60)}" stroke="#fff" fill="none" stroke-width="1.5"/>`;
  [-60, -45, -30, -20, -10, 0, 10, 20, 30, 45, 60].forEach(a => { const [x0, y0] = P(a, 56), [x1, y1] = P(a, a % 30 === 0 ? 49 : 52); s += `<line x1="${f(x0)}" y1="${f(y0)}" x2="${f(x1)}" y2="${f(y1)}" stroke="#fff" stroke-width="1.5"/>`; });
  s += `</g><polygon points="0,-55 -4,-47 4,-47" fill="#f90"/>`;
  s += `<g id="ai-sym"><line x1="-34" y1="0" x2="-12" y2="0" stroke="#f90" stroke-width="4"/><line x1="12" y1="0" x2="34" y2="0" stroke="#f90" stroke-width="4"/><rect x="-3" y="-3" width="6" height="6" fill="#f90"/></g>`;
  s += `<g id="ai-off" visibility="hidden"><rect x="-26" y="-10" width="52" height="20" fill="#d22"/>${txt(0, 0, 'GYRO', 11, '#fff')}</g>`;
  s += txt(0, 50, 'ATTITUDE', 6.5, '#aaa') + `</g>`;
  registry.ai = (pitch, bank, gyro) => { const h = document.getElementById('ai-h'); if (h) { const g = gyro < 0.5 ? 0 : 1; h.setAttribute('transform', `rotate(${f(-bank * g)}) translate(0 ${f(pitch * k * g)})`); } const b = document.getElementById('ai-bank'); if (b) b.setAttribute('transform', `rotate(${f(-bank * (gyro < 0.5 ? 0 : 1))})`); const o = document.getElementById('ai-off'); if (o) o.setAttribute('visibility', gyro < 0.5 ? 'visible' : 'hidden'); };
  return s;
}
export function turnCoord() {
  let s = face('tc', 62);
  s += txt(0, -38, '2 MIN', 7, '#aaa') + txt(-42, -6, 'L', 10) + txt(42, -6, 'R', 10);
  [-20, 0, 20].forEach(a => { const [x0, y0] = P(90 + a, 58), [x1, y1] = P(90 + a, 48); s += `<line x1="${f(x0)}" y1="${f(y0)}" x2="${f(x1)}" y2="${f(y1)}" stroke="#fff" stroke-width="2"/>`; const [x2, y2] = P(270 + a, 58), [x3, y3] = P(270 + a, 48); s += `<line x1="${f(x2)}" y1="${f(y2)}" x2="${f(x3)}" y2="${f(y3)}" stroke="#fff" stroke-width="2"/>`; });
  s += `<g id="tc-ac"><line x1="-36" y1="0" x2="36" y2="0" stroke="#fff" stroke-width="3"/><line x1="0" y1="-10" x2="0" y2="0" stroke="#fff" stroke-width="3"/><circle r="4" fill="#fff"/><line x1="-8" y1="-9" x2="8" y2="-9" stroke="#fff" stroke-width="3"/></g>`;
  s += `<path d="M-30 30 Q0 40 30 30 L30 42 Q0 52 -30 42 Z" fill="#050505" stroke="#666"/><circle id="tc-ball" cx="0" cy="38" r="5" fill="#ddd"/><line x1="-6" y1="28" x2="-6" y2="44" stroke="#aaa"/><line x1="6" y1="28" x2="6" y2="44" stroke="#aaa"/>`;
  s += `<g id="tc-off" visibility="hidden"><rect x="-24" y="-24" width="48" height="16" fill="#d22"/>${txt(0, -16, 'OFF', 10, '#fff')}</g></g>`;
  registry.tc = (rate, slip, powered) => { const a = document.getElementById('tc-ac'); if (a) a.setAttribute('transform', `rotate(${f(clamp(rate / 3, -1, 1) * 20)})`); const b = document.getElementById('tc-ball'); if (b) b.setAttribute('cx', f(clamp(slip, -1, 1) * 16)); const o = document.getElementById('tc-off'); if (o) o.setAttribute('visibility', powered ? 'hidden' : 'visible'); };
  return s;
}
export function dirGyro() {
  let s = face('dg', 62);
  s += `<g id="dg-card">`;
  for (let h = 0; h < 360; h += 5) { const [x0, y0] = P(h, 58), [x1, y1] = P(h, h % 10 === 0 ? 50 : 54); s += `<line x1="${f(x0)}" y1="${f(y0)}" x2="${f(x1)}" y2="${f(y1)}" stroke="#fff" stroke-width="${h % 30 === 0 ? 2 : 1}"/>`; if (h % 30 === 0) { const [lx, ly] = P(h, 41); const L = { 0: 'N', 90: 'E', 180: 'S', 270: 'W' }[h] || h / 10; s += `<text x="${f(lx)}" y="${f(ly)}" font-size="10" fill="#fff" text-anchor="middle" dominant-baseline="central" transform="rotate(${h} ${f(lx)} ${f(ly)})">${L}</text>`; } }
  s += `<g id="dg-bug"><polygon points="0,-60 -5,-54 5,-54" fill="#f90" transform="rotate(276)"/></g></g>`;
  s += `<path d="M0 -18 L6 8 L0 4 L-6 8 Z" fill="#f90"/><polygon points="0,-62 -4,-56 4,-56" fill="#fff"/>${txt(0, 28, 'HDG', 7, '#9aa')}</g>`;
  registry.dg = (hdg, bug) => { const c = document.getElementById('dg-card'); if (c) c.setAttribute('transform', `rotate(${f(-hdg)})`); const b = document.querySelector('#dg-bug polygon'); if (b) b.setAttribute('transform', `rotate(${bug})`); };
  return s;
}
export function vsi() {
  const c = { id: 'vsi', R: 62, min: -2000, max: 2000, a0: 110, a1: 430, ticks: { major: 500, minor: 100, fmt: v => v === 0 ? '0' : Math.abs(v) / 100 }, title: 'VERTICAL SPEED', unit: '100 FT/MIN', font: 9 }; return gauge(c);
}
export function tach() { const c = { id: 'tach', R: 62, min: 0, max: 3500, a0: 30, a1: 330, ticks: { major: 500, minor: 100, fmt: v => v / 100 }, title: 'RPM', unit: 'x100', arcs: [[500, 2700, '#2fbf4f', 5, 8], [2700, 2760, '#e22', 8, 8]] }; return gauge(c); }
export function oilP() { return gauge({ id: 'oilp', R: 42, min: 0, max: 120, a0: 40, a1: 320, ticks: { major: 20, minor: 10, fmt: v => v % 40 === 0 ? v : '' }, title: 'OIL PRESS', unit: 'PSI', font: 8, arcs: [[0, 25, '#e22', 4, 4], [25, 60, '#f2d21b', 4, 4], [60, 90, '#2fbf4f', 4, 4], [90, 100, '#f2d21b', 4, 4], [100, 103, '#e22', 7, 4]] }); }
export function oilT() { return gauge({ id: 'oilt', R: 42, min: 50, max: 260, a0: 40, a1: 320, ticks: { major: 50, minor: 25, fmt: v => v }, title: 'OIL TEMP', unit: '°F', font: 8, arcs: [[75, 245, '#2fbf4f', 4, 4], [245, 250, '#e22', 7, 4]] }); }
export function fuelP() { return gauge({ id: 'fp', R: 42, min: 0, max: 10, a0: 40, a1: 320, ticks: { major: 2, minor: 1, fmt: v => v }, title: 'FUEL PRESS', unit: 'PSI', font: 8, arcs: [[0.5, 8, '#2fbf4f', 4, 4], [8, 8.2, '#e22', 7, 4]] }); }
export function vac() { return gauge({ id: 'vac', R: 42, min: 0, max: 10, a0: 40, a1: 320, ticks: { major: 2, minor: 1, fmt: v => v }, title: 'SUCTION', unit: 'IN HG', font: 8, arcs: [[4.8, 5.1, '#2fbf4f', 5, 4], [6.0, 6.15, '#e22', 7, 4]] }); }
export function ammeter() { return gauge({ id: 'amm', R: 42, min: -20, max: 60, a0: 40, a1: 320, ticks: { major: 20, minor: 10, fmt: v => v }, title: 'AMPS', unit: '', font: 8, needleCol: '#fff' }); }
export function fuelQty(id, lab) { return gauge({ id, R: 32, min: 0, max: 25, a0: 60, a1: 300, ticks: { major: 5, minor: 2.5, fmt: v => v % 10 === 0 || v === 25 ? v : '' }, title: lab, unit: 'US GAL', font: 7, arcs: [[0, 1, '#e22', 4, 4]] }); }
export function egt() { return gauge({ id: 'egt', R: 32, min: 0, max: 1800, a0: 60, a1: 300, ticks: { major: 600, minor: 200, fmt: v => v / 100 }, title: 'EGT', unit: 'rel.', font: 7 }); }
export function compass() {
  let s = face('comp', 34); s += `<g id="comp-card">`;
  for (let h = 0; h < 360; h += 30) { const [lx, ly] = P(h, 22); const L = { 0: 'N', 90: 'E', 180: 'S', 270: 'W' }[h] || h / 10; s += `<text x="${f(lx)}" y="${f(ly)}" font-size="8" fill="#fff" text-anchor="middle" dominant-baseline="central" transform="rotate(${h} ${f(lx)} ${f(ly)})">${L}</text>`; }
  s += `</g><line x1="0" y1="-34" x2="0" y2="-26" stroke="#f90" stroke-width="2"/>${txt(0, 12, 'MAG', 6, '#999')}</g>`;
  registry.comp = (h) => { const c = document.getElementById('comp-card'); if (c) c.setAttribute('transform', `rotate(${f(-h)})`); };
  return s;
}
export function navDial(id, label) { // display-only: radio navigation signals are NOT simulated
  let s = face(id, 30, 'navsim'); for (let h = 0; h < 360; h += 30) { const [x0, y0] = P(h, 28), [x1, y1] = P(h, 23); s += `<line x1="${f(x0)}" y1="${f(y0)}" x2="${f(x1)}" y2="${f(y1)}" stroke="#bbb"/>`; }
  s += `<line x1="0" y1="-24" x2="0" y2="24" stroke="#777"/><rect x="-14" y="-4" width="28" height="9" fill="#c22"/>${txt(0, 1, 'NAV', 7, '#fff')}${txt(0, 18, label, 6.5, '#9aa')}</g>`; return s;
}
export function annunciator() {
  const cell = (id, x, label, col) => `<g id="ann-${id}"><rect x="${x}" y="0" width="52" height="22" rx="3" fill="#2a1010" stroke="#666"/><rect id="ann-${id}-l" x="${x + 2}" y="2" width="48" height="18" rx="2" fill="#2a0b0b"/>${txt(x + 26, 11, label, 8, '#755')}</g>`;
  registry.ann = (a) => { for (const [k, on] of Object.entries(a)) { const l = document.getElementById('ann-' + k + '-l'); if (l) { l.setAttribute('fill', on ? '#ff3a1d' : '#2a0b0b'); l.nextElementSibling && l.nextElementSibling.setAttribute('fill', on ? '#fff' : '#755'); } } };
  return `<g id="d-ann" class="dial" data-ctl="ann" data-ack="ann">${cell('alt', 0, 'ALT')}${cell('oil', 58, 'OIL PRESS')}${cell('vac', 116, 'LOW VAC')}${cell('lowv', 174, 'LOW VOLT')}</g>`;
}
