import { Sim } from './sim.js';
import { Cockpit } from './cockpit.js';
import { Voice } from './voice.js';
import * as D from './data.js';
import * as V from './views.js';

const KEY = 'warrior.progress.v1';
export const store = {
  data: (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })(),
  save() { try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch { } },
  get(k, d) { return this.data[k] === undefined ? d : this.data[k]; },
  set(k, v) { this.data[k] = v; this.save(); },
};

const UI = {
  en: { dash: 'Dashboard', cockpit: 'Cockpit Simulator', guided: 'Guided Training', practice: 'Practice Mode', inspect: 'External Aircraft Inspection', checklists: 'Checklists', instruments: 'Aircraft Instruments', systems: 'Aircraft Systems', limits: 'Limitations', oral: 'Oral Examination', progress: 'Training Progress', search: 'Search reference…', tag: 'Flight Training Simulator' },
  ar: { dash: 'الرئيسية', cockpit: 'محاكي قمرة القيادة', guided: 'التدريب الموجّه', practice: 'وضع التمرين', inspect: 'الفحص الخارجي للطائرة', checklists: 'قوائم الفحص', instruments: 'أجهزة الطائرة', systems: 'أنظمة الطائرة', limits: 'الحدود التشغيلية', oral: 'الامتحان الشفهي', progress: 'تقدّم التدريب', search: 'ابحث في المرجع…', tag: 'محاكي تدريب الطيران' },
};
const TILES = [['cockpit', '🛩', 'Interactive virtual cockpit — operate the real controls', 'قمرة تفاعلية — شغّل أدوات التحكم'], ['guided', '🎓', 'Your instructor teaches every procedure step by step', 'المدرّب يعلّمك كل إجراء خطوة بخطوة'], ['practice', '🧑‍✈️', 'Fly it yourself, incl. emergencies — get a report', 'نفّذ بنفسك مع حالات الطوارئ — واحصل على تقرير'], ['inspect', '🔍', '3D walkaround with the manual\'s pre-flight points', 'جولة ثلاثية الأبعاد بنقاط الفحص من الدليل'], ['checklists', '✅', 'All manual checklists, tracked', 'كل قوائم الفحص مع تتبع الإنجاز'], ['instruments', '⏱', 'Every instrument: ranges, units, warnings', 'كل جهاز: المدى والوحدات والتحذيرات'], ['systems', '⚙️', 'Engine, fuel, electrical, vacuum, gear…', 'المحرك والوقود والكهرباء…'], ['limits', '📏', 'All published limits in tables', 'كل الحدود المنشورة في جداول'], ['oral', '🎤', 'Spoken oral exam with scoring', 'امتحان شفهي صوتي مع التقييم'], ['progress', '📈', 'Weak areas and results', 'نقاط الضعف والنتائج']];

export const ctx = {
  sim: new Sim(), voice: new Voice(), store, D, lang: store.get('lang', 'en'), view: null, simActive: false, cleanup: null,
  t(k) { return (UI[this.lang] || UI.en)[k] || UI.en[k] || k; },
  esc: s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])),
  go(v, arg) { this.pendingArg = arg || ''; const h = '#' + v; if (location.hash === h) route(); else location.hash = h; },
  modal(html) { document.getElementById('modalBody').innerHTML = html; document.getElementById('modal').hidden = false; },
  speak(t) { this.voice.speak(t); },
};
ctx.cockpitHost = document.createElement('div'); ctx.cockpitHost.className = 'cockpit-wrap';
ctx.cockpit = new Cockpit(ctx.cockpitHost, ctx.sim);
ctx.mountCockpit = (el) => { el.appendChild(ctx.cockpitHost); };

