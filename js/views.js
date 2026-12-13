import * as D from './data.js';
import { evalItem } from './checks.js';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const NA = `<span class="na">${D.NOT_IN_MANUAL}</span>`;
const pgTag = p => (p == null || p === '') ? '' : `<span class="tag pg">${/[-,]/.test(String(p)) ? 'pp.' : 'p.'}${esc(p)}</span>`;
const say = (t, label = '🔊') => `<button class="say" data-say="${esc(t)}" title="Read aloud">${label}</button>`;
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ALL_ITEMS = D.PHASES.flatMap(p => p.sections.flatMap(s => s.items.map(it => ({ ...it, phase: p, sec: s }))));
const ITEM = Object.fromEntries(ALL_ITEMS.map(i => [i.id, i]));
function wire(ctx, root) { root.addEventListener('click', e => { const b = e.target.closest('[data-say]'); if (b) ctx.speak(b.dataset.say); }); }
const speakItem = it => `${it.a}. ${it.v}.`;

// -------- how / expected / limits per control id (all taken from the manual; page cited) -------
const CTL = {
  parkbrake: ['Parking brake handle (PARKING BRAKE button below the cockpit centre)', 'Pull the lever back and depress the knob on top of the handle to SET; to release, pull the lever back and let the handle swing forward.', 'Handle pulled ON (p.57).', 13],
  avionics: ['Avionics master switch (switch panel, right side)', 'Move the AVIONICS switch; units are then switched individually (KX 170B, KX 175B, KT 76A, GPS 100, KN 62A, KR 85).', 'Avionics OFF during start; switched on after the alternator is charging (p.63).', 10],
  mixture: ['Mixture lever (red) on the throttle quadrant', 'Drag the red lever (or use +/−): fully aft = IDLE CUT-OFF, fully forward = FULL RICH.', 'IDLE CUT-OFF stops the engine (p.14).', 14],
  mag: ['Magneto / start selector (lower left panel)', 'Select OFF, R, L, BOTH; hold START to crank — it returns to BOTH when released.', 'OFF = fully anti-clockwise; START = fully clockwise (pp.56, 62).', 14],
  batt: ['BATT MASTR switch (switch panel)', 'Click the BATT MASTR rocker.', 'Battery on powers the bus; the stall warning works only with the battery master ON (p.14).', 9],
  alt: ['ALTR switch (switch panel)', 'Click the ALTR rocker.', 'ALT annunciator extinguishes once the alternator is charging (p.63).', 9],
  pump: ['Fuel pump switch (switch panel above the throttle quadrant)', 'Click the FUEL PUMP rocker.', 'Positive fuel pressure on the gauge (p.62).', 9],
  fql: ['Fuel quantity gauges, left and right', 'Click each gauge to check it.', 'Full tanks = 25 gallons per tank (p.57).', 18],
  ann: ['Annunciator panel + PRESS TO TEST button', 'Click the lights/PRESS TO TEST.', 'With battery ON and engine stopped, all annunciator lights and the low-voltage light are illuminated (p.58).', 16],
  yoke: ['Yoke (flight controls pad) and elevator/aileron/rudder', 'Drag the controls pad to all four extremes (or use arrow keys).', 'Full and free movement (p.59).', 59],
  flaps: ['Flap lever (lower cockpit, between the front seats)', 'Select 0°, 10°, 25° or 40° on the FLAP LEVER buttons.', 'Flaps extend and retract fully (p.59); 10/25/40 degrees (p.14).', 14],
  trim: ['Elevator trim wheel and rudder trim knob', 'Use the ELEV TRIM ▲▼ and RUDDER TRIM ◀▶ buttons.', 'Neutral/centre for pre-flight (p.59).', 22],
  doors: ['Passenger and baggage doors', 'Click the PASSENGER DOOR / BAGGAGE DOOR buttons (latches).', 'Passenger door LATCHED — both latches secured; baggage door CLOSED (pp.13, 15).', 13],
  cb: ['Circuit breaker panel (lower right)', 'Click CIRCUIT BREAKERS to push all in.', 'All circuit breakers pushed in (p.61).', 20],
  carb: ['Carburettor heat lever (right of the quadrant)', 'Click the yellow lever: up = ON, down = OFF.', 'ON gives a small RPM drop (p.66).', 14],
  fuelsel: ['Fuel selector (left sidewall)', 'Select OFF, LEFT TANK or RIGHT TANK.', 'The arrow on the handle points to the tank supplying fuel (p.9).', 9],
  throttle: ['Throttle lever (black) on the quadrant', 'Drag the throttle (or +/−) — controls RPM on this fixed-pitch propeller.', 'RPM rises with throttle (p.14).', 14],
  prop: ['Area around the propeller', 'Look around the aircraft before cranking.', 'Propeller CLEAR (p.76).', 76],
  tach: ['Tachometer (lower left panel)', 'Click the tachometer to confirm your check.', 'Green 500-2,700 RPM; red line 2,700 (p.11).', 11],
  oilp: ['Oil pressure indicator (mid-left panel)', 'Click the gauge to confirm your check.', 'Green 60-90 PSI; positive within 30 s after start (pp.11, 76).', 11],
  oilt: ['Oil temperature indicator (mid-left panel)', 'Click the gauge to confirm your check.', 'Green 75-245°F (p.11).', 11],
  fp: ['Fuel pressure indicator (mid-left panel)', 'Click the gauge to confirm your check.', 'Green 0.5-8 PSI (p.11).', 11],
  vac: ['Vacuum gauge (right panel)', 'Click the gauge to confirm your check.', '4.8-5.1 inHg (p.11).', 11],
  amm: ['Ammeter (centre panel)', 'Click the gauge to confirm your check.', 'Shows the electrical load; positive with ALTR ON (p.10).', 10],
  comp: ['Whiskey compass (upper cockpit)', 'Click the compass and compare with the direction indicator.', 'Check compass when lined up (p.78).', 22],
  asi: ['Airspeed indicator', 'Read the airspeed against the markings.', 'See the required speed in the step.', 11],
  brake: ['Toe brakes', 'Press and hold TOE BRAKES (or B key).', 'Aircraft slows; brakes check OK (p.77).', 13],
  rudder: ['Rudder pedals / nosewheel steering', 'Drag the RUDDER bar (or Q / E keys) while taxiing; do alternate turns to check the gyros.', 'Steering works; gyro instruments respond (p.77).', 77],
  primer: ['Primer (lower left panel)', 'Click PRIMER to prime; it returns to LOCKED.', 'Primer LOCKED for take-off (p.78).', 18],
  land: ['Landing / anti-collision light switches', 'Click the rockers on the switch panel.', 'OFF after landing (p.74).', 10],
  nav: ['Navigation lights and other electrical switches', 'Click the rockers on the switch panel.', 'Switch OFF with the master switches (p.79).', 10],
  walk: ['External inspection (3D aircraft)', 'Open External Aircraft Inspection and inspect this item on its component.', 'Required condition shown in the step (p.75-76).', 75],
  ack: ['Look / confirm', 'Confirm you have done the check.', '—', null],
};
const WHY = {
  'st.pump': 'The electric pump supplies fuel pressure; the manual notes it is adequate for take-offs, landings and switching tanks (p.9). Confirm positive fuel pressure (p.62).',
  'st.oilp': 'If positive oil pressure is not indicated within 30 seconds of start, stop the engine and determine the cause (p.76).',
  'st.alt': 'The ALT annunciator light should extinguish once the alternator is online (p.63).',
  'st.start': 'If the engine does not start within 10 seconds, prime and repeat (p.76). Release the selector when it starts; it returns to BOTH (p.62).',
  'bse.avi': 'Avionics stay off to avoid draining the battery; they are switched on after the alternator is charging (pp.60, 63).',
  'gc.mag': 'Tests each magneto alone — maximum drop 175 RPM (p.77).',
  'gc.carb': 'Small RPM drop with heat ON; if RPM then rises significantly above 2,000 when OFF, icing conditions are likely (p.66).',
  'gc.fp': 'With the electric pump OFF, pressure must remain in the green — the engine-driven pump alone must supply the engine (p.66).',
  'gc.vac': 'The regulator is set so normal vacuum is 4.8-5.1 inHg, enough to run all gyros at rated RPM (p.10).',
  'cr.mix': 'Leaning reduces fuel consumption significantly, especially at higher altitude; only at 75% power or less. If in doubt, FULL RICH (p.79).',
  'cr.tank': 'Alternating tanks keeps the aircraft in best lateral trim (p.79).',
  'cr.pump': 'The electric pump must be ON before switching tanks and left on briefly thereafter (p.79).',
  'dp.pwr': 'Applying power every 1,500 ft prevents excess engine cooling and spark plug fouling (p.79).',
  'bt.door': 'Both latches must be secured before flight; an unlatched door lets significant wind noise in at higher airspeeds (pp.13, 15).',
  'ap.flap': 'Do not extend flaps above 103 KIAS (p.7).', 'cl.pump': 'The fuel pump is switched off in the climb (p.78); the tutorial does so at 1,000 ft (p.68).',
  'pre.ann': 'Confirms all annunciator lights and the low voltage light illuminate (p.58).', 'pre.fgau': 'Confirms fuel on board — full tanks are 25 gallons each (p.57).',
  'sd.avi': 'The KN 62A should be turned off prior to engine shutdown (p.32).', 'tx.str': 'Rudder pedals alone are generally sufficient; combined with brakes they permit tight turns (p.77).',
  'pre.oil': 'Oil capacity is 8 US quarts; top up if the quantity is below 8 quarts (pp.7, 60).',
};
const LIM = { tach: 'Green 500-2,700 RPM · red line 2,700 (p.11)', oilp: 'Red 25 · yellow 25-60 idle, 90-100 warm-up · green 60-90 · red 100 PSI (p.11)', oilt: 'Green 75-245°F (24-118°C) · red line 245°F (p.11)', fp: 'Green 0.5-8 PSI · red line 8 (p.11)', vac: 'Green 4.8-5.1 inHg · red line 6.0 (p.11)', asi: 'White 44-103 · green 50-126 · yellow 126-160 · red line 160 KIAS (p.11)', flaps: 'VFE 103 KIAS (p.7)', fql: 'Usable 24 gal per tank; imbalance not to exceed 5 US gal (pp.12, 69)', throttle: 'RPM never above 2,700 (p.11)', mixture: '—', mag: 'Max magneto drop 175 RPM at 2,000 RPM (p.77)' };

