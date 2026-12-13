// English-only voice instructor using the browser's Web Speech API (speechSynthesis).
// Picks the best available female British English voice; falls back to any English voice. Arabic is never spoken.
const PRON = [
  [/\bKIAS\b/g, 'knots indicated airspeed'], [/\bRPM\b/g, 'R P M'], [/\bPSI\b/g, 'P S I'], [/inHg/g, 'inches of mercury'], [/\bV(NE|NO|FE|SO|S1|A)\b/g, (m, a) => 'V ' + a.split('').join(' ')],
  [/\bALTR\b/g, 'alternator'], [/\bBATT MASTR\b/g, 'battery master'], [/\bBATT\b/g, 'battery'], [/\bALNTR\./g, 'alternator'], [/\bIDLE CUT-OFF\b/g, 'idle cut-off'], [/\bEGT\b/g, 'E G T'], [/\bOAT\b/g, 'O A T'], [/\bGPS\b/g, 'G P S'], [/\bDME\b/g, 'D M E'], [/\bADF\b/g, 'A D F'], [/\bVOR\b/g, 'V O R'], [/\bILS\b/g, 'I L S'], [/\bPOH\b/g, 'P O H'], [/\bVFR\b/g, 'V F R'], [/\bIFR\b/g, 'I F R'], [/\bCG\b/g, 'C G'], [/\bAI\b/g, 'attitude indicator'],
  [/°F/g, ' degrees Fahrenheit'], [/°C/g, ' degrees Celsius'], [/°/g, ' degrees'], [/(\d),(\d{3})/g, '$1$2'], [/\bft\b/g, 'feet'], [/\blb\b/g, 'pounds'], [/\bgal\b/g, 'gallons'], [/\bO-320\b/g, 'O three twenty'], [/\bKT 76A\b/g, 'K T seventy-six A'], [/\bKX 17(0|5)B\b/g, (m, d) => 'K X one seventy' + (d === '0' ? '' : '-five') + ' B'], [/\bKN 62A\b/g, 'K N sixty-two A'], [/\bKR 85\b/g, 'K R eighty-five'], [/\bKMA 20\b/g, 'K M A twenty'], [/\bPA-28-161\b/g, 'P A twenty-eight, one sixty-one'], [/—|–/g, ', '], [/¼/g, 'one quarter'], [/½/g, 'one half'], [/&/g, 'and'], [/\//g, ' '], [/\bp\.(\d+)/g, 'page $1'], [/\bpp\.(\d+)/g, 'pages $1'],
];
export const speakable = t => PRON.reduce((s, [r, v]) => s.replace(r, v), String(t));

export class Voice {
  constructor() {
    this.supported = 'speechSynthesis' in window; this.rate = 0.95; this.vol = 1; this.voice = null; this.q = []; this.state = 'idle'; this.last = ''; this.listeners = []; this.gen = 0;
    if (this.supported) { speechSynthesis.onvoiceschanged = () => this.pick(); this.pick(); }
  }
  on(fn) { this.listeners.push(fn); } emit() { this.listeners.forEach(f => f(this.state, this.voice)); }
  pick() {
    if (!this.supported) return; const all = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)); if (!all.length) { this.voice = null; this.emit(); return; }
    const score = v => { let s = 0; if (/en[-_]GB/i.test(v.lang)) s += 20; if (/female|serena|kate|hazel|libby|sonia|susan|martha|fiona|moira|stephanie|google uk english female|jenny|aria|zira|samantha|karen|tessa/i.test(v.name)) s += 12; if (/natural|neural|enhanced|premium/i.test(v.name)) s += 4; if (/\bmale\b|daniel|george|ryan|alfie|oliver|thomas|arthur|rishi/i.test(v.name) && !/female/i.test(v.name)) s -= 15; if (v.localService === false) s += 1; return s; };
    this.voice = all.sort((a, b) => score(b) - score(a))[0]; this.emit();
  }
  chunks(text) { const parts = speakable(text).replace(/\s+/g, ' ').split(/(?<=[.!?:;])\s+/); const out = []; let cur = ''; for (const p of parts) { if ((cur + ' ' + p).length > 170 && cur) { out.push(cur); cur = p; } else cur = cur ? cur + ' ' + p : p; } if (cur) out.push(cur); return out; }
  speak(text) {
    if (!this.supported) { this.state = 'unsupported'; this.emit(); return; }
    this.stop(true); this.last = text; this.q = this.chunks(text); this.state = 'playing'; this.gen++; this.emit(); this.next(this.gen);
  }
  next(g) {
    if (g !== this.gen) return; const t = this.q.shift(); if (t === undefined) { this.state = 'idle'; this.emit(); return; }
    const u = new SpeechSynthesisUtterance(t); u.lang = 'en-GB'; if (this.voice) { u.voice = this.voice; u.lang = this.voice.lang; } u.rate = this.rate; u.volume = this.vol; u.pitch = 1;
    u.onend = () => this.next(g); u.onerror = (e) => { if (e.error === 'interrupted' || e.error === 'canceled') return; this.next(g); };
    speechSynthesis.speak(u);
  }
  pause() { if (this.state === 'playing') { speechSynthesis.pause(); this.state = 'paused'; this.emit(); } }
  resume() { if (this.state === 'paused') { speechSynthesis.resume(); this.state = 'playing'; this.emit(); } }
  stop(silent) { this.gen++; this.q = []; if (this.supported) speechSynthesis.cancel(); if (!silent) { this.state = 'idle'; this.emit(); } }
  repeat() { if (this.last) this.speak(this.last); }
  setRate(r) { this.rate = r; } setVol(v) { this.vol = v; }
}