const $ = s => document.querySelector(s); const main = $('#view');
function applyLang() { document.documentElement.lang = ctx.lang; document.documentElement.dir = ctx.lang === 'ar' ? 'rtl' : 'ltr'; $('#tagline').textContent = ctx.t('tag'); $('#search').placeholder = ctx.t('search'); }
function dashboard() {
  main.innerHTML = `<h1>${ctx.t('dash')}</h1><div class="grid g3">${TILES.map(([id, ic, en, ar]) => `<button class="tile" data-go="${id}"><span class="ic">${ic}</span><b>${ctx.esc(ctx.t(id))}</b><span>${ctx.esc(ctx.lang === 'ar' ? ar : en)}</span></button>`).join('')}</div>
  <div class="card" style="margin-top:14px"><b>Source of truth</b> — every aircraft-specific value comes from <i>${ctx.esc(D.SOURCE)}</i>, with its printed page number. Where the manual is silent the simulator says <span class="na">“${D.NOT_IN_MANUAL}”</span> instead of guessing. The manual is an MSFS add-on guide, not Piper's POH: it has no CG envelope chart, performance tables or detailed walkaround criteria.<br><span class="mut">This is an educational simulation. It is not approved flight training and must not be used to operate a real aircraft.</span></div>`;
  main.querySelectorAll('[data-go]').forEach(b => b.onclick = () => ctx.go(b.dataset.go));
}
const ROUTES = { cockpit: V.cockpit, guided: V.guided, practice: V.practice, inspect: V.inspect, checklists: V.checklists, instruments: V.instruments, systems: V.systems, limits: V.limits, oral: V.oral, progress: V.progress, search: V.search };
let routeToken = 0;
function route() {
  if (ctx.cleanup) { try { ctx.cleanup(); } catch (e) { console.error(e); } ctx.cleanup = null; }
  ctx.simActive = false; ctx.voice.stop();
  const parts = location.hash.replace(/^#\/?/, '').split('/'); const v = parts[0], arg = parts[1] || ctx.pendingArg || ''; ctx.pendingArg = ''; ctx.view = v || 'dash'; applyLang(); window.scrollTo(0, 0); main.scrollTop = 0;
  if (!v || !ROUTES[v]) return dashboard();
  main.innerHTML = ''; const root = document.createElement('div'); main.appendChild(root);
  const back = document.createElement('button'); back.className = 'nav-back'; back.textContent = '← ' + ctx.t('dash'); back.onclick = () => ctx.go(''); root.appendChild(back);
  const body = document.createElement('div'); root.appendChild(body);
  const token = ++routeToken; const r = ROUTES[v](ctx, body, decodeURIComponent(arg));
  if (r && typeof r.then === 'function') r.then(fn => { if (token === routeToken) ctx.cleanup = fn || null; else if (fn) fn(); }); else ctx.cleanup = r || null;
}
window.addEventListener('hashchange', route);
$('#brand').onclick = () => ctx.go('');
$('#langBtn').onclick = () => { ctx.lang = ctx.lang === 'en' ? 'ar' : 'en'; store.set('lang', ctx.lang); route(); };
$('#assumpBtn').onclick = () => ctx.modal(V.assumptionsHTML(ctx));
$('#modalX').onclick = () => { $('#modal').hidden = true; };
$('#search').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.value.trim()) ctx.go('search', encodeURIComponent(e.target.value.trim())); });
// voice bar
const v = ctx.voice;
$('#vPlay').onclick = () => v.repeat(); $('#vPause').onclick = () => v.pause(); $('#vResume').onclick = () => v.resume(); $('#vStop').onclick = () => v.stop(); $('#vRepeat').onclick = () => v.repeat();
$('#vRate').oninput = e => v.setRate(+e.target.value); $('#vVol').oninput = e => v.setVol(+e.target.value);
v.on((st, voice) => { $('#vstat').textContent = !v.supported ? 'Voice unavailable in this browser' : st === 'playing' ? '🔊 Speaking…' : st === 'paused' ? '⏸ Paused' : voice ? `Voice: ${voice.name} (${voice.lang})` : 'No English voice found — install an English (UK) voice'; });
v.emit();
// main loop
let last = performance.now();
function frame(now) { const dt = Math.min(0.1, (now - last) / 1000); last = now; if (ctx.simActive) { ctx.sim.tick(dt); ctx.cockpit.update(dt); } requestAnimationFrame(frame); }
requestAnimationFrame(frame);
window.__ctx = ctx; // handy for testing
route();