// ------------------------------------------------------------------ assumptions
export function assumptionsHTML(ctx) {
  return `<h2>Simulation assumptions & limits of this trainer</h2>
  <p>Source: <i>${esc(D.SOURCE)}</i> — an add-on manual for a flight-simulator product, <b>not</b> Piper's approved POH. All aircraft values quoted in the app carry the manual's page number.</p>
  <h3>Behaviour grounded in the manual</h3><ul><li>Limits, instrument markings, checklists, systems descriptions, and the tutorial-flight values (p.54-74).</li><li>Ammeter shows load (not battery discharge); alternator needs the engine; annunciators; stall horn 5-10 kt above stall and only with BATT MASTR ON; vacuum 4.8-5.1 inHg; magneto drop limit 175 RPM; carburettor heat lowers RPM.</li></ul>
  <h3>Assumptions I had to make (not published in the manual)</h3><ul>
  <li><b>Engine & flight dynamics</b> (RPM vs throttle, oil temperature rise rate, fuel flow, climb/glide performance, stall onset) are a simplified educational model; the manual gives no performance tables (the Operating Data Manual is referenced but not supplied).</li>
  <li>Needle scale extents for instruments with no printed markings (altimeter, VSI, tachometer 0-3,500, ammeter, EGT) are drawn for display only.</li>
  <li>Radio tuning, VOR/ILS/ADF/GPS navigation signals, autopilot and EFB are <b>not simulated</b>: power/avionics-bus behaviour and displays only. Wind, crosswind and weather are not simulated.</li>
  <li>Scenario starting states (fuel selector OFF, oil 7 quarts, chocks & tie-downs fitted) are training set-ups, not manual statements.</li>
  <li>Transponder code shown (1200) and default radio frequencies are placeholders.</li></ul>
  <h3>Not in the manual</h3><ul><li>Go-around procedure, After-landing and Securing checklists (only the tutorial narrative on p.74), CG envelope between 1,950 and 2,325 lb, performance data, environmental limits, detailed defect criteria for the walkaround.</li></ul>
  <p class="warn">Educational simulation only. Not approved flight training. Never use it to operate or prepare for operating a real aircraft without the approved POH and a qualified instructor.</p>`;
}

// ------------------------------------------------------------------ cockpit
export function cockpit(ctx, root) {
  const { sim } = ctx; const hint = new URLSearchParams((location.hash.split('?')[1] || '')).get('hl');
  root.innerHTML = `<h1>${esc(ctx.t('cockpit'))}</h1><div class="row" style="margin-bottom:8px"><button data-r="cold">Cold & dark (ramp)</button><button data-r="warm">Warm engine (hot-start practice)</button><button data-r="cruise">Airborne cruise 3,000 ft</button><span class="mut">Click gauges to “check” them · drag the levers · keys: ↑↓ ←→ Q/E B</span></div><div id="cp"></div>
  <p class="warn" style="margin-top:8px">Radio tuning, navigation signals and autopilot are not simulated — see ⓘ for all assumptions.</p>`;
  ctx.mountCockpit(root.querySelector('#cp'));
  root.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { sim.reset(b.dataset.r); ctx.cockpit.highlight([]); });
  ctx.simActive = true; return () => { };
}

