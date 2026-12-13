// Headless regression test of the simulation + checklist verifiers: flies a full sortie using only user-level actions.
import { Sim } from '../js/sim.js';
import { evalItem } from '../js/checks.js';
import * as D from '../js/data.js';
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const m = new Sim(); const s = m.s; const run = (sec, dt = 0.05) => { for (let t = 0; t < sec; t += dt) m.tick(dt); };
// --- preflight cockpit
m.set('parkbrake', true); m.s.insp = {};
ok(evalItem(m, 'pre.pb') && evalItem(m, 'pre.avi') && evalItem(m, 'pre.mix') && evalItem(m, 'pre.mag'), 'cold & dark satisfies pre-flight cockpit items');
m.set('batt', true); run(0.2); m.acknowledge('fql'); m.acknowledge('fqr'); m.acknowledge('ann'); ok(evalItem(m, 'pre.fgau') && evalItem(m, 'pre.ann'), 'gauges/annunciator checks verified after clicking them');
const an = m.annunciators(); ok(an.alt && an.lowv, 'ALT + LOW VOLT lights lit with battery on, engine off (p.58)'); m.set('batt', false);
s.ext.chocks = false; s.ext.tie = false;
// --- start
m.set('fuelSel', 'LEFT'); m.set('batt', true); m.set('alt', true); m.set('pump', true); m.set('mixture', 1); m.set('throttle', 0.12);
ok(run(1) || s.eng.fuelP > 2, 'fuel pump gives positive fuel pressure'); m.set('mag', 'BOTH'); m.set('mag', 'START'); run(4); ok(s.eng.running, 'engine starts (cold, pump on, mixture rich, throttle 1/4)');
m.set('mag', 'BOTH'); run(8); ok(s.eng.oilP > 25, `oil pressure positive within 30 s (${s.eng.oilP.toFixed(0)} PSI)`); ok(s.eng.rpm >= 790 && s.eng.rpm <= 1210, `idle ${Math.round(s.eng.rpm)} RPM in 800-1,200`);
ok(s.elec.altOut && !m.annunciators().alt, 'ALT light out once alternator online'); ok(s.eng.vac >= 4.8 && s.eng.vac <= 5.2, `vacuum ${s.eng.vac.toFixed(2)} inHg`);
// --- ground check
m.set('parkbrake', true); m.set('throttle', 0.82); run(6); ok(Math.abs(s.eng.rpm - 2000) < 150, `2000 RPM check (${Math.round(s.eng.rpm)})`);
const r0 = s.eng.rpm; m.set('mag', 'L'); run(3); const dL = r0 - s.eng.rpm; m.set('mag', 'BOTH'); run(3); m.set('mag', 'R'); run(3); m.set('mag', 'BOTH'); run(3);
ok(dL > 40 && dL < 175, `magneto drop ${Math.round(dL)} RPM (< 175)`); m.set('carb', true); run(3); ok(r0 - s.eng.rpm > 20, 'carb heat drops RPM'); m.set('carb', false); run(3);
m.set('pump', false); run(3); ok(s.eng.fuelP >= 0.5, 'fuel pressure green with pump off');
// mixture cutoff stops engine, restart works
m.set('mixture', 0); run(3); ok(!s.eng.running, 'IDLE CUT-OFF stops the engine'); m.set('mixture', 1); m.set('pump', true); m.set('throttle', 0.12); m.set('mag', 'START'); run(4); m.set('mag', 'BOTH'); run(5); ok(s.eng.running, 'restart');
// --- takeoff
m.set('doorPax', 'LATCHED'); m.set('doorBag', 'CLOSED'); m.set('parkbrake', false); m.set('throttle', 1); s.fl.hdg = 276; run(1);
let t = 0, lifted = false; while (t < 40 && s.fl.onGround) { s.fl.pitchCmd = s.fl.ias > 52 ? 0.45 : 0; m.keyP = true; m.tick(0.05); t += 0.05; } m.keyP = false;
ok(!s.fl.onGround, `lift-off at ${Math.round(s.fl.ias)} KIAS after ${t.toFixed(0)} s`);
// climb at ~79 kt
for (let i = 0; i < 20 * 60; i++) { const e = s.fl.ias - 79; s.fl.pitchCmd = Math.max(-0.5, Math.min(0.8, e * 0.03 + 0.35)); m.keyP = true; m.tick(0.05); } m.keyP = false;
ok(s.fl.alt > 300 && s.fl.vs > 300, `climbing: ${Math.round(s.fl.alt)} ft at ${Math.round(s.fl.ias)} KIAS, vs ${Math.round(s.fl.vs)} fpm`); ok(s.eng.rpm <= 2700, `RPM within limit (${Math.round(s.eng.rpm)})`);
// --- engine failure & restart (fuel starvation on LEFT tank)
const m2 = new Sim(); m2.reset('cruise'); const q = m2.s; for (let i = 0; i < 100; i++) m2.tick(0.05); ok(q.eng.running && Math.abs(q.fl.alt - 3000) < 500, `airborne scenario holds roughly level (${Math.round(q.fl.alt)} ft, ${Math.round(q.fl.ias)} KIAS)`);
m2.injectFault({ badTank: 'LEFT' }); for (let i = 0; i < 200; i++) m2.tick(0.05); ok(!q.eng.running, 'engine fails when selected tank starves');
m2.set('fuelSel', 'RIGHT'); m2.set('pump', true); m2.set('mixture', 1); m2.set('carb', true); for (let i = 0; i < 100; i++) { q.fl.pitchCmd = (q.fl.ias > 73 ? 0.1 : -0.1); m2.keyP = true; m2.tick(0.05); } ok(q.eng.running, 'airstart after switching to fullest tank (p.82)');
// --- electrical: alternator failure drains battery
const m3 = new Sim(); m3.reset('cruise'); m3.injectFault({ alt: true }); for (let i = 0; i < 200; i++) m3.tick(0.05); ok(m3.s.elec.amps === 0 && m3.annunciators().alt, 'alternator fault → ammeter zero + ALT light (p.83)');
// --- data sanity
const ids = D.PHASES.flatMap(p => p.sections.flatMap(s => s.items.map(i => i.id))); ok(new Set(ids).size === ids.length, `${ids.length} checklist item ids unique`);
ok(D.WALK.every(c => c.items.every(id => ids.includes(id))), 'walkaround items all exist in checklists'); ok(D.QUIZ.every(q => q[2].length === 3 && !q[2].includes(q[1])), `${D.QUIZ.length} quiz questions well-formed`);
console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED'); process.exit(fails ? 1 : 0);
