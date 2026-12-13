// Verifiers: does the simulated cockpit state satisfy each manual checklist item?  fn(sim) -> true | false | null (null = needs acknowledgement only)
const a = (sim, id) => !!sim.s.ack[id];
const near = (v, t, tol) => Math.abs(v - t) <= tol;
const rpm = (s) => s.eng.rpm;
export const CHECKS = {
  // pre-flight cockpit
  'pre.pb': m => m.s.parkbrake, 'pre.avi': m => !m.s.avionics, 'pre.mix': m => m.s.mixture < 0.05, 'pre.mag': m => m.s.mag === 'OFF', 'pre.batt': m => m.s.batt,
  'pre.fgau': m => m.s.batt && a(m, 'fql') && a(m, 'fqr'), 'pre.ann': m => m.s.batt && a(m, 'ann'), 'pre.batt2': m => !m.s.batt && !!m.s.ack.fql,
  'pre.ctl': m => a(m, 'yoke'), 'pre.flap': m => a(m, 'flapcycle'), 'pre.trim': m => near(m.s.trim, 0, 0.06) && near(m.s.rtrim, 0, 0.06), 'pre.bag': m => m.s.doorBag === 'CLOSED',
  // walkaround items — satisfied by the external inspection (insp flags)
  ...Object.fromEntries(['pre.fa', 'pre.wt', 'pre.ft', 'pre.oil', 'pre.prop', 'pre.inl', 'pre.ll', 'pre.fin', 'pre.rud', 'pre.stab', 'pre.cone'].map(id => [id, m => !!m.s.insp[id]])),
  'pre.tie': m => !!m.s.insp['pre.tie'] && !m.s.ext.tie, 'pre.choc': m => !!m.s.insp['pre.choc'] && !m.s.ext.chocks, 'pre.tow': m => !!m.s.insp['pre.tow'] && !m.s.ext.tow,
  // before start
  'bse.brk': m => m.s.parkbrake, 'bse.cb': m => m.s.cb && m.s.altField, 'bse.carb': m => !m.s.carb, 'bse.avi': m => !m.s.avionics, 'bse.fsel': m => m.s.fuelSel !== 'OFF',
  // starting
  'st.thr': m => m.s.throttle > 0.02 && m.s.throttle < 0.4, 'st.alt': m => m.s.alt, 'st.batt': m => m.s.batt, 'st.pump': m => m.s.pump, 'st.mix': m => m.s.mixture > 0.95, 'st.clr': null,
  'st.start': m => m.s.eng.running || m.s.mag === 'START' || m.log.some(l => l.key === 'engine.start'), 'st.mag': m => m.s.mag === 'BOTH' && m.s.eng.running, 'st.adj': m => m.s.eng.running,
  'st.oilp': m => a(m, 'oilp') && m.s.eng.oilP > 25, 'st.idle': m => m.s.eng.running && rpm(m.s) >= 790 && rpm(m.s) <= 1210,
  'ht.thr': m => m.s.throttle > 0.02 && m.s.throttle < 0.45, 'ht.alt': m => m.s.alt, 'ht.batt': m => m.s.batt, 'ht.pump': m => m.s.pump, 'ht.mix': m => m.s.mixture > 0.95, 'ht.prop': null,
  'ht.start': m => m.s.eng.running || m.log.some(l => l.key === 'engine.start'), 'ht.mag': m => m.s.mag === 'BOTH' && m.s.eng.running, 'ht.adj': m => m.s.eng.running, 'ht.oil': m => a(m, 'oilp') && m.s.eng.oilP > 25, 'ht.idle': m => m.s.eng.running && rpm(m.s) >= 790 && rpm(m.s) <= 1210,
  // taxi
  'tx.area': null, 'tx.pb': m => !m.s.parkbrake, 'tx.thr': m => m.s.fl.ias > 0.5 || m.s.throttle > 0.1, 'tx.brk': m => m.log.some(l => l.key === 'brake'), 'tx.str': m => Math.abs(m.s.fl.rudder) > 0.4 || m.log.some(l => l.key === 'liftoff') || a(m, 'rudder'),
  // ground check
  'gc.pb': m => m.s.parkbrake, 'gc.thr': m => near(rpm(m.s), 2000, 100), 'gc.mag': m => m.log.some(l => l.key === 'mag' && l.val === 'L') && m.log.some(l => l.key === 'mag' && l.val === 'R') && m.s.mag === 'BOTH',
  'gc.vac': m => a(m, 'vac') && m.s.eng.vac >= 4.8 && m.s.eng.vac <= 5.1 + 0.25, 'gc.oilt': m => a(m, 'oilt'), 'gc.oilp': m => a(m, 'oilp'), 'gc.amm': m => a(m, 'amm'), 'gc.ann': m => m.log.some(l => l.key === 'anntest'),
  'gc.carb': m => m.log.some(l => l.key === 'carb' && l.val === true) && !m.s.carb, 'gc.pump': m => !m.s.pump, 'gc.fp': m => a(m, 'fp') && !m.s.pump && m.s.eng.fuelP >= 0.5, 'gc.ret': m => m.s.throttle < 0.2,
  // before takeoff
  'bt.batt': m => m.s.batt, 'bt.alt': m => m.s.alt, 'bt.fi': m => a(m, 'asi') && a(m, 'ai') || (a(m, 'asi') && a(m, 'alt')), 'bt.fsel': m => m.s.fuelSel !== 'OFF', 'bt.pump': m => m.s.pump, 'bt.eg': m => a(m, 'oilp') && a(m, 'oilt'),
  'bt.carb': m => !m.s.carb, 'bt.mix': m => m.s.mixture > 0.95, 'bt.prim': m => m.s.primer === 'LOCKED', 'bt.flap': m => true, 'bt.trim': m => true, 'bt.ctl': m => a(m, 'yoke') || m.log.some(l => l.key === 'liftoff'), 'bt.door': m => m.s.doorPax === 'LATCHED' && m.s.doorBag === 'CLOSED',
  // takeoff
  'to.comp': m => a(m, 'comp'), 'to.flap': m => true, 'to.trim': m => true, 'to.acc': m => m.s.fl.ias >= 40 || m.log.some(l => l.key === 'liftoff'), 'to.yoke': m => m.log.some(l => l.key === 'liftoff'),
  'ts.flap': m => m.s.flaps === 25 || m.log.some(l => l.key === 'flaps25'), 'ts.acc': m => m.log.some(l => l.key === 'liftoff' && l.ias >= 48 && l.ias <= 58), 'ts.yoke': m => m.log.some(l => l.key === 'liftoff'), 'ts.hold': m => m.s.fl.ias >= 75 && !m.s.fl.onGround, 'ts.ret': m => m.s.flaps === 0 && !m.s.fl.onGround,
  // climb
  'cl.br': m => !m.s.fl.onGround && near(m.s.fl.ias, 79, 4) && m.s.flaps === 0, 'cl.ba': m => !m.s.fl.onGround && near(m.s.fl.ias, 63, 4) && m.s.flaps === 0, 'cl.en': m => !m.s.fl.onGround && near(m.s.fl.ias, 87, 4), 'cl.pump': m => !m.s.pump && !m.s.fl.onGround,
  // cruise
  'cr.pwr': m => !m.s.fl.onGround && rpm(m.s) <= 2700, 'cr.mix': null, 'cr.ice': null, 'cr.tank': m => m.log.some(l => l.key === 'fuelSel' && l.t > 0), 'cr.pump': null,
  // descent
  'ds.thr': m => near(rpm(m.s), 2000, 120), 'ds.spd': m => near(m.s.fl.ias, 100, 5), 'ds.mix': m => m.s.mixture > 0.95, 'ds.carb': null,
  'dp.carb': null, 'dp.thr': m => m.s.throttle < 0.05, 'dp.spd': null, 'dp.mix': null, 'dp.pwr': null,
  // approach
  'ap.fsel': m => m.s.fuelSel !== 'OFF' && m.tankQty() >= Math.max(m.s.tankL, m.s.tankR) - 0.05, 'ap.pump': m => m.s.pump, 'ap.mix': m => m.s.mixture > 0.95, 'ap.flap': m => m.s.flaps > 0 && m.s.fl.ias <= 103, 'ap.trim': m => near(m.s.fl.ias, 70, 5), 'ap.fin': m => near(m.s.fl.ias, 63, 4) && m.s.flaps === 40,
  // after landing / shutdown / secure
  'al.brk': m => m.s.fl.onGround && m.s.fl.ias < 25, 'al.flap': m => m.s.flaps === 0 && m.s.fl.onGround, 'al.lts': m => !m.s.land && !m.s.anti, 'al.pump': m => !m.s.pump && !m.s.pitot,
  'sd.flap': m => m.s.flaps === 0, 'sd.pump': m => !m.s.pump, 'sd.avi': m => !m.s.avionics, 'sd.sw': m => !m.s.land && !m.s.anti && !m.s.pitot && !m.s.panel && !m.s.fan && !m.s.nav, 'sd.thr': m => m.s.throttle < 0.05, 'sd.mix': m => m.s.mixture < 0.05,
  'sd.mag': m => m.s.mag === 'OFF' && !m.s.eng.running, 'sd.alt': m => !m.s.alt, 'sd.batt': m => !m.s.batt, 'sd.pb': m => m.s.parkbrake,
  'sc.fsel': m => m.s.fuelSel === 'OFF', 'sc.nav': m => !m.s.nav, 'sc.door': m => m.s.doorPax === 'OPEN' && m.s.doorBag === 'OPEN',
};
export function evalItem(sim, id) { const fn = CHECKS[id]; if (fn === undefined || fn === null) return null; try { return !!fn(sim); } catch (e) { return null; } }