// ------------------------------------------------------------------ Guided training
function genQ(items, pool) {
  const it = items[Math.floor(Math.random() * items.length)];
  const wrong = shuffle([...new Set(pool.map(i => i.v).filter(v => v !== it.v && v.length < 60))]).slice(0, 3);
  return { q: `At this stage, what is the required setting for “${it.a}”?`, a: it.v, wrong, cat: 'Procedures', pg: it.phase?.pg };
}
export function guided(ctx, root) {
  const { sim, store } = ctx; const phases = D.PHASES.filter(p => p.sections.length);
  let pi = +store.get('guidedPhase', 0) || 0, si = 0, mode = 'step', acked = false, timer;
  const flat = p => p.sections.flatMap(s => s.items.map(it => ({ ...it, sec: s, phase: p })));
  root.innerHTML = `<h1>${esc(ctx.t('guided'))}</h1><div class="split"><div><div id="cp"></div><div id="card" class="card stepcard" style="margin-top:10px"></div></div><div class="card"><h3>Lessons</h3><div id="plist"></div></div></div>`;
  ctx.mountCockpit(root.querySelector('#cp')); wire(ctx, root);
  const g = store.get('guided', {});
  const phase = () => phases[pi], steps = () => flat(phase());
  function plist() { root.querySelector('#plist').innerHTML = phases.map((p, i) => `<button class="opt ${i === pi ? 'pri' : ''}" data-p="${i}">${g[p.id] ? '✓ ' : ''}${esc(p.title)}<br><span class="ar mut">${esc(p.ar)}</span></button>`).join('') + `<button class="opt" data-reset="1">Reset cockpit to cold & dark</button><p class="mut">Go-around: ${NA}</p>`; root.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { pi = +b.dataset.p; si = 0; mode = 'step'; store.set('guidedPhase', pi); begin(); }); root.querySelector('[data-reset]').onclick = () => { sim.reset('cold'); begin(); }; }
  function begin() { plist(); ctx.cockpit.highlight([]); render(true); }
  function stepText(it) { const c = CTL[it.ctl] || CTL.ack; return `${it.a}. Required: ${it.v}. ${c[1]} ${WHY[it.id] ? 'Why: ' + WHY[it.id] : ''}`; }
  function render(speak) {
    const card = root.querySelector('#card'); const p = phase(), st = steps();
    if (mode === 'quiz') return renderQuiz(card);
    if (mode === 'done') { card.innerHTML = `<h2>Lesson complete: ${esc(p.title)}</h2><p>Well done. Continue with the next lesson when ready.</p><button class="pri" id="nextL">Next lesson →</button>`; card.querySelector('#nextL').onclick = () => { pi = Math.min(pi + 1, phases.length - 1); si = 0; mode = 'step'; store.set('guidedPhase', pi); begin(); }; return; }
    const it = st[si], c = CTL[it.ctl] || CTL.ack; acked = false;
    card.innerHTML = `<div class="row"><span class="tag">Lesson ${pi + 1}/${phases.length}: ${esc(p.title)}</span><span class="tag">Step ${si + 1}/${st.length}${it.sec.name ? ' · ' + esc(it.sec.name) : ''}</span>${pgTag(it.pg || p.pg)}</div>
    ${si === 0 && p.caution ? `<div class="warn" style="margin:8px 0"><b>CAUTION:</b> ${esc(p.caution)}</div>` : ''}${p.note && si === 0 ? `<div class="warn" style="margin:8px 0">${esc(p.note)}</div>` : ''}
    <h2>${esc(it.a)}: <span style="color:var(--acc)">${esc(it.v)}</span></h2><div class="ar">${esc(it.aa)} — ${esc(it.av)}</div>
    <dl class="kv"><dt>What to do</dt><dd>${esc(it.a)} → <b>${esc(it.v)}</b></dd><dt>Control</dt><dd>${esc(c[0])}</dd><dt>How</dt><dd>${esc(c[1])}</dd><dt>Why</dt><dd>${WHY[it.id] ? esc(WHY[it.id]) : '<span class="mut">The manual states the required setting but does not give a reason for this step.</span>'}</dd><dt>Expected indication</dt><dd>${esc(it.note || c[2])}</dd><dt>Limits</dt><dd>${esc(LIM[it.ctl] || '—')}</dd><dt>Original wording</dt><dd><code>${esc(it.a)} — ${esc(it.v)}</code></dd><dt>Reference</dt><dd>${pgTag(it.pg || p.pg)}</dd></dl>
    <div class="row" style="margin-top:10px"><button id="gSay">🔊 Explain</button><button id="gShow">◎ Show control</button>${it.ctl === 'walk' ? '<button id="gWalk">Open 3D inspection</button>' : ''}<span id="gStat" class="mut"></span><div class="spacer" style="flex:1"></div><button id="gAck" hidden>I have done this</button><button id="gNext" class="pri" disabled>Next ▶</button><button id="gSkip" title="Skipping is not recommended">Skip (missed)</button></div>`;
    card.querySelector('#gSay').onclick = () => ctx.speak(stepText(it)); card.querySelector('#gShow').onclick = () => ctx.cockpit.highlight([it.ctl]);
    const w = card.querySelector('#gWalk'); if (w) w.onclick = () => ctx.go('inspect', (p.sections.find(s => s.items.includes(it)) || {}).walk?.[0] || 'cabin');
    card.querySelector('#gAck').onclick = () => { acked = true; refresh(); };
    card.querySelector('#gNext').onclick = () => { si++; if (si >= st.length) { g[p.id] = true; store.set('guided', g); mode = 'quiz'; qobj = genQ(st, ALL_ITEMS); plist(); } render(true); };
    card.querySelector('#gSkip').onclick = () => { sim.record('skip', 'Skipped ' + it.id); si++; if (si >= st.length) { mode = 'quiz'; qobj = genQ(st, ALL_ITEMS); } render(true); };
    ctx.cockpit.highlight([it.ctl]); if (speak) ctx.speak((si === 0 ? `Lesson: ${p.title}. ` : '') + stepText(it)); refresh();
  }
  let qobj;
  function renderQuiz(card) {
    const opts = shuffle([qobj.a, ...qobj.wrong]); card.innerHTML = `<h2>Instructor question</h2><p>${esc(qobj.q)}</p><div id="qo">${opts.map(o => `<button class="opt" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div><div id="qf"></div>`; ctx.speak(qobj.q);
    card.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { const ok = b.dataset.o === qobj.a; record(ctx, qobj.cat, ok); card.querySelector('#qf').innerHTML = `<p class="${ok ? 'good' : 'wrong'}" style="font-weight:700">${ok ? 'Correct.' : 'Not quite. The manual says: ' + esc(qobj.a)}</p><button class="pri" id="qn">Continue</button>`; ctx.speak(ok ? 'Correct.' : 'Not quite. The manual says ' + qobj.a); card.querySelectorAll('[data-o]').forEach(x => x.disabled = true); card.querySelector('#qn').onclick = () => { mode = 'done'; render(); }; });
  }
  function refresh() {
    const card = root.querySelector('#card'), st = steps(); const it = st[si]; if (!it || mode !== 'step') return; const r = evalItem(sim, it.id);
    const ok = r === true || (r === null && acked) || (r === false && acked && false); const stat = card.querySelector('#gStat'); if (!stat) return;
    stat.textContent = r === true ? '✓ Verified in cockpit' : r === false ? '✗ Not yet — set it as shown' : 'Confirm when done'; stat.style.color = r === true ? 'var(--ok)' : r === false ? '#ef9' : 'var(--mut)';
    card.querySelector('#gAck').hidden = r !== null; card.querySelector('#gNext').disabled = !ok;
  }
  timer = setInterval(refresh, 400); ctx.simActive = true; sim.reset('cold'); begin();
  return () => clearInterval(timer);
}
function record(ctx, cat, ok) { const q = ctx.store.get('quiz', {}); q[cat] = q[cat] || { ok: 0, n: 0 }; q[cat].n++; if (ok) q[cat].ok++; ctx.store.set('quiz', q); }

// ------------------------------------------------------------------ Practice
const SCEN = [
  { id: 'full', name: 'Full flight from cold & dark', kind: 'cold', desc: 'Pre-flight → engine start → taxi → take-off → cruise → landing → shutdown. Mark each checklist item as you complete it.' },
  { id: 'warm', name: 'Hot-engine start & departure', kind: 'warm', desc: 'Warm engine: use the HOT ENGINE starting procedure (throttle ½ inch).' },
  { id: 'em-eng', name: 'EMERGENCY — Engine failure in flight', kind: 'cruise', delay: 8, setup: s => { s.fl.alt = 3000; }, fault: { badTank: 'LEFT' }, announce: 'Engine failure! The engine is quitting. Carry out the engine failure in flight procedure.', ref: 'em.fl', steps: [['Fuel selector → fullest tank (RIGHT)', s => s.fuelSel === 'RIGHT', 30], ['Fuel pump ON', s => s.pump, 30], ['Mixture RICH', s => s.mixture > 0.9, 30], ['Carburettor heat ON', s => s.carb, 40], ['Glide at about 73 KIAS (68-78)', (s) => !s.eng.running ? (s.fl.ias >= 68 && s.fl.ias <= 78) : true, 40], ['Engine restarted', s => s.eng.running, 90, 1], ['Carburettor heat OFF after restart', s => s.eng.running && !s.carb, 120, 5], ['Fuel pump OFF after restart', s => s.eng.running && !s.pump, 120, 5]] },
  { id: 'em-alt', name: 'EMERGENCY — Alternator failure (ALT light)', kind: 'cruise', delay: 8, setup: s => { s.pump = false; }, fault: { alt: true }, announce: 'ALT annunciator light illuminated. Carry out the electrical failure procedure.', ref: 'em.alt', steps: [['Check ammeter (click it)', (s, r) => s.ack.amm > r.tInj, 30], ['ALTR switch OFF', s => !s.alt, 40], ['Reduce electrical loads (landing light, pitot heat, panel off)', s => !s.land && !s.pitot && !s.panel, 60], ['ALNTR. FIELD circuit breaker — check and reset (IN)', s => s.altField, 90], ['ALTR switch ON', (s, r) => s.alt && r.flags.altOn, 100, 3], ['If power is not restored: ALTR OFF and land as soon as practical', s => !s.alt, 150, 4]], note: 'In this scenario the alternator has failed (ammeter zero); resetting the breaker does not restore it — correct response is to shed load, retry once, then land.' },
  { id: 'em-oil', name: 'EMERGENCY — Low oil pressure', kind: 'cruise', delay: 8, fault: { oil: true }, announce: 'Oil annunciator light on. Carry out the low oil pressure procedure.', ref: 'em.oil', steps: [['Check oil pressure indicator (in low sector) — click it', (s, r) => s.ack.oilp > r.tInj, 30], ['Check oil temperature — click it', (s, r) => s.ack.oilt > r.tInj, 40], ['Throttle reduced as far as possible (below 50%)', s => s.throttle < 0.5, 40], ['Prepare for forced landing and land as soon as possible', null, 120]] },
  { id: 'em-fp', name: 'EMERGENCY — Low fuel pressure', kind: 'cruise', delay: 8, fault: { fuelP: true }, announce: 'Fuel pressure is dropping. Carry out the low fuel pressure procedure.', ref: 'em.fp', steps: [['Fuel pump ON', s => s.pump, 30], ['Fuel quantity checked — click both fuel gauges', (s, r) => s.ack.fql > r.tInj && s.ack.fqr > r.tInj, 45], ['Fuel selector → switch tanks', (s, r) => s.fuelSel !== r.start.fuelSel && s.fuelSel !== 'OFF', 60]] },
  { id: 'em-asi', name: 'EMERGENCY — Airspeed indication failure', kind: 'cruise', delay: 8, fault: { pitotBlock: true }, announce: 'Your airspeed indicator is reading erroneously. Carry out the airspeed indicating system failure procedure.', ref: 'em.asi', steps: [['Pitot heat ON', s => s.pitot, 30], ['If indications persist: precautionary approach with margin above stall warning speed', null, 90]] },
  { id: 'em-efire', name: 'EMERGENCY — Electrical fire', kind: 'cruise', delay: 8, setup: s => { s.cabinHeat = true; }, fault: { fire: true }, announce: 'Smell of burning insulation, smoke in the cockpit. Electrical fire! Carry out the electrical fire procedure.', ref: 'em.efire', steps: [['BATT MASTR switch OFF', s => !s.batt, 20], ['ALTR switch OFF', s => !s.alt, 20], ['Cabin heat OFF', s => !s.cabinHeat, 30], ['Land as soon as possible', null, 90]] },
  { id: 'em-fire', name: 'EMERGENCY — Engine fire in flight', kind: 'cruise', delay: 8, setup: s => { s.cabinHeat = true; }, fault: { fire: true }, announce: 'Engine fire! Fire in the engine compartment. Carry out the engine fire in flight procedure.', ref: 'em.fire', steps: [['Fuel selector OFF', s => s.fuelSel === 'OFF', 15], ['Throttle CLOSED', s => s.throttle < 0.05, 20], ['Mixture IDLE CUT-OFF', s => s.mixture < 0.05, 20], ['Fuel pump OFF', s => !s.pump, 25], ['Cabin heat OFF', s => !s.cabinHeat, 30], ['Glide at about 73 KIAS (68-78)', s => s.fl.ias >= 68 && s.fl.ias <= 78, 60], ['Proceed with power-off landing procedure', null, 120]] },
];
export function practice(ctx, root) {
  const { sim, store } = ctx; let run = null, timer; const phases = D.PHASES.filter(p => p.sections.length);
  root.innerHTML = `<h1>${esc(ctx.t('practice'))}</h1><div class="split"><div><div id="cp"></div></div><div><div class="card" id="side"></div></div></div><div id="report"></div>`;
  ctx.mountCockpit(root.querySelector('#cp')); wire(ctx, root); ctx.simActive = true;
  const side = root.querySelector('#side');
  function menu() {
    run = null; ctx.simActive = false; clearInterval(timer);
    side.innerHTML = `<h3>Choose an exercise</h3>` + SCEN.map(s => `<button class="opt" data-s="${s.id}"><b>${esc(s.name)}</b><br><span class="mut">${esc(s.desc || 'Handle the failure without prompts; the instructor scores your response against the manual procedure.')}</span></button>`).join('');
    side.querySelectorAll('[data-s]').forEach(b => b.onclick = () => start(SCEN.find(s => s.id === b.dataset.s)));
  }
  function start(sc) {
    sim.reset(sc.kind); if (sc.setup) sc.setup(sim.s); sim.s.fl.fieldElev = 0;
    run = { sc, marks: {}, order: [], tInj: null, done: {}, flags: {}, start: JSON.parse(JSON.stringify({ fuelSel: sim.s.fuelSel })), phase: phases[0].id };
    ctx.simActive = true; root.querySelector('#report').innerHTML = ''; ctx.cockpit.highlight([]); draw(); clearInterval(timer); timer = setInterval(tickRun, 300);
    ctx.speak(sc.steps ? `Exercise: ${sc.name}. Fly the aircraft. Wait for the failure.` : `Exercise: ${sc.name}. You are in command. I will not prompt you. Complete the checklists and fly the aircraft.`);
  }
  function tickRun() {
    if (!run) return; const sc = run.sc;
    if (sc.fault && run.tInj == null && sim.t > sc.delay) { run.tInj = sim.t; sim.injectFault(sc.fault); ctx.speak(sc.announce); draw(); }
    if (sc.steps && run.tInj != null) { sc.steps.forEach((st, i) => { if (!run.done[i] && st[1] && (!st[3] || run.done[st[3]] !== undefined) && st[1](sim.s, run)) run.done[i] = +(sim.t - run.tInj).toFixed(1); if (st[2] !== undefined && st[1] === null) { } }); if (sc.id === 'em-alt' && sim.s.alt && sim.s.altField) run.flags.altOn = true; drawSteps(); }
    const el = root.querySelector('#clock'); if (el) el.textContent = `T+${Math.floor(sim.t / 60)}:${String(Math.floor(sim.t % 60)).padStart(2, '0')}`;
    const lg = root.querySelector('#log'); if (lg) lg.innerHTML = sim.log.slice(-8).reverse().map(l => `<div class="${l.type === 'limit' ? 'wrong' : ''}">${l.t.toFixed(0)}s · ${esc(l.text)}</div>`).join('');
  }
  function drawSteps() {
    const el = root.querySelector('#esteps'); if (!el) return; const sc = run.sc;
    const decl = sc.steps.map((st, i) => [st, i]).filter(([st]) => st[1] === null); el.innerHTML = run.tInj == null || !decl.length ? '' : '<h3>Declarations</h3>' + decl.map(([st, i]) => run.done[i] !== undefined ? `<div class="item good">✓ ${esc(st[0])}</div>` : `<button class="opt" data-conf="${i}">Declare: ${esc(st[0])}</button>`).join('');
    el.querySelectorAll('[data-conf]').forEach(b => b.onclick = () => { run.done[+b.dataset.conf] = +(sim.t - run.tInj).toFixed(1); sim.record('action', 'Confirmed: ' + sc.steps[+b.dataset.conf][0]); drawSteps(); });
  }
  function draw() {
    const sc = run.sc, em = !!sc.steps;
    side.innerHTML = `<div class="row"><b>${esc(sc.name)}</b><span class="spacer" style="flex:1"></span><span id="clock" class="tag">T+0:00</span></div>
    ${em ? `<div class="warn" style="margin:8px 0">${run.tInj == null ? 'Fly the aircraft normally. A failure will occur shortly.' : '<b>FAILURE:</b> ' + esc(sc.announce)}</div><p class="mut">Your actions are scored silently against the manual procedure — no prompts. The checklist is revealed in the report.</p><div id="esteps"></div>${run.tInj != null ? '<div class="row"><button data-sayref="1">🔊 Read emergency checklist</button></div>' : ''}${sc.note ? `<p class="mut">${esc(sc.note)}</p>` : ''}` :
      `<label class="mut">Checklist <select id="selPh">${phases.map(p => `<option value="${p.id}">${esc(p.title)}</option>`).join('')}</select></label><div id="clist" style="max-height:44vh;overflow:auto"></div>`}
    <h3>Log</h3><div id="log" class="mut" style="font-size:12px;max-height:130px;overflow:auto"></div>
    <div class="row" style="margin-top:8px"><button class="pri" id="fin">Finish & report</button><button id="quit">Abort</button></div>`;
    if (em) { drawSteps(); const rb = side.querySelector('[data-sayref]'); if (rb) rb.onclick = () => { const e = D.EMERGENCY.find(x => x.id === sc.ref); ctx.speak(`${e.title}. ${e.pre || ''} ${e.items.map(i => i[0] + ', ' + i[1] + '.').join(' ')} ${e.post || ''}`); }; }
    else { const sel = side.querySelector('#selPh'); sel.value = run.phase; sel.onchange = () => { run.phase = sel.value; list(); }; list(); }
    side.querySelector('#fin').onclick = finish; side.querySelector('#quit').onclick = () => { menu(); };
  }
  function list() {
    const p = phases.find(x => x.id === run.phase), box = side.querySelector('#clist');
    box.innerHTML = (p.caution ? `<div class="warn">${esc(p.caution)}</div>` : '') + p.sections.map(s => `${s.name ? `<h3>${esc(s.name)}</h3>` : ''}${s.items.map(it => { const m = run.marks[it.id]; return `<div class="item ${m ? (m.ok === false ? 'wrong' : 'good') : ''}"><input type="checkbox" data-m="${it.id}" ${m ? 'checked' : ''}><span class="a">${esc(it.a)} — <span class="v">${esc(it.v)}</span>${m && m.ok === false ? ' <b>✗ not as required</b>' : ''}</span></div>`; }).join('')}`).join('');
    box.querySelectorAll('[data-m]').forEach(c => c.onchange = () => { if (c.checked) { const ev = evalItem(sim, c.dataset.m); run.marks[c.dataset.m] = { t: +sim.t.toFixed(1), ok: ev }; if (!run.order.includes(run.phase)) run.order.push(run.phase); sim.record('check', `Marked ${c.dataset.m} (${ev === false ? 'WRONG STATE' : 'ok'})`); if (ev === false) ctx.speak(`${ITEM[c.dataset.m].a} is not ${ITEM[c.dataset.m].v}. Check it again.`); } else delete run.marks[c.dataset.m]; list(); });
  }
  function finish() {
    clearInterval(timer); const sc = run.sc; let score = 100, rows = [], speakTxt = '';
    if (sc.steps) {
      let got = 0; sc.steps.forEach((st, i) => { const d = run.done[i]; const ok = d !== undefined; const late = ok && st[2] !== undefined && d > st[2]; if (ok) got += late ? 0.6 : 1; rows.push([st[0], ok ? (late ? `done late (+${d}s, target ≤ ${st[2]}s)` : `done (+${d}s)`) : 'MISSED', ok && !late]); });
      score = Math.round(100 * got / sc.steps.length); if (run.tInj == null) { score = 0; rows.unshift(['Failure was never triggered — run longer', 'n/a', false]); }
    } else {
      const started = run.order; const idx = started.map(id => phases.findIndex(p => p.id === id)); let oos = 0; for (let i = 1; i < idx.length; i++) if (idx[i] < Math.max(...idx.slice(0, i))) oos++;
      let missed = 0, wrong = 0, total = 0; const missedL = [], wrongL = [];
      phases.filter(p => started.includes(p.id)).forEach(p => p.sections.forEach(s => s.items.forEach(it => { total++; const m = run.marks[it.id]; if (!m) { missed++; missedL.push(it.a + ' — ' + it.v + ' (' + p.title + ')'); } else if (m.ok === false) { wrong++; wrongL.push(it.a + ' — ' + it.v); } })));
      const lim = Object.entries(sim.limitHits).filter(([id]) => id !== 'vno'); const cau = Object.entries(sim.limitHits).filter(([id]) => id === 'vno');
      const ack = sim.s.ack, started_ = sim.log.find(l => l.key === 'engine.start'); const monitor = started_ ? !!(ack.oilp && ack.oilp >= started_.t) : null;
      score -= Math.min(40, missed * 3) + Math.min(30, wrong * 4) + Math.min(20, oos * 10) + Math.min(30, lim.length * 8) + (monitor === false ? 5 : 0); score = Math.max(0, score);
      rows.push(['Phases attempted (in order)', started.map(id => phases.find(p => p.id === id).title).join(' → ') || 'none', oos === 0 && started.length > 0], ['Sequence errors (phase out of order)', String(oos), oos === 0], ['Checklist items marked complete', `${total - missed} of ${total} in attempted phases`, missed === 0], ['Items missed', missedL.length ? missedL.join('; ') : 'none', missed === 0], ['Items marked but not in required state', wrongL.length ? wrongL.join('; ') : 'none', wrong === 0], ['Limits exceeded', lim.length ? lim.map(([, v]) => v.text).join('; ') : 'none', lim.length === 0], ['Cautions', cau.length ? cau.map(([, v]) => v.text).join('; ') : 'none', true], ['Oil pressure monitored after start', monitor === null ? 'engine not started' : monitor ? 'yes' : 'NO — click the oil pressure gauge after starting (p.76)', monitor !== false]);
      if (sim.log.some(l => l.key === 'touchdown')) rows.push(['Landing', sim.log.filter(l => l.key === 'touchdown').map(l => `${Math.round(l.ias)} KIAS${l.hard ? ' (hard/fast)' : ''}`).join(', '), !sim.log.some(l => l.hard)]);
    }
    const lim2 = Object.values(sim.limitHits).map(v => v.text); const grade = score >= 90 ? 'Excellent' : score >= 75 ? 'Satisfactory' : score >= 50 ? 'Needs improvement' : 'Unsatisfactory';
    const sess = store.get('sessions', []); sess.push({ when: Date.now(), name: sc.name, score, emergency: !!sc.steps }); store.set('sessions', sess.slice(-40));
    root.querySelector('#report').innerHTML = `<div class="card" style="margin-top:12px"><h2>Performance report — ${esc(sc.name)}</h2><div class="sc" style="color:${score >= 75 ? 'var(--ok)' : score >= 50 ? 'var(--acc)' : 'var(--bad)'}">${score}% <span style="font-size:18px">${grade}</span></div><table><tr><th>Criterion</th><th>Result</th></tr>${rows.map(r => `<tr><td>${esc(r[0])}</td><td class="${r[2] ? 'good' : 'wrong'}">${r[2] ? '✓ ' : '✗ '}${esc(r[1])}</td></tr>`).join('')}</table>${lim2.length && sc.steps ? `<p class="wrong">Limits exceeded: ${esc(lim2.join('; '))}</p>` : ''}<p class="mut">Scored against the manual's checklists/procedures. Flight dynamics are an educational approximation (see ⓘ).</p><button class="pri" id="again">New exercise</button></div>`;
    ctx.speak(`Exercise complete. Your score is ${score} percent. ${grade}. ${rows.filter(r => !r[2]).slice(0, 3).map(r => r[0] + ': ' + r[1]).join('. ')}`);
    root.querySelector('#again').onclick = () => { root.querySelector('#report').innerHTML = ''; menu(); }; ctx.simActive = false; run = null;
  }
  menu(); return () => clearInterval(timer);
}

// ------------------------------------------------------------------ External inspection
export async function inspect(ctx, root, arg) {
  const { sim, store } = ctx; const { Aircraft3D, HOTSPOTS } = await import('./aircraft3d.js');
  const comps = D.WALK.slice().sort((a, b) => a.order - b.order); let sel = arg && comps.find(c => c.id === arg) ? arg : null; let quiz = false; const ans = {}; let guideIdx = -1;
  const qkey = (c, i) => c + ':' + i; const pool = [...new Set(ALL_ITEMS.filter(i => i.phase.id === 'pre').map(i => i.v))];
  root.innerHTML = `<h1>${esc(ctx.t('inspect'))}</h1><div class="row" style="margin-bottom:8px"><button id="iStudy" class="pri">Study mode</button><button id="iQuiz">Inspection practice (answer & mark)</button><button id="iGuide">🔊 Guided walkaround</button><button id="iAssess">Generate assessment</button><button id="iReset">Reset view</button></div><div class="split"><div><div class="threeD" id="gl"></div><p class="mut">Drag to rotate · scroll/pinch to zoom · click an orange marker or part. Green = inspected. Original low-poly model (dimensions from p.6).</p></div><div class="card" id="panel" style="max-height:72vh;overflow:auto"></div></div><div id="assess"></div>`;
  wire(ctx, root); const gl = root.querySelector('#gl'); await new Promise(r => requestAnimationFrame(r)); const ac = new Aircraft3D(gl, id => { sel = id; draw(); capture(); }); ac.start();
  const sync = () => ac.setState({ chocks: sim.s.ext.chocks, tie: sim.s.ext.tie, tow: sim.s.ext.tow });
  const itemsOf = c => c.items.map(id => ({ ...ITEM[id], cid: c.id }));
  const done = c => c.items.length > 0 && c.items.every((id, i) => ans[qkey(c.id, i)]);
  const refreshDone = () => { comps.forEach(c => { if (done(c)) ac.markDone(c.id); }); comps.forEach(c => c.items.forEach((id, i) => { const both = comps.filter(x => x.items.includes(id)); if (both.every(x => ans[qkey(x.id, x.items.indexOf(id))] && ans[qkey(x.id, x.items.indexOf(id))].ok)) sim.s.insp[id] = true; })); };
  function capture() { setTimeout(() => { try { const t = root.querySelector('#thumb'); if (t) t.src = ac.renderer.domElement.toDataURL('image/png'); } catch { } }, 1300); }
  function extActions(it) {
    const e = sim.s.ext; if (it.id === 'pre.choc') return e.chocks ? `<button data-x="chocks">Remove chocks</button>` : '<span class="good">Chocks removed</span>';
    if (it.id === 'pre.tie') return e.tie ? `<button data-x="tie">Remove tie-downs</button>` : '<span class="good">Tie-downs removed</span>';
    if (it.id === 'pre.tow') return e.tow ? `<button data-x="tow">Disconnect towbar</button>` : '<span class="good">Towbar not connected</span>';
    if (it.id === 'pre.oil') return `Dipstick: <b>${e.oilQts} US quarts</b> (capacity 8) ${e.oilQts < 8 ? '<button data-x="oil">Refill oil to 8 quarts (p.60)</button>' : '<span class="good">full</span>'}`; return '';
  }
  function draw() {
    sync(); refreshDone(); const p = root.querySelector('#panel'); const c = comps.find(x => x.id === sel);
    const prog = comps.reduce((a, x) => a + x.items.length, 0), got = Object.values(ans).filter(a => a.ok).length;
    if (!c) { p.innerHTML = `<h3>Walkaround sequence (manual order)</h3>${comps.map(x => `<button class="opt" data-c="${x.id}">${done(x) ? '✓ ' : ''}${x.order}. ${esc(x.en)} <span class="ar mut">${esc(x.ar)}</span> ${pgTag(x.pg)}</button>`).join('')}<p class="mut">${got} correct answers recorded. Select a component to begin.</p>`; }
    else {
      const its = itemsOf(c); p.innerHTML = `<div class="row"><h2 style="margin:0">${esc(c.en)}</h2>${pgTag(c.pg)}${say(`${c.en}. ${its.map(i => i.a + ': ' + i.v).join('. ')}. ${c.facts.join(' ')}`)}</div><div class="ar" style="font-size:18px">${esc(c.ar)}</div><img id="thumb" class="thumb" alt="${esc(c.en)} illustration (captured from the 3D model)" style="margin:8px 0;display:none" onload="this.style.display='block'">
      ${c.facts.map(f => `<p class="mut">• ${esc(f)}</p>`).join('')}
      <h3>Manual inspection points ${c.id === 'cabin' ? '(done inside the cockpit)' : ''}</h3>
      ${its.length ? its.map((it, i) => { const k = qkey(c.id, i), a = ans[k]; let opts = ''; if (quiz && !a) { const o = shuffle([it.v, ...shuffle(pool.filter(v => v !== it.v)).slice(0, 3)]); opts = `<div>${o.map(v => `<button class="opt" data-ans="${i}" data-v="${esc(v)}">${esc(v)}</button>`).join('')}</div>`; } return `<div class="card" style="margin:6px 0"><b>${esc(it.a)}</b> <span class="ar mut">${esc(it.aa)}</span>${quiz && !a ? '<div class="mut">What is the required condition?</div>' + opts : `<dl class="kv"><dt>Satisfactory</dt><dd><b style="color:var(--acc)">${esc(it.v)}</b> <span class="ar">${esc(it.av)}</span></dd><dt>Inspect</dt><dd>${esc(it.a)} (${pgTag(it.pg || c.pg)})</dd><dt>Defects to look for</dt><dd>${NA}</dd><dt>Safety</dt><dd>${it.id === 'pre.prop' ? 'Propeller CLEAR before engaging the starter (p.76).' : NA}</dd></dl>`}${a ? `<div class="${a.ok ? 'good' : 'wrong'}">${a.ok ? '✓ Correct' : '✗ You answered “' + esc(a.v) + '” — required: ' + esc(it.v)}</div>` : ''}<div>${(a || !quiz) ? extActions(it) : ''}${!quiz ? `<button data-mark="${i}">${a ? '✓ Marked' : 'Mark inspected'}</button>` : ''}</div></div>`; }).join('') : `<p>${NA}<br><span class="mut">${esc(D.NO_DETAIL)}</span></p>`}
      ${c.id === 'cabin' ? `<button class="pri" data-go="practice">Open Practice Mode to perform the cockpit checks</button>` : ''}
      <button data-c="">← All components</button>`;
    }
    p.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { sel = b.dataset.c || null; if (sel) ac.select(sel); draw(); if (sel) capture(); });
    p.querySelectorAll('[data-ans]').forEach(b => b.onclick = () => { const i = +b.dataset.ans, it = ITEM[c.items[i]]; const ok = b.dataset.v === it.v; ans[qkey(c.id, i)] = { ok, v: b.dataset.v }; record(ctx, 'Inspection', ok); ctx.speak(ok ? 'Correct.' : `Incorrect. The manual requires: ${it.v}.`); draw(); });
    p.querySelectorAll('[data-mark]').forEach(b => b.onclick = () => { const i = +b.dataset.mark; ans[qkey(c.id, i)] = { ok: true, v: 'marked' }; draw(); });
    p.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { const k = b.dataset.x; if (k === 'oil') { sim.s.ext.oilQts = 8; sim.record('action', 'Oil refilled to 8 quarts'); } else { sim.s.ext[k] = false; sim.record('action', `${k} removed`); } draw(); });
    const g = p.querySelector('[data-go]'); if (g) g.onclick = () => ctx.go('practice');
  }
  root.querySelector('#iStudy').onclick = () => { quiz = false; draw(); }; root.querySelector('#iQuiz').onclick = () => { quiz = true; draw(); };
  root.querySelector('#iReset').onclick = () => { sel = null; ac.select(null, false); ac.reset(); draw(); };
  root.querySelector('#iGuide').onclick = () => { guideIdx = (guideIdx + 1) % comps.length; const c = comps[guideIdx]; sel = c.id; ac.select(c.id); draw(); capture(); ctx.speak(`Component ${c.order} of ${comps.length}: ${c.en}. ${itemsOf(c).map(i => i.a + ': ' + i.v).join('. ')}. ${c.facts.join(' ')} Press Guided walkaround again for the next component.`); };
  root.querySelector('#iAssess').onclick = () => {
    const all = []; comps.forEach(c => c.items.forEach((id, i) => all.push({ c, it: ITEM[id], a: ans[qkey(c.id, i)] }))); const ok = all.filter(x => x.a && x.a.ok).length, wrong = all.filter(x => x.a && !x.a.ok), miss = all.filter(x => !x.a), tot = all.length; const sc = Math.round(100 * ok / tot);
    const list = store.get('inspections', []); list.push({ when: Date.now(), score: sc }); store.set('inspections', list.slice(-30));
    root.querySelector('#assess').innerHTML = `<div class="card" style="margin-top:12px"><h2>Inspection assessment</h2><div class="sc">${sc}%</div><p>${ok} of ${tot} manual inspection points completed correctly.</p>${wrong.length ? `<h3>Incorrect</h3>${wrong.map(x => `<div class="wrong">${esc(x.c.en)} — ${esc(x.it.a)}: required ${esc(x.it.v)} (you: ${esc(x.a.v)})</div>`).join('')}` : ''}${miss.length ? `<h3>Missed inspection points</h3>${miss.map(x => `<div class="wrong">${esc(x.c.en)} — ${esc(x.it.a)} — ${esc(x.it.v)}</div>`).join('')}` : '<p class="good">No inspection points missed.</p>'}</div>`;
    ctx.speak(`Inspection assessment. You scored ${sc} percent. ${miss.length} points were missed and ${wrong.length} were incorrect.`);
  };
  draw(); if (sel) { ac.select(sel); capture(); }
  return () => { ac.stop(); ac.renderer.dispose(); };
}

// ------------------------------------------------------------------ Checklists
export function checklists(ctx, root) {
  const { store } = ctx; let ck = store.get('ck', {});
  const render = () => {
    root.innerHTML = `<h1>${esc(ctx.t('checklists'))}</h1><p class="mut">Wording is copied from the manual (${esc(D.SOURCE)}). Tick items as you learn/perform them — progress is saved.</p>` + D.PHASES.map(p => { const items = p.sections.flatMap(s => s.items), n = items.filter(i => ck[i.id]).length; return `<details class="card" style="margin:8px 0" ${n && n < items.length ? 'open' : ''}><summary><b>${esc(p.title)}</b> <span class="ar">${esc(p.ar)}</span> ${pgTag(p.pg)} <span class="tag">${n}/${items.length}</span></summary>
      ${p.caution ? `<div class="warn" style="margin:6px 0">CAUTION: ${esc(p.caution)}</div>` : ''}${p.note ? `<p class="warn">${esc(p.note)}</p>` : ''}${!items.length ? `<p>${NA}</p>` : `<div class="row" style="margin:6px 0">${say(`${p.title}. ` + items.map(speakItem).join(' '), '🔊 Read checklist')}<button data-all="${p.id}">Tick all</button><button data-none="${p.id}">Clear</button></div><div class="pbar"><i style="width:${100 * n / items.length}%"></i></div>`}
      ${p.sections.map(s => `${s.name ? `<h3>${esc(s.name)} <span class="ar mut">${esc(s.ar || '')}</span></h3>` : ''}<table><tr><th></th><th>Item — required (original)</th><th>Arabic</th><th>Control</th><th>Expected / explanation</th><th>Ref</th></tr>${s.items.map(it => `<tr class="${ck[it.id] ? 'done' : ''}"><td><input type="checkbox" data-id="${it.id}" ${ck[it.id] ? 'checked' : ''}></td><td>${esc(it.a)} — <b style="color:var(--acc)">${esc(it.v)}</b></td><td class="ar">${esc(it.aa)} — ${esc(it.av)}</td><td>${esc((CTL[it.ctl] || CTL.ack)[0])}</td><td>${esc(it.note || (CTL[it.ctl] || CTL.ack)[2] || '—')}${WHY[it.id] ? '<br><span class="mut">' + esc(WHY[it.id]) + '</span>' : ''}</td><td>${pgTag(it.pg || p.pg)}</td></tr>`).join('')}</table>`).join('')}</details>`; }).join('') +
      `<h2>Emergency & abnormal procedures</h2>` + D.EMERGENCY.map(e => `<details class="card" style="margin:8px 0"><summary><b>${esc(e.title)}</b> <span class="ar">${esc(e.ar)}</span> ${pgTag(e.pg)}</summary>${e.pre ? `<p>${esc(e.pre)}</p>` : ''}<table>${e.items.map(i => `<tr><td>${esc(i[0])}</td><td><b style="color:var(--acc)">${esc(i[1])}</b></td></tr>`).join('')}</table>${e.post ? `<p>${esc(e.post)}</p>` : ''}${say(`${e.title}. ${e.pre || ''} ${e.items.map(i => i[0] + ', ' + i[1] + '.').join(' ')} ${e.post || ''}`, '🔊 Read')}</details>`).join('');
    root.querySelectorAll('[data-id]').forEach(c => c.onchange = () => { ck[c.dataset.id] = c.checked; store.set('ck', ck); const open = [...root.querySelectorAll('details')].map(d => d.open); render(); root.querySelectorAll('details').forEach((d, i) => d.open = open[i]); });
    const setAll = (id, v) => { D.PHASES.find(p => p.id === id).sections.forEach(s => s.items.forEach(i => ck[i.id] = v)); store.set('ck', ck); const open = [...root.querySelectorAll('details')].map(d => d.open); render(); root.querySelectorAll('details').forEach((d, i) => d.open = open[i] || false); };
    root.querySelectorAll('[data-all]').forEach(b => b.onclick = e => { e.preventDefault(); setAll(b.dataset.all, true); }); root.querySelectorAll('[data-none]').forEach(b => b.onclick = e => { e.preventDefault(); setAll(b.dataset.none, false); });
  };
  wire(ctx, root); render();
}

// ------------------------------------------------------------------ Instruments / systems / limits
export function instruments(ctx, root) {
  let sel = D.INSTRUMENTS[0].id;
  const draw = () => {
    const i = D.INSTRUMENTS.find(x => x.id === sel); const f = v => v ? esc(v) : NA;
    root.innerHTML = `<h1>${esc(ctx.t('instruments'))}</h1><div class="split"><div class="card"><div class="grid g2" style="grid-template-columns:repeat(auto-fill,minmax(210px,1fr))">${D.INSTRUMENTS.map(x => `<button class="opt ${x.id === sel ? 'pri' : ''}" data-i="${x.id}">${esc(x.en)}<br><span class="ar mut">${esc(x.ar)}</span></button>`).join('')}</div></div>
    <div class="card"><div class="row"><h2 style="margin:0">${esc(i.en)}</h2>${pgTag(i.pg)}${say(`${i.en}. Function: ${i.fn} Measures: ${i.measures}. Units: ${i.unit}. Normal range: ${i.rng || 'not specified in the manual'}. ${i.mean || ''} ${i.warn || ''}`)}</div><div class="ar" style="font-size:20px">${esc(i.ar)}</div>
    <dl class="kv"><dt>Function</dt><dd>${f(i.fn)}</dd><dt>Measures</dt><dd>${f(i.measures)}</dd><dt>Units</dt><dd>${f(i.unit)}</dd><dt>Scale / markings</dt><dd>${f(i.scale)}</dd><dt>Normal range</dt><dd>${f(i.rng)}</dd><dt>Meaning of indications</dt><dd>${f(i.mean)}</dd><dt>Warnings / cautions</dt><dd>${f(i.warn)}</dd></dl><button id="show">◎ Show on cockpit</button></div></div>`;
    wire(ctx, root); root.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { sel = b.dataset.i; draw(); }); root.querySelector('#show').onclick = () => { ctx.go('cockpit'); setTimeout(() => ctx.cockpit.highlight([({ fql: 'fql', fqr: 'fqr', ai: 'ai', alt: 'alt', vsi: 'vsi', dg: 'dg', tc: 'tc', comp: 'comp', amm: 'amm' })[sel] || sel]), 300); };
  };
  draw();
}
export function systems(ctx, root) {
  root.innerHTML = `<h1>${esc(ctx.t('systems'))}</h1><div class="grid g2">${D.SYSTEMS.map(s => `<div class="card"><div class="row"><h2 style="margin:0">${esc(s.en)}</h2>${pgTag(s.pg)}${say(`${s.en}. ${s.text.join(' ')}`)}</div><div class="ar">${esc(s.ar)}</div>${s.text.map(t => `<p>${esc(t)}</p>`).join('')}</div>`).join('')}</div>`; wire(ctx, root);
}
export function limits(ctx, root) {
  root.innerHTML = `<h1>${esc(ctx.t('limits'))}</h1><p class="mut">Values and units are as printed in the manual.</p>${D.LIMITS.map(l => `<div class="card" style="margin:10px 0"><div class="row"><h2 style="margin:0">${esc(l.title)}</h2><span class="ar">${esc(l.ar)}</span>${pgTag(l.pg)}${say(`${l.title}. ` + l.rows.map(r => r.join(', ')).join('. '))}</div><table><tr>${l.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr>${l.rows.map(r => `<tr>${r.map(c => `<td>${/not in manual|not documented/i.test(c) ? NA : esc(c)}</td>`).join('')}</tr>`).join('')}</table>${l.note ? `<p class="mut">${esc(l.note)}</p>` : ''}</div>`).join('')}
  <div class="card"><h2>Aircraft specifications</h2><table><tr><th>Item</th><th>Value</th><th>Arabic</th><th>Ref</th></tr>${D.SPECS.map(s => `<tr><td>${esc(s[0])}</td><td>${esc(s[1])}</td><td class="ar">${esc(s[2])}</td><td>${pgTag(s[3])}</td></tr>`).join('')}</table></div>`; wire(ctx, root);
}

// ------------------------------------------------------------------ Oral exam
function questionPool() {
  const base = D.QUIZ.map(([q, a, wrong, cat, pg]) => ({ q, a, wrong, cat, pg }));
  const gen = ALL_ITEMS.filter(i => i.v.length < 40 && i.ctl !== 'walk' && i.v !== 'CHECK').map(i => ({ q: `Checklist “${i.phase.title}”: what is the required setting for “${i.a}”?`, a: i.v, wrong: shuffle([...new Set(ALL_ITEMS.map(x => x.v).filter(v => v !== i.v && v.length < 40))]).slice(0, 3), cat: 'Procedures', pg: i.pg || i.phase.pg }));
  return [...base, ...shuffle(gen).slice(0, 20)];
}
export function oral(ctx, root) {
  const { store } = ctx; let qs = [], i = 0, score = 0, cats = {};
  const weak = () => { const q = store.get('quiz', {}); return Object.entries(q).filter(([, v]) => v.n >= 2).sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n).map(([k]) => k); };
  const menu = () => { const cs = [...new Set(D.QUIZ.map(q => q[3]))]; root.innerHTML = `<h1>${esc(ctx.t('oral'))}</h1><div class="card"><p>The instructor asks each question aloud (English). Tap your answer. Every question is taken from the manual and shows the page.</p><div class="row"><button class="pri" data-n="10">10-question oral exam</button><button data-n="20">20 questions</button>${weak().length ? `<button data-cat="${esc(weak()[0])}">Focus on weakest area: ${esc(weak()[0])}</button>` : ''}</div><h3>By topic</h3><div class="row">${cs.map(c => `<button data-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div></div>`;
    root.querySelectorAll('[data-n]').forEach(b => b.onclick = () => begin(shuffle(questionPool()).slice(0, +b.dataset.n))); root.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => begin(shuffle(questionPool().filter(q => q.cat === b.dataset.cat)).slice(0, 10))); };
  function begin(list) { qs = list; i = 0; score = 0; cats = {}; ctx.speak(`Welcome to the oral examination. There are ${qs.length} questions.`); setTimeout(ask, 100); }
  function ask() {
    if (i >= qs.length) return end(); const q = qs[i], opts = shuffle([q.a, ...q.wrong]);
    root.innerHTML = `<h1>${esc(ctx.t('oral'))}</h1><div class="card"><div class="row"><span class="tag">Question ${i + 1}/${qs.length}</span><span class="tag">${esc(q.cat)}</span>${pgTag(q.pg)}</div><h2>${esc(q.q)}</h2>${say(q.q, '🔊 Ask again')}<div>${opts.map(o => `<button class="opt" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div><div id="fb"></div></div>`; wire(ctx, root); ctx.speak(`Question ${i + 1}. ${q.q}`);
    root.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { const ok = b.dataset.o === q.a; if (ok) score++; record(ctx, q.cat, ok); cats[q.cat] = cats[q.cat] || [0, 0]; cats[q.cat][1]++; if (ok) cats[q.cat][0]++; root.querySelectorAll('[data-o]').forEach(x => { x.disabled = true; if (x.dataset.o === q.a) x.classList.add('ok'); else if (x === b) x.classList.add('bad'); }); root.querySelector('#fb').innerHTML = `<p class="${ok ? 'good' : 'wrong'}"><b>${ok ? 'Correct.' : 'Incorrect.'}</b> ${ok ? '' : 'Correct answer: ' + esc(q.a) + '.'} ${pgTag(q.pg)}</p><button class="pri" id="nx">${i + 1 >= qs.length ? 'Finish' : 'Next question'}</button>`; ctx.speak(ok ? 'Correct.' : `Incorrect. The correct answer is ${q.a}.`); root.querySelector('#nx').onclick = () => { i++; ask(); }; });
  }
  function end() { const sc = Math.round(100 * score / qs.length); const ex = store.get('exams', []); ex.push({ when: Date.now(), score: sc, n: qs.length }); store.set('exams', ex.slice(-30)); const w = Object.entries(cats).filter(([, v]) => v[0] < v[1]);
    root.innerHTML = `<h1>${esc(ctx.t('oral'))}</h1><div class="card"><h2>Examination complete</h2><div class="sc">${sc}%</div><p>${score} of ${qs.length} correct.</p>${w.length ? `<h3>Review these areas</h3>${w.map(([k, v]) => `<div class="wrong">${esc(k)}: ${v[0]}/${v[1]}</div>`).join('')}` : '<p class="good">No weak areas in this exam.</p>'}<button class="pri" id="m">Back to exam menu</button></div>`; ctx.speak(`Examination complete. You answered ${score} of ${qs.length} correctly, which is ${sc} percent. ${w.length ? 'Review: ' + w.map(x => x[0]).join(', ') : 'Well done.'}`); root.querySelector('#m').onclick = menu; }
  menu();
}

// ------------------------------------------------------------------ Progress
export function progress(ctx, root) {
  const { store } = ctx; const g = store.get('guided', {}), ck = store.get('ck', {}), q = store.get('quiz', {}), s = store.get('sessions', []), ex = store.get('exams', []), ins = store.get('inspections', []);
  const gp = D.PHASES.filter(p => p.sections.length), allItems = ALL_ITEMS.length, ckn = ALL_ITEMS.filter(i => ck[i.id]).length;
  const bar = (n, t) => `<div class="pbar"><i style="width:${t ? 100 * n / t : 0}%"></i></div>`;
  const rows = Object.entries(q).sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n);
  root.innerHTML = `<h1>${esc(ctx.t('progress'))}</h1><div class="grid g2"><div class="card"><h3>Guided lessons</h3>${Object.keys(g).length} of ${gp.length} completed${bar(Object.keys(g).length, gp.length)}</div><div class="card"><h3>Checklist items learned</h3>${ckn} of ${allItems}${bar(ckn, allItems)}</div></div>
  <div class="card" style="margin-top:12px"><h3>Knowledge by topic (weakest first)</h3>${rows.length ? `<table><tr><th>Topic</th><th>Correct</th><th>%</th></tr>${rows.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${v.ok}/${v.n}</td><td class="${v.ok / v.n < 0.7 ? 'wrong' : 'good'}">${Math.round(100 * v.ok / v.n)}%</td></tr>`).join('')}</table><p class="mut">Weak topics (below 70%): ${rows.filter(([, v]) => v.ok / v.n < 0.7).map(r => r[0]).join(', ') || 'none'}</p>` : '<p class="mut">No answers recorded yet — try Guided Training or the Oral Examination.</p>'}</div>
  <div class="grid g2" style="margin-top:12px"><div class="card"><h3>Practice sessions</h3>${s.length ? s.slice(-10).reverse().map(x => `<div>${new Date(x.when).toLocaleString()} — ${esc(x.name)}: <b>${x.score}%</b></div>`).join('') : '<span class="mut">none yet</span>'}</div><div class="card"><h3>Oral exams & inspections</h3>${ex.slice(-5).reverse().map(x => `<div>Oral exam ${new Date(x.when).toLocaleDateString()}: <b>${x.score}%</b> (${x.n} Q)</div>`).join('') || '<span class="mut">no exams yet</span>'}${ins.slice(-5).reverse().map(x => `<div>Inspection ${new Date(x.when).toLocaleDateString()}: <b>${x.score}%</b></div>`).join('')}</div></div>
  <div class="row" style="margin-top:12px"><button data-go="oral">Practise weak areas</button><button data-go="guided">Repeat a lesson</button><button id="rst" class="bad">Reset all progress</button></div>`;
  root.querySelectorAll('[data-go]').forEach(b => b.onclick = () => ctx.go(b.dataset.go)); root.querySelector('#rst').onclick = () => { if (confirm('Delete all saved progress?')) { ctx.store.data = {}; ctx.store.save(); progress(ctx, root); } };
}

// ------------------------------------------------------------------ Search
export function search(ctx, root, arg) {
  const q = (arg || '').toLowerCase(); const hits = [];
  const add = (view, title, text, pg) => { if ((title + ' ' + text).toLowerCase().includes(q)) hits.push({ view, title, text, pg }); };
  D.PHASES.forEach(p => p.sections.forEach(s => s.items.forEach(i => add('checklists', `${p.title}: ${i.a}`, `${i.v} ${i.aa} ${i.av} ${i.note || ''}`, i.pg || p.pg))));
  D.EMERGENCY.forEach(e => add('checklists', e.title, `${e.pre || ''} ${e.items.map(i => i.join(' ')).join(' ')} ${e.post || ''}`, e.pg));
  D.LIMITS.forEach(l => add('limits', l.title, l.rows.map(r => r.join(' ')).join(' '), l.pg)); D.INSTRUMENTS.forEach(i => add('instruments', i.en, `${i.ar} ${i.fn} ${i.mean || ''} ${i.scale}`, i.pg));
  D.SYSTEMS.forEach(s => add('systems', s.en, s.text.join(' '), s.pg)); D.SPECS.forEach(s => add('limits', s[0], s[1], s[3]));
  root.innerHTML = `<h1>Search: “${esc(arg)}”</h1><p class="mut">${hits.length} result(s) in the manual database.</p>${hits.slice(0, 80).map(h => `<div class="card" style="margin:6px 0"><div class="row"><b>${esc(h.title)}</b>${pgTag(h.pg)}<button data-go="${h.view}">Open ${h.view}</button></div><div class="mut">${esc(h.text.slice(0, 260))}</div></div>`).join('') || '<p class="na">Nothing found — the manual may not cover it.</p>'}`;
  root.querySelectorAll('[data-go]').forEach(b => b.onclick = () => ctx.go(b.dataset.go));
}
