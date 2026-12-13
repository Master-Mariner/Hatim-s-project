// PA-28-161 Warrior II — knowledge database.
// SOURCE: "PA-28-161 Warrior II Operations Manual" (Just Flight, for Microsoft Flight Simulator), 87 pp.
// Every aircraft-specific value below is copied from that manual; `pg` is the manual's printed page number.
// Where the manual is silent the field is null or flagged NOT_IN_MANUAL — nothing is invented.
export const SOURCE = 'Just Flight PA-28-161 Warrior II Operations Manual (MSFS)';
export const NOT_IN_MANUAL = 'Not documented in the supplied manual';

export const SPECS = [
  ['Length', '7.3 m (23.8 ft)', 'الطول', 6], ['Wingspan', '10.7 m (35 ft)', 'باع الجناح', 6],
  ['Height (to top of tail)', '2.2 m (7.3 ft)', 'الارتفاع (حتى أعلى الذيل)', 6], ['Wing area', '15.8 m² (170 ft²)', 'مساحة الجناح', 6],
  ['Engine type', 'Lycoming O-320 four-cylinder, horizontally opposed, air-cooled piston', 'المحرك', 6],
  ['Power', '160 horsepower at 2,700 RPM', 'القدرة', 6], ['Propeller', 'Two-blade, fixed-pitch (74 in diameter, 60 in pitch at 75% of diameter)', 'المروحة', 14],
  ['Empty weight', '1,353 lb (821 kg)', 'الوزن الفارغ', 7], ['Maximum take-off/landing weight', '2,325 lb (1,055 kg)', 'أقصى وزن للإقلاع/الهبوط', 7],
  ['Maximum baggage weight', '200 lb (91 kg)', 'أقصى وزن للأمتعة', 7], ['Maximum useful load', '972 lb (441 kg)', 'أقصى حمولة مفيدة', 7],
  ['Fuel capacity', '50 US gallons', 'سعة الوقود', 7], ['Usable fuel', '48 US gallons', 'الوقود القابل للاستخدام', 7], ['Oil capacity', '8 US quarts', 'سعة الزيت', 7],
  ['VNE (never exceed speed)', '160 KIAS', 'سرعة عدم التجاوز', 7], ['VNO (max. cruising speed)', '126 KIAS', 'أقصى سرعة إبحار', 7],
  ['VA (manoeuvring speed)', '111 KIAS (at 2,325 lb); 88 KIAS (at 1,531 lb)', 'سرعة المناورة', 7],
  ['VFE (max. flap speed)', '103 KIAS', 'أقصى سرعة للجنيحات (الفلاب)', 7], ['VSO (stall speed)', '44 KIAS (landing configuration)', 'سرعة الانهيار (وضع الهبوط)', 7],
  ['Service ceiling', '13,000 ft', 'السقف العملي', 7], ['Range (max. payload)', '637 nautical miles', 'المدى (أقصى حمولة)', 7],
];

// ---- Limitations (pp.11-14, 75, 81) -----------------------------------------------------------
export const LIMITS = [
  { id: 'asi', title: 'Airspeed indicator markings', ar: 'علامات مؤشر السرعة', pg: 11, head: ['Marking', 'KIAS', 'Significance'], rows: [
    ['White arc', '44-103', 'Full flap operating range. Lower limit is maximum weight VSO in landing configuration. Upper limit is maximum speed permissible with flaps extended.'],
    ['Green arc', '50-126', 'Normal operating range. Lower limit is maximum weight VS1 with flaps retracted. Upper limit is maximum structural cruising speed.'],
    ['Yellow arc', '126-160', 'Operations must be conducted with caution and only in smooth air.'],
    ['Red line', '160', 'Maximum speed for all operations.']] },
  { id: 'eng', title: 'Engine indicator markings', ar: 'علامات أجهزة المحرك', pg: 11, head: ['Instrument', 'Red line/arc (min)', 'Yellow arc (caution)', 'Green arc (normal)', 'Red line (max)'], rows: [
    ['Tachometer', '—', '—', '500-2,700 RPM', '2,700 RPM'],
    ['Oil temperature', '—', '—', '75-245°F (24-118°C)', '245°F (118°C)'],
    ['Fuel pressure', '—', '—', '0.5-8 PSI', '8 PSI'],
    ['Oil pressure', '25 PSI', '25-60 PSI (idle) and 90-100 PSI (start/warm-up)', '60-90 PSI', '100 PSI'],
    ['Vacuum gauge', '—', '—', '4.8-5.1 inHg', '6.0 inHg']] },
  { id: 'wt', title: 'Weight limits', ar: 'حدود الوزن', pg: 11, head: ['Item', 'Limit'], rows: [
    ['Maximum weight', '2,325 lb (1,055 kg)'], ['Maximum weight in baggage compartment', '200 lb (91 kg)']] },
  { id: 'cg', title: 'Centre of gravity limits', ar: 'حدود مركز الثقل', pg: 12, head: ['Weight (lb)', 'Forward limit (in aft of datum)', 'Rearward limit (in aft of datum)'], rows: [
    ['2,325', '87.0', '93.0'], ['1,950 and below', '83.0', '93.0']],
    note: 'Datum: 78.4 inches ahead of the wing leading edge at the intersection of the straight and tapered section. Intermediate weights: NOT IN MANUAL (no CG envelope chart supplied).' },
  { id: 'man', title: 'Manoeuvre & load factor limits', ar: 'حدود المناورة وعامل الحمل', pg: 12, head: ['Item', 'Limit'], rows: [
    ['Category', 'Normal category (non-aerobatic): stalls (except whip stalls), lazy eights, chandelles and steep turns with bank ≤ 60° and pitch ≤ 30°'],
    ['Aerobatics / spins', 'Not approved (prohibited)'], ['Positive load factor (maximum)', '+3.8 G'], ['Negative load factor', 'No inverted manoeuvres approved']] },
  { id: 'ops', title: 'Types of operation', ar: 'أنواع العمليات', pg: 12, head: ['Approved'], rows: [['Day VFR'], ['Night VFR'], ['Day IFR'], ['Night IFR'], ['Non-icing (flight into known icing prohibited, p.84)']] },
  { id: 'fuel', title: 'Fuel limitations', ar: 'حدود الوقود', pg: 12, head: ['Item', 'Quantity'], rows: [
    ['Total capacity', '50 US gallons'], ['Unusable fuel', '2 US gallons (1 gallon per wing tank)'], ['Usable fuel', '48 US gallons (24 gallons per wing tank)'],
    ['Recommended imbalance (tutorial flight, p.69)', 'Do not exceed 5 US gallons']] },
  { id: 'spd', title: 'Airspeeds for safe operations', ar: 'السرعات للتشغيل الآمن', pg: 75, head: ['Item', 'IAS'], rows: [
    ['Best rate of climb', '79 KIAS'], ['Best angle of climb', '63 KIAS'], ['Operating speed in turbulent air', '111 KIAS'], ['Maximum flap speed', '103 KIAS'],
    ['Final approach speed (flaps 40)', '63 KIAS'], ['Maximum demonstrated crosswind', '17 KIAS (as printed in the manual; unit printed as KIAS)'],
    ['Power-off glide speed (2,325 lb, flaps 0)', '73 KIAS (p.81)'], ['Stall speed (2,325 lb, flaps full)', '44 KIAS (p.81)']] },
  { id: 'misc', title: 'Other limits & values', ar: 'حدود وقيم أخرى', pg: 14, head: ['Item', 'Value'], rows: [
    ['Magneto drop (ground check, 2,000 RPM)', 'max. drop 175 RPM (p.77)'], ['Oil pressure after start', 'Positive indication within 30 seconds, otherwise stop the engine (p.76)'],
    ['Idle after start', '800-1,200 RPM (p.76)'], ['Flap positions', '0, 10, 25, 40 degrees (p.14)'], ['Nose gear steering arc', '30 degrees each side of centre (p.13)'],
    ['Stall warning horn', 'Activates 5-10 knots above stall speed (p.14)'], ['Stall altitude loss', '100 to 275 ft depending on configuration and power (p.80)'],
    ['Alternator / battery', '14 V 60 A alternator; 12 V 35 Ah battery (pp.9-10)'],
    ['Environmental limits (temperature, density altitude, wind other than crosswind)', NOT_IN_MANUAL],
    ['Operating Data Manual (cruise power tables, stall-speed graph)', 'Referred to by the manual (pp.14, 79) but not included in the supplied PDF']] },
];

// ---- Instruments (Mode 3A) ---------------------------------------------------------------------
// id matches cockpit.js dial ids. rng = markings as printed in the manual (null = no markings given).
export const INSTRUMENTS = [
  { id: 'asi', en: 'Airspeed Indicator (ASI)', ar: 'مؤشر السرعة', unit: 'KIAS (knots indicated)', measures: 'Airspeed from pitot and static pressure', scale: 'White arc 44-103, green 50-126, yellow 126-160, red line 160 KIAS', rng: 'Green 50-126 KIAS', pg: 16,
    fn: 'Shows indicated airspeed. A rotatable true-airspeed ring is set by a knob below the ASI: align pressure altitude with OAT, then read TAS on the bottom scale.',
    mean: 'White arc = flaps-extended range; green = normal; yellow = caution, smooth air only; red line 160 KIAS = never exceed.', warn: 'Erroneous indications: switch pitot heat ON; if they persist fly a precautionary approach with margin above stall warning speed (p.84).' },
  { id: 'ai', en: 'Attitude Indicator (AI)', ar: 'مؤشر الوضع (الأفق الصناعي)', unit: 'degrees (pitch/bank)', measures: 'Aircraft pitch and bank relative to the horizon (vacuum gyro)', scale: NOT_IN_MANUAL, rng: null, pg: 16,
    fn: 'Vacuum-driven gyro. A pitch reference knob moves the aircraft symbol (pitch bars) nose-up or nose-down.', mean: 'Aircraft symbol vs horizon bar shows pitch and bank.', warn: 'Driven by the vacuum system — watch the vacuum gauge / VAC annunciator.' },
  { id: 'alt', en: 'Altimeter', ar: 'مقياس الارتفاع', unit: 'feet; pressure setting inHg or hPa/mb', measures: 'Pressure altitude referenced to the barometric setting', scale: NOT_IN_MANUAL, rng: null, pg: 16,
    fn: 'Barometric scale in hPa/mb or inHg. Set 29.92 inHg / 1013.2 hPa to read pressure altitude (used for the TAS ring).', mean: 'Indicated altitude in feet.', warn: 'Uses static pressure (pitot-static system).' },
  { id: 'vsi', en: 'Vertical Speed Indicator (VSI)', ar: 'مؤشر معدل الصعود', unit: 'feet per minute', measures: 'Rate of climb/descent from static pressure change', scale: NOT_IN_MANUAL, rng: null, pg: 16,
    fn: 'Shows climb or descent rate. Tutorial descent uses about -500 ft/min (p.71).', mean: 'Needle above zero = climb; below = descent.', warn: null },
  { id: 'dg', en: 'Direction Indicator / HSI', ar: 'مؤشر الاتجاه / HSI', unit: 'degrees magnetic', measures: 'Heading (vacuum gyro)', scale: '0-360°', rng: null, pg: 17,
    fn: 'Caging knob (bottom left) rotates the compass card; HDG knob (bottom right) sets the heading bug. On the HSI the course knob rotates the course pointer.', mean: 'Heading under the lubber line.', warn: 'Gyro; check against the whiskey compass when lined up (p.78).' },
  { id: 'tc', en: 'Turn and Bank Indicator', ar: 'مؤشر الانعطاف والانزلاق', unit: 'turn rate / slip ball', measures: 'Rate of turn (electric) and coordination', scale: NOT_IN_MANUAL, rng: null, pg: 16,
    fn: 'Electrically operated turn indicator on the left side of the panel.', mean: 'Needle shows turn; ball shows slip/skid.', warn: 'Check with alternate turns while taxiing (p.77).' },
  { id: 'comp', en: 'Whiskey (magnetic) Compass', ar: 'البوصلة المغناطيسية', unit: 'degrees magnetic', measures: 'Magnetic heading', scale: '0-360°', rng: null, pg: 22,
    fn: 'Mounted in the upper cockpit.', mean: 'Magnetic heading.', warn: 'Check compass when lined up on the runway (p.78).' },
  { id: 'tach', en: 'Tachometer (RPM)', ar: 'مقياس عدد الدورات', unit: 'RPM', measures: 'Engine/propeller speed', scale: 'Green 500-2,700 RPM; red line 2,700', rng: 'Green 500-2,700 RPM', pg: 11,
    fn: 'Located lower-left panel (p.18). Throttle controls RPM on this fixed-pitch propeller.', mean: 'Idle after start 800-1,200 RPM; ground check 2,000 RPM; typical cruise about 2,400 RPM (p.69).', warn: 'Never exceed 2,700 RPM.' },
  { id: 'oilp', en: 'Oil Pressure Indicator', ar: 'مؤشر ضغط الزيت', unit: 'PSI', measures: 'Engine oil pressure', scale: 'Red 25; yellow 25-60 (idle) & 90-100 (start/warm-up); green 60-90; red 100', rng: 'Green 60-90 PSI', pg: 11,
    fn: 'Mid-left panel.', mean: 'Must be positive within 30 s of start.', warn: 'Low oil pressure: annunciator ON, pressure in low sector → reduce throttle, prepare forced landing (p.83).' },
  { id: 'oilt', en: 'Oil Temperature Indicator', ar: 'مؤشر حرارة الزيت', unit: '°F (°C)', measures: 'Engine oil temperature', scale: 'Green 75-245°F (24-118°C); red line 245°F (118°C)', rng: 'Green 75-245°F', pg: 11,
    fn: 'Mid-left panel.', mean: 'Rises after start.', warn: 'If in red sector reduce throttle (p.83).' },
  { id: 'fp', en: 'Fuel Pressure Indicator', ar: 'مؤشر ضغط الوقود', unit: 'PSI', measures: 'Fuel pressure', scale: 'Green 0.5-8 PSI; red line 8 PSI', rng: 'Green 0.5-8 PSI', pg: 11,
    fn: 'Mid-left panel. Positive pressure confirmed after switching the fuel pump ON before start (p.62).', mean: 'After pump OFF at ground check, pressure must still be in the green.', warn: 'Low fuel pressure: pump ON, check quantity, switch tanks (p.83).' },
  { id: 'fql', en: 'Fuel Quantity — Left tank', ar: 'كمية الوقود — الخزان الأيسر', unit: 'US gallons', measures: 'Quantity in left tank (separate gauge per tank)', scale: NOT_IN_MANUAL, rng: null, pg: 18,
    fn: 'Each tank: 25 US gal, 24 usable.', mean: 'Full = 25 gal per tank (p.57).', warn: 'Do not exceed 5 US gal imbalance (p.69).' },
  { id: 'fqr', en: 'Fuel Quantity — Right tank', ar: 'كمية الوقود — الخزان الأيمن', unit: 'US gallons', measures: 'Quantity in right tank', scale: NOT_IN_MANUAL, rng: null, pg: 18, fn: 'See left tank.', mean: 'See left tank.', warn: null },
  { id: 'amm', en: 'Ammeter', ar: 'مقياس الأمبير', unit: 'amperes', measures: 'Electrical load placed on the system (not battery discharge)', scale: NOT_IN_MANUAL, rng: null, pg: 10,
    fn: 'Battery master ON with everything else off shows the battery charging rate. Night flying with radios on ≈ 30 A load + ≈ 2 A charging.', mean: 'Reading above zero with ALTR ON = alternator functioning.', warn: 'ALT annunciator + zero ammeter = failed alternator (p.83).' },
  { id: 'vac', en: 'Vacuum Gauge', ar: 'مقياس الفراغ', unit: 'inHg', measures: 'Suction driving the gyros', scale: 'Green 4.8-5.1 inHg; red line 6.0', rng: 'Green 4.8-5.1 inHg', pg: 11,
    fn: 'Right panel. Regulator is set so normal vacuum is 4.8-5.1 inHg.', mean: 'Low/zero for an extended period may indicate a vacuum system problem.', warn: 'VAC annunciator light.' },
  { id: 'egt', en: 'Exhaust Gas Temperature (EGT)', ar: 'مؤشر حرارة العادم', unit: NOT_IN_MANUAL, measures: 'Exhaust gas temperature', scale: NOT_IN_MANUAL, rng: null, pg: 16, fn: 'Left main panel, item 1. No limits are given in the manual.', mean: NOT_IN_MANUAL, warn: null },
  { id: 'ann', en: 'Annunciator panel', ar: 'لوحة الإنذارات', unit: 'lights', measures: 'Alternator, low oil pressure, low vacuum warnings', scale: '—', rng: null, pg: 9,
    fn: 'Lights are only a warning; check the applicable gauge to decide on action. Press-to-test button checks the lights.', mean: 'With battery ON and engine stopped, all lights illuminate (p.58).', warn: null },
  { id: 'oat', en: 'Outside Air Temperature indicator', ar: 'مؤشر حرارة الهواء الخارجي', unit: NOT_IN_MANUAL, measures: 'OAT', scale: NOT_IN_MANUAL, rng: null, pg: 22, fn: 'Upper cockpit; used with pressure altitude to set the TAS ring on the ASI.', mean: null, warn: null },
  { id: 'vor', en: 'VOR 1/ILS and VOR 2 indicators; ADF indicator', ar: 'مؤشرات VOR و ADF', unit: 'degrees', measures: 'Navigation deviation / ADF relative bearing', scale: NOT_IN_MANUAL, rng: null, pg: 16,
    fn: 'VOR 1 driven by KX 170B, VOR 2 by KX 175B, ADF by KR 85. ADF compass card is not gyro-driven: set it with the HDG knob.', mean: null, warn: null },
];

// ---- Systems (Mode 3C) -------------------------------------------------------------------------
export const SYSTEMS = [
  { id: 'airframe', en: 'Airframe & Flight Controls', ar: 'هيكل الطائرة وأسطح التحكم', pg: '9, 13-14', text: [
    'Single-engine, all-metal aircraft with fixed landing gear; seating for up to four, 200 lb luggage compartment. Aluminium alloy, semi-monocoque fuselage. Aerobatics are prohibited.',
    'Front door on the right side; cargo door aft of the rear seat. Wing: conventional semi-tapered, laminar flow NACA 652-415; main spar at about 40% chord. Each wing contains one fuel tank.',
    'Empennage: vertical stabiliser, all-movable horizontal stabilator and rudder. The stabilator carries an anti-servo tab that improves longitudinal stability and provides longitudinal trim; it moves in the same direction as the stabilator with increased travel.',
    'Dual flight controls; cable-actuated. Pitch trim wheel on the console between the front seats: forward = nose-down, aft = nose-up. Rudder trim (spring-loaded recentring) at the right of the pedestal below the throttle quadrant: clockwise = nose-right, anti-clockwise = nose-left.'] },
  { id: 'engine', en: 'Engine System', ar: 'نظام المحرك', pg: '14', text: [
    'Four-cylinder horizontally opposed engine rated 160 hp at 2,700 RPM, with starter, 60 A 14 V alternator, two magnetos, vacuum pump drive and fuel pump. Fixed-pitch propeller 74 in dia × 60 in pitch. Oil cooler at the left rear of the engine, with its air inlet in the nose cowling.',
    'Controls on the quadrant at lower centre: throttle adjusts RPM; mixture adjusts air-fuel ratio; engine is shut down with the mixture fully lean (IDLE CUT-OFF). Carburettor heat lever is to the right of the quadrant. Friction control on the quadrant.',
    'Ignition: dual magneto, two spark plugs per cylinder, key-operated selector (lower left panel): Right, Left, Left/Right (BOTH), Start; OFF fully anti-clockwise.'] },
  { id: 'fuel', en: 'Fuel System', ar: 'نظام الوقود', pg: '9', text: [
    'Two 25 US gal tanks, one per wing (48 gal usable), attached to the wing leading edge with screws and integral to wing structure.',
    'Fuel selector on the left sidewall below the panel: OFF, LEFT TANK, RIGHT TANK; the arrow on the handle points to the tank supplying fuel.',
    'Auxiliary electric fuel pump (switch above the throttle quadrant) in case the engine-driven pump fails; adequate for all take-offs, landings and when switching tanks. Quantity gauge per tank plus a fuel pressure gauge.'] },
  { id: 'elec', en: 'Electrical System', ar: 'النظام الكهربائي', pg: '9-10', text: [
    'Switch panel above the throttle quadrant; circuit breaker panel lower right of the instrument panel. Accessories: alternator, starter, electric fuel pump, stall warning horn, ammeter, annunciator panel.',
    'Primary source: 14 V 60 A alternator with alternator control unit (voltage regulator + over-voltage relay), full output even at low RPM. Secondary: 12 V 35 Ah battery.',
    'Avionics power switch above the circuit breaker panel (through the battery master). Emergency bus switch (guarded) supplies the avionics bus if the avionics switch circuit fails.'] },
  { id: 'vac', en: 'Vacuum System', ar: 'نظام الفراغ', pg: '10', text: ['Engine vacuum pump, regulator, filter and plumbing driving the attitude and directional gyros. Regulator set for normal vacuum 4.8-5.1 inHg. Gauge on the right panel; low-vacuum annunciator light.'] },
  { id: 'pitot', en: 'Pitot-Static System', ar: 'نظام البيتوت والستاتيك', pg: '10', text: ['Supplies pitot and static pressure to the airspeed indicator, altimeter and VSI. Pitot head on the bottom of the left wing (pitot heat switch on the switch panel). Static pressure from button-type vents on each side of the aft fuselage. Push-button pitot and static drains on the lower left sidewall of the cockpit.'] },
  { id: 'gear', en: 'Landing Gear & Brakes', ar: 'عجلات الهبوط والفرامل', pg: '13', text: [
    'Fixed tricycle gear. Nose gear steerable 30° each side of centre via rudder pedals and toe brakes; a spring device centres the rudder and provides rudder trim.',
    'Toe brakes on both sets of pedals plus a hand brake lever below the centre of the panel; individual cylinders with a common reservoir. Parking brake: pull the lever and depress the knob on top of the handle. To release, pull the lever back and let the handle swing forward.'] },
  { id: 'flaps', en: 'Flap System', ar: 'نظام الجنيحات (الفلاب)', pg: '14', text: ['Manual flaps with control cable, spring-loaded to retract. Lever between the front seats: pull up to 10, 25 or 40 degrees; to retract, depress the button on the handle end and lower the lever. Pitch change on extension/retraction is corrected with trim or control force. With flaps retracted the right flap (over-centre lock) acts as a step. Maximum flap speed 103 KIAS.'] },
  { id: 'heat', en: 'Heating & Ventilation', ar: 'التدفئة والتهوية', pg: '15, 20', text: ['Heating control levers and a fan control switch are on the right panel; pilot storm window and two sun visors fitted. Cabin heat OFF in engine fire and electrical fire; FULL HOT in icing (pp.82-84). Detailed duct/vent description: ' + NOT_IN_MANUAL + '.'] },
  { id: 'avionics', en: 'Avionics & Navigation', ar: 'الإلكترونيات والملاحة', pg: '24-38', text: [
    'KMA 20 audio selector; KX 170B COM1/NAV1 and KX 175B COM2/NAV2; KT 76A transponder (OFF at start; SBY after start, about 45-50 s warm-up; ON in the air; ALT for Mode C; 7700 emergency, 7600 comms failure, 7500 hijack); GPS 100; KN 62A DME (FREQ / GS/T / RMT); KR 85 ADF (ANT / ADF / BFO); Century 21 autopilot — roll axis only (HDG, NAV, APR, REV).',
    'Switch avionics on after engine start with the alternator charging; KN 62A on after start-up and off before shutdown (p.32).'] },
  { id: 'stall', en: 'Stall Warning System', ar: 'نظام إنذار الانهيار', pg: '14', text: ['Lift detector on the leading edge of the left wing sounds a continuous horn 5-10 knots above stall speed. The battery master switch must be ON for it to work.'] },
  { id: 'light', en: 'Lighting System', ar: 'نظام الإضاءة', pg: '10', text: ['Navigation, anti-collision, landing, instrument panel and cabin dome lights. Nav, anti-collision and landing lights: rocker switches on the main switch panel. Radio/panel/switch lights: rheostats below and right of the pilot yoke. Overhead light with its own rheostat.'] },
];

// ---- Checklists (Mode: Checklists / Guided / Practice) ------------------------------------------
// item = [id, itemEN, valueEN, itemAR, valueAR, control, noteFromManual|null]
const C = (id, a, v, aa, av, ctl, note) => ({ id, a, v, aa, av, ctl, note: note || null });
export const PHASES = [
  { id: 'pre', title: 'Pre-flight', ar: 'الفحص قبل الطيران', pg: 75, sections: [
    { name: 'Cockpit', ar: 'قمرة القيادة', items: [
      C('pre.pb', 'Parking brake', 'SET', 'فرامل الوقوف', 'مضبوطة', 'parkbrake'),
      C('pre.avi', 'Avionics', 'OFF', 'الإلكترونيات', 'مطفأة', 'avionics'),
      C('pre.mix', 'Mixture', 'IDLE CUT-OFF', 'خليط الوقود', 'قطع الوقود (IDLE CUT-OFF)', 'mixture'),
      C('pre.mag', 'Magneto switch', 'OFF', 'مفتاح المغنيتو', 'مطفأ', 'mag', 'Fully anti-clockwise (p.56).'),
      C('pre.batt', 'BATT MASTR switch', 'ON', 'مفتاح البطارية الرئيسي', 'تشغيل', 'batt'),
      C('pre.fgau', 'Fuel gauges', 'CHECK QUANTITY', 'مؤشرات الوقود', 'تحقق من الكمية', 'fql', 'Tutorial: confirm full tanks, 25 gallons per tank (p.57).'),
      C('pre.ann', 'Annunciator panel', 'CHECK', 'لوحة الإنذارات', 'تحقق', 'ann', 'Confirm all annunciator lights and the low voltage light are illuminated (p.58).'),
      C('pre.batt2', 'BATT MASTR switch', 'OFF', 'مفتاح البطارية الرئيسي', 'إطفاء', 'batt'),
      C('pre.ctl', 'Primary flight controls', 'CHECK OPERATION', 'أسطح التحكم الأساسية', 'تحقق من التشغيل', 'yoke', 'Check full and free movement (p.59).'),
      C('pre.flap', 'Flaps', 'CHECK OPERATION', 'الجنيحات (الفلاب)', 'تحقق من التشغيل', 'flaps', 'Confirm the flaps extend and retract fully (p.59).'),
      C('pre.trim', 'Trim', 'NEUTRAL', 'الترم', 'محايد', 'trim', 'Move elevator and rudder trims to centre/neutral (p.59).'),
      C('pre.bag', 'Baggage door', 'CLOSED', 'باب الأمتعة', 'مغلق', 'doors')] },
    { name: 'Left/right wing', ar: 'الجناح الأيسر/الأيمن', walk: ['wing-l', 'wing-r'], items: [
      C('pre.fa', 'Flap and aileron', 'CHECK', 'الفلاب والجنيح', 'تحقق', 'walk'),
      C('pre.wt', 'Wing tip and lights', 'UNDAMAGED', 'طرف الجناح والأضواء', 'سليمة بلا تلف', 'walk'),
      C('pre.tie', 'Tie-down', 'REMOVED', 'حبال التثبيت', 'مزالة', 'walk'),
      C('pre.ft', 'Fuel tank', 'CHECK LEVEL', 'خزان الوقود', 'تحقق من المستوى', 'walk')] },
    { name: 'Nose section', ar: 'منطقة المقدمة', walk: ['nose', 'prop', 'ngear'], items: [
      C('pre.choc', 'Chocks', 'REMOVED', 'موانع العجلات', 'مزالة', 'walk'),
      C('pre.tow', 'Towbar', 'REMOVED (NOSE GEAR)', 'ذراع السحب', 'مزال (من عجلة المقدمة)', 'walk'),
      C('pre.oil', 'Oil', 'CHECK LEVEL', 'الزيت', 'تحقق من المستوى', 'walk', 'Tutorial: oil capacity 8 US quarts; top up if less than 8 quarts (p.60).'),
      C('pre.prop', 'Propeller', 'GOOD CONDITION', 'المروحة', 'بحالة جيدة', 'walk'),
      C('pre.inl', 'Air inlets', 'CLEAR', 'فتحات دخول الهواء', 'خالية', 'walk'),
      C('pre.ll', 'Landing light', 'CHECK', 'ضوء الهبوط', 'تحقق', 'walk')] },
    { name: 'Tail section', ar: 'منطقة الذيل', walk: ['tail'], items: [
      C('pre.fin', 'Fin', 'CHECK CONDITION', 'الزعنفة العمودية', 'تحقق من الحالة', 'walk'),
      C('pre.rud', 'Rudder', 'CHECK CONTROLS', 'الدفة', 'تحقق من التحكم', 'walk'),
      C('pre.stab', 'Stabilator and trim tab', 'CHECK CONTROLS', 'الستابيليتر ولسان الترم', 'تحقق من التحكم', 'walk'),
      C('pre.cone', 'Tail cone', 'CHECK CONDITION', 'مخروط الذيل', 'تحقق من الحالة', 'walk')] },
  ] },
  { id: 'bse', title: 'Before starting engine', ar: 'قبل تشغيل المحرك', pg: 76, sections: [{ name: '', items: [
    C('bse.brk', 'Brakes', 'SET', 'الفرامل', 'مضبوطة', 'parkbrake'),
    C('bse.cb', 'Circuit breakers', 'IN', 'قواطع الدائرة', 'مدفوعة للداخل', 'cb', 'Check that all circuit breakers are pushed in (p.61).'),
    C('bse.carb', 'Carburettor heat', 'OFF', 'سخان الكاربوريتر', 'مطفأ', 'carb'),
    C('bse.avi', 'Avionics', 'OFF', 'الإلكترونيات', 'مطفأة', 'avionics'),
    C('bse.fsel', 'Fuel selector', 'DESIRED TANK', 'محدد الوقود', 'الخزان المطلوب', 'fuelsel')] }] },
  { id: 'start', title: 'Engine starting — cold engine', ar: 'تشغيل المحرك — محرك بارد', pg: 76, caution: 'If a positive oil pressure is not indicated within 30 seconds after an engine start, stop the engine and determine the cause of the trouble. In cold weather it will take a few seconds longer to get a positive oil pressure indication.', sections: [
    { name: 'Cold engine', ar: 'محرك بارد', items: [
      C('st.thr', 'Throttle', '¼ INCH OPEN', 'دواسة الوقود (الثروتل)', 'مفتوح ربع بوصة', 'throttle', 'Tutorial: approximately 1/4 open (p.61).'),
      C('st.alt', 'ALTR switch', 'ON', 'مفتاح المولد', 'تشغيل', 'alt'),
      C('st.batt', 'BATT MASTR switch', 'ON', 'مفتاح البطارية الرئيسي', 'تشغيل', 'batt'),
      C('st.pump', 'Fuel pump', 'ON', 'مضخة الوقود', 'تشغيل', 'pump', 'Confirm positive fuel pressure (p.62).'),
      C('st.mix', 'Mixture', 'FULL RICH', 'خليط الوقود', 'غني بالكامل', 'mixture'),
      C('st.clr', 'Propeller', 'CLEAR', 'المروحة', 'المنطقة حولها خالية', 'prop'),
      C('st.start', 'Starter', 'ENGAGE', 'المارش', 'تشغيل', 'mag', 'If engine does not start within 10 seconds, prime and repeat starting procedure.')] },
    { name: 'When the engine starts', ar: 'عند تشغيل المحرك', items: [
      C('st.mag', 'Magneto selector', 'BOTH', 'محدد المغنيتو', 'BOTH', 'mag', 'Release the selector; it returns to BOTH (p.62).'),
      C('st.adj', 'Throttle', 'ADJUST', 'الثروتل', 'اضبط', 'throttle'),
      C('st.oilp', 'Oil pressure', 'CHECK', 'ضغط الزيت', 'تحقق', 'oilp', 'Positive within 30 seconds.'),
      C('st.idle', 'Throttle', '800-1,200 RPM', 'الثروتل', '800-1,200 دورة/د', 'tach')] }] },
  { id: 'hot', title: 'Engine starting — hot engine', ar: 'تشغيل المحرك — محرك ساخن', pg: 77, sections: [{ name: 'Hot engine', ar: 'محرك ساخن', items: [
    C('ht.thr', 'Throttle', '½ INCH OPEN', 'الثروتل', 'مفتوح نصف بوصة', 'throttle'),
    C('ht.alt', 'ALTR switch', 'ON', 'مفتاح المولد', 'تشغيل', 'alt'),
    C('ht.batt', 'BATT MASTR switch', 'ON', 'مفتاح البطارية الرئيسي', 'تشغيل', 'batt'),
    C('ht.pump', 'Fuel pump', 'ON', 'مضخة الوقود', 'تشغيل', 'pump'),
    C('ht.mix', 'Mixture', 'FULL RICH', 'خليط الوقود', 'غني بالكامل', 'mixture'),
    C('ht.prop', 'Propeller', 'CLEAR', 'المروحة', 'خالية', 'prop'),
    C('ht.start', 'Starter', 'ENGAGE', 'المارش', 'تشغيل', 'mag'),
    C('ht.mag', 'Magneto selector', 'BOTH', 'محدد المغنيتو', 'BOTH', 'mag'),
    C('ht.adj', 'Throttle', 'ADJUST', 'الثروتل', 'اضبط', 'throttle'),
    C('ht.oil', 'Oil pressure', 'CHECK', 'ضغط الزيت', 'تحقق', 'oilp'),
    C('ht.idle', 'Throttle', '800-1,200 RPM', 'الثروتل', '800-1,200 دورة/د', 'tach')] }] },
  { id: 'taxi', title: 'Taxiing', ar: 'التاكسي', pg: 77, sections: [{ name: '', items: [
    C('tx.area', 'Taxi area', 'CLEAR', 'منطقة التاكسي', 'خالية', 'ack'),
    C('tx.pb', 'Parking brake', 'RELEASE', 'فرامل الوقوف', 'حرّرها', 'parkbrake'),
    C('tx.thr', 'Throttle', 'APPLY SLOWLY', 'الثروتل', 'زد القدرة ببطء', 'throttle'),
    C('tx.brk', 'Brakes', 'CHECK', 'الفرامل', 'تحقق', 'brake'),
    C('tx.str', 'Steering', 'CHECK', 'التوجيه', 'تحقق', 'rudder', 'Rudder pedals alone are generally sufficient; rudder + brakes permit tight turns. Check the gyroscopic instruments (attitude, heading, turn and bank) with alternate turns.')] }] },
  { id: 'gnd', title: 'Ground check', ar: 'الفحص الأرضي', pg: 77, sections: [{ name: '', items: [
    C('gc.pb', 'Parking brake', 'SET', 'فرامل الوقوف', 'مضبوطة', 'parkbrake'),
    C('gc.thr', 'Throttle', '2,000 RPM', 'الثروتل', '2,000 دورة/د', 'throttle'),
    C('gc.mag', 'Magnetos', 'CHECK (max. drop 175 RPM)', 'المغنيتو', 'تحقق (أقصى هبوط 175 دورة)', 'mag', 'Tutorial: select LEFT, note the RPM drop, back to BOTH; repeat for RIGHT (p.65).'),
    C('gc.vac', 'Vacuum', '4.8-5.1 inHg', 'الفراغ', '4.8-5.1 إنش زئبق', 'vac'),
    C('gc.oilt', 'Oil temperature', 'CHECK', 'حرارة الزيت', 'تحقق', 'oilt'),
    C('gc.oilp', 'Oil pressure', 'CHECK', 'ضغط الزيت', 'تحقق', 'oilp'),
    C('gc.amm', 'Ammeter', 'CHECK', 'مقياس الأمبير', 'تحقق', 'amm'),
    C('gc.ann', 'Annunciator panel', 'PRESS-TO-TEST', 'لوحة الإنذارات', 'اختبار بالضغط', 'ann'),
    C('gc.carb', 'Carburettor heat', 'CHECK', 'سخان الكاربوريتر', 'تحقق', 'carb', 'Pull ON: small RPM drop; push OFF: if RPM rises significantly above the original 2,000, icing conditions are likely (p.66).'),
    C('gc.pump', 'Fuel pump', 'OFF', 'مضخة الوقود', 'إطفاء', 'pump'),
    C('gc.fp', 'Fuel pressure', 'CHECK', 'ضغط الوقود', 'تحقق', 'fp', 'Confirm pressure is still within the green sector with the pump OFF (p.66).'),
    C('gc.ret', 'Throttle', 'RETARD', 'الثروتل', 'اسحبه للخلف', 'throttle')] }] },
  { id: 'bto', title: 'Before take-off', ar: 'قبل الإقلاع', pg: 78, sections: [{ name: '', items: [
    C('bt.batt', 'BATT MASTR switch', 'ON', 'مفتاح البطارية الرئيسي', 'تشغيل', 'batt'),
    C('bt.alt', 'ALTR switch', 'ON', 'مفتاح المولد', 'تشغيل', 'alt'),
    C('bt.fi', 'Flight instruments', 'CHECK', 'أجهزة الطيران', 'تحقق', 'ack'),
    C('bt.fsel', 'Fuel selector', 'AS REQUIRED', 'محدد الوقود', 'حسب الحاجة', 'fuelsel'),
    C('bt.pump', 'Fuel pump', 'ON', 'مضخة الوقود', 'تشغيل', 'pump'),
    C('bt.eg', 'Engine gauges', 'CHECK', 'أجهزة المحرك', 'تحقق', 'ack'),
    C('bt.carb', 'Carburettor heat', 'OFF', 'سخان الكاربوريتر', 'مطفأ', 'carb'),
    C('bt.mix', 'Mixture', 'SET', 'خليط الوقود', 'اضبط', 'mixture', 'Tutorial: FULL FORWARD (p.67).'),
    C('bt.prim', 'Primer', 'LOCKED', 'البرايمر', 'مقفل', 'primer'),
    C('bt.flap', 'Flaps', 'SET', 'الجنيحات', 'اضبط', 'flaps'),
    C('bt.trim', 'Trim', 'SET', 'الترم', 'اضبط', 'trim'),
    C('bt.ctl', 'Controls', 'FREE', 'أسطح التحكم', 'حرة الحركة', 'yoke'),
    C('bt.door', 'Doors', 'LATCHED', 'الأبواب', 'مقفلة (LATCHED)', 'doors')] }] },
  { id: 'to', title: 'Take-off', ar: 'الإقلاع', pg: 78, sections: [
    { name: 'Lined up', ar: 'بعد الاصطفاف', items: [C('to.comp', 'Lined up on runway', 'CHECK COMPASS', 'مصطف على المدرج', 'تحقق من البوصلة', 'comp')] },
    { name: 'Normal technique', ar: 'الأسلوب العادي', items: [
      C('to.flap', 'Flaps', 'SET', 'الجنيحات', 'اضبط', 'flaps'), C('to.trim', 'Trim', 'SET', 'الترم', 'اضبط', 'trim'),
      C('to.acc', 'Accelerate to', '40-55 KIAS', 'تسارع إلى', '40-55 عقدة', 'asi'),
      C('to.yoke', 'Yoke', 'Back pressure to rotate smoothly to climb attitude', 'عجلة القيادة', 'اسحب بلطف للدوران إلى وضع الصعود', 'yoke')] },
    { name: 'Short field / obstacle clearance technique', ar: 'الإقلاع من مدرج قصير / تخطي عائق', items: [
      C('ts.flap', 'Flaps', '25° (second notch)', 'الجنيحات', '25° (الدرجة الثانية)', 'flaps'),
      C('ts.acc', 'Accelerate to', '52 KIAS', 'تسارع إلى', '52 عقدة', 'asi'),
      C('ts.yoke', 'Yoke', 'Back pressure to rotate smoothly to climb attitude', 'عجلة القيادة', 'اسحب بلطف', 'yoke'),
      C('ts.hold', 'Maintain', '52 KIAS until obstacle is cleared then accelerate to 79 KIAS', 'حافظ على', '52 عقدة حتى تجاوز العائق ثم تسارع إلى 79 عقدة', 'asi'),
      C('ts.ret', 'Flaps', 'Retract slowly', 'الجنيحات', 'اسحبها ببطء', 'flaps')] }] },
  { id: 'climb', title: 'Climb', ar: 'الصعود', pg: 78, sections: [{ name: '', items: [
    C('cl.br', 'Best rate (flaps up)', '79 KIAS', 'أفضل معدل صعود (بدون فلاب)', '79 عقدة', 'asi'),
    C('cl.ba', 'Best angle (flaps up)', '63 KIAS', 'أفضل زاوية صعود (بدون فلاب)', '63 عقدة', 'asi'),
    C('cl.en', 'En route', '87 KIAS', 'أثناء الرحلة', '87 عقدة', 'asi'),
    C('cl.pump', 'Fuel pump', 'OFF', 'مضخة الوقود', 'إطفاء', 'pump', 'Tutorial: switch OFF the fuel pump and landing light at 1,000 ft (p.68).')] }] },
  { id: 'cruise', title: 'Cruise', ar: 'الإبحار', pg: 79, sections: [{ name: '', items: [
    C('cr.pwr', 'Cruise power', 'Refer to OPERATING DATA MANUAL (normal maximum 75% power)', 'قدرة الإبحار', 'راجع دليل بيانات التشغيل (الحد الأقصى العادي 75%)', 'throttle', 'Operating Data Manual not supplied — settings: ' + NOT_IN_MANUAL + '. Tutorial uses about 2,400 RPM (p.69).'),
    C('cr.mix', 'Mixture', 'Lean at 75% power or less; FULL RICH if in doubt', 'خليط الوقود', 'قلّل عند 75% أو أقل؛ غني بالكامل عند الشك', 'mixture'),
    C('cr.ice', 'Carburettor heat', 'ON if icing is expected', 'سخان الكاربوريتر', 'تشغيل عند توقع الجليد', 'carb'),
    C('cr.tank', 'Fuel tanks', 'Use alternately at 15-minute intervals', 'خزانات الوقود', 'استخدمها بالتناوب كل 15 دقيقة', 'fuelsel', 'MANUAL DISCREPANCY: tutorial (p.69) recommends every half hour with max 5 US gal imbalance; p.79 states 15 minutes. Both are quoted from the manual.'),
    C('cr.pump', 'Electric fuel pump', 'ON before switching tanks, left on briefly thereafter', 'مضخة الوقود الكهربائية', 'تشغيل قبل تبديل الخزان وتبقى لفترة قصيرة بعده', 'pump')] }] },
  { id: 'desc', title: 'Descent', ar: 'الهبوط التدريجي', pg: 79, sections: [
    { name: 'Normal', ar: 'عادي', items: [
      C('ds.thr', 'Throttle', '2,000 RPM', 'الثروتل', '2,000 دورة/د', 'throttle'), C('ds.spd', 'Airspeed', '100 KIAS', 'السرعة', '100 عقدة', 'asi'),
      C('ds.mix', 'Mixture', 'FULL RICH', 'الخليط', 'غني بالكامل', 'mixture'), C('ds.carb', 'Carburettor heat', 'ON if required', 'سخان الكاربوريتر', 'تشغيل عند الحاجة', 'carb')] },
    { name: 'Power off', ar: 'بدون قدرة', items: [
      C('dp.carb', 'Carburettor heat', 'ON if required', 'سخان الكاربوريتر', 'تشغيل عند الحاجة', 'carb'), C('dp.thr', 'Throttle', 'CLOSED', 'الثروتل', 'مغلق', 'throttle'),
      C('dp.spd', 'Airspeed', 'AS REQUIRED', 'السرعة', 'حسب الحاجة', 'asi'), C('dp.mix', 'Mixture', 'AS REQUIRED', 'الخليط', 'حسب الحاجة', 'mixture'),
      C('dp.pwr', 'Apply engine power', 'every 1,500 ft to prevent excess engine cooling and spark plug fouling', 'طبّق قدرة المحرك', 'كل 1,500 قدم لمنع التبريد الزائد وتلوث البواجي', 'throttle')] }] },
  { id: 'land', title: 'Approach and landing', ar: 'الاقتراب والهبوط', pg: 79, sections: [{ name: '', items: [
    C('ap.fsel', 'Fuel selector', 'FULLEST TANK', 'محدد الوقود', 'الخزان الأكثر امتلاءً', 'fuelsel'),
    C('ap.pump', 'Fuel pump', 'ON', 'مضخة الوقود', 'تشغيل', 'pump'),
    C('ap.mix', 'Mixture', 'SET', 'الخليط', 'اضبط', 'mixture'),
    C('ap.flap', 'Flaps', 'SET (103 KIAS max.)', 'الجنيحات', 'اضبط (حد أقصى 103 عقدة)', 'flaps', 'Tutorial: 25° on final at about 70 KIAS, 40° through 1,000 ft (p.73).'),
    C('ap.trim', 'Trim to', '70 KIAS', 'اضبط الترم على', '70 عقدة', 'trim'),
    C('ap.fin', 'Final approach speed (flaps 40°)', '63 KIAS', 'سرعة الاقتراب النهائي (فلاب 40°)', '63 عقدة', 'asi')] }] },
  { id: 'after', title: 'After landing', ar: 'بعد الهبوط', pg: 74, note: 'Source: tutorial flight narrative (p.74) — the manual has no separate After-landing checklist.', sections: [{ name: '', items: [
    C('al.brk', 'Braking', 'Gentle, then turn off the runway at fast-walking pace', 'الفرملة', 'برفق ثم اترك المدرج بسرعة المشي السريع', 'brake'),
    C('al.flap', 'Flaps', 'RAISE (when safely off the runway)', 'الجنيحات', 'ارفعها (بعد مغادرة المدرج بأمان)', 'flaps'),
    C('al.lts', 'Landing and anti-collision lights', 'OFF', 'ضوء الهبوط وضوء التصادم', 'إطفاء', 'land'),
    C('al.pump', 'Fuel pump and pitot heat', 'OFF (may be switched off)', 'مضخة الوقود وسخان البيتوت', 'إطفاء', 'pump')] }] },
  { id: 'shut', title: 'Shutdown', ar: 'إطفاء المحرك', pg: 79, sections: [{ name: '', items: [
    C('sd.flap', 'Flaps', 'RETRACT', 'الجنيحات', 'اسحبها', 'flaps'), C('sd.pump', 'Fuel pump', 'OFF', 'مضخة الوقود', 'إطفاء', 'pump'),
    C('sd.avi', 'Avionics', 'OFF', 'الإلكترونيات', 'إطفاء', 'avionics'), C('sd.sw', 'Electrical switches', 'OFF', 'المفاتيح الكهربائية', 'إطفاء', 'nav'),
    C('sd.thr', 'Throttle', 'CLOSED', 'الثروتل', 'مغلق', 'throttle'), C('sd.mix', 'Mixture', 'IDLE CUT-OFF', 'الخليط', 'قطع الوقود', 'mixture'),
    C('sd.mag', 'Magnetos', 'OFF', 'المغنيتو', 'إطفاء', 'mag'), C('sd.alt', 'ALTR switch', 'OFF', 'مفتاح المولد', 'إطفاء', 'alt'),
    C('sd.batt', 'BATT MASTR switch', 'OFF', 'مفتاح البطارية', 'إطفاء', 'batt'), C('sd.pb', 'Parking brake', 'SET', 'فرامل الوقوف', 'مضبوطة', 'parkbrake')] }] },
  { id: 'secure', title: 'Securing the aircraft', ar: 'تأمين الطائرة', pg: 74, note: 'Source: tutorial flight narrative (p.74). Tie-downs/chocks/tow procedure: ' + NOT_IN_MANUAL + '.', sections: [{ name: '', items: [
    C('sc.fsel', 'Fuel selector', 'FUEL OFF', 'محدد الوقود', 'إغلاق الوقود (OFF)', 'fuelsel'),
    C('sc.nav', 'Navigation lights', 'OFF', 'أضواء الملاحة', 'إطفاء', 'nav'),
    C('sc.door', 'Passenger and baggage doors', 'OPEN (tutorial)', 'باب الركاب وباب الأمتعة', 'افتح (حسب الدرس)', 'doors')] }] },
  { id: 'goaround', title: 'Go-around', ar: 'الإقلاع المجهض / الدوران', pg: null, note: 'No go-around procedure is published in the supplied manual. ' + NOT_IN_MANUAL + '.', sections: [] },
];

export const EMERGENCY = [
  { id: 'em.start', title: 'Engine failure during start', ar: 'تعطل المحرك أثناء التشغيل', pg: 81, items: [['Starter', 'CRANK ENGINE'], ['Mixture', 'IDLE CUT-OFF'], ['Throttle', 'OPEN'], ['Fuel pump', 'OFF'], ['Fuel selector', 'OFF']] },
  { id: 'em.to', title: 'Engine failure during take-off', ar: 'تعطل المحرك أثناء الإقلاع', pg: 81, pre: 'If sufficient runway remains for a normal landing, land straight ahead. If sufficient altitude has been gained to attempt a restart:', items: [['Fuel selector', 'SET TO FULLEST TANK'], ['Fuel pump', 'ON'], ['Mixture', 'CHECK RICH'], ['Carburettor heat', 'ON']], post: 'If power is not regained, proceed with power off landing.' },
  { id: 'em.fl', title: 'Engine failure in flight', ar: 'تعطل المحرك أثناء الطيران', pg: '81-82', pre: 'If at low altitude: Airspeed 63 KIAS minimum; prepare for power off landing. If altitude permits:', items: [['Fuel selector', 'SWITCH TO FULLEST TANK'], ['Fuel pump', 'ON'], ['Mixture', 'RICH'], ['Carburettor heat', 'ON'], ['Primer', 'LOCKED'], ['Engine gauges', 'Check for indication of cause']], post: 'If no fuel pressure is indicated, check the tank selector is on a tank containing fuel. When power is restored: Carburettor heat OFF, Fuel pump OFF. If power is not restored, prepare for power off landing. Trim for 73 KIAS.' },
  { id: 'em.pol', title: 'Power off landing', ar: 'الهبوط بدون محرك', pg: 82, pre: 'Trim for 73 KIAS. Locate suitable field and establish spiral pattern 1,000 ft above field at downwind position for normal landing approach. When field can be easily reached, slow to 63 KIAS for shortest landing.', items: [] },
  { id: 'em.fire', title: 'Engine fire in flight', ar: 'حريق المحرك أثناء الطيران', pg: 82, items: [['Fuel selector', 'OFF'], ['Throttle', 'CLOSED'], ['Mixture', 'IDLE CUT-OFF'], ['Fuel pump', 'OFF'], ['Cabin heat', 'OFF']], post: 'Proceed with power off landing procedure.' },
  { id: 'em.efire', title: 'Electrical fire', ar: 'حريق كهربائي', pg: 82, items: [['BATT MASTR switch', 'OFF'], ['ALTR switch', 'OFF'], ['Cabin heat', 'OFF']], post: 'Land as soon as possible.' },
  { id: 'em.oil', title: 'Low oil pressure', ar: 'انخفاض ضغط الزيت', pg: 83, items: [['Oil annunciator light', 'ON'], ['Pressure indicator', 'IN LOW SECTOR'], ['Throttle', 'REDUCE AS FAR AS POSSIBLE'], ['Oil temperature', 'CHECKED'], ['If oil temperature in red sector', 'REDUCE THROTTLE']], post: 'Prepare for a forced landing and land as soon as possible.' },
  { id: 'em.fp', title: 'Low fuel pressure', ar: 'انخفاض ضغط الوقود', pg: 83, items: [['Fuel pump', 'ON'], ['Fuel quantity', 'CHECKED'], ['Fuel selector', 'SWITCH TANKS']] },
  { id: 'em.alt', title: 'Electrical failure — ALT annunciator illuminated', ar: 'عطل كهربائي — إنذار المولد', pg: 83, pre: 'Check the circuit breaker panel. If a breaker is open, close it only once; if it opens again, do not try to close it.', items: [['Ammeter', 'Check to verify inoperative alternator'], ['If ammeter shows zero: ALTR switch', 'OFF'], ['Reduce electrical loads', 'to minimum'], ['ALNTR. FIELD circuit breaker', 'Check and reset as required'], ['ALTR switch', 'ON'], ['If power is not restored: ALTR switch', 'OFF']], post: 'If alternator output cannot be restored, reduce electrical loads and land as soon as practical. The battery is the only remaining source of electrical power.' },
  { id: 'em.ice', title: 'Icing', ar: 'الجليد', pg: 84, pre: 'IMPORTANT! Flight into known icing conditions is prohibited.', items: [['Carburettor heat', 'ON'], ['Cabin heat', 'FULL HOT'], ['Pitot heat', 'ON'], ['Engine', 'MAX. POWER/RPM']], post: 'Adjust course and/or altitude to obtain best outside air conditions. Divert to nearest airport.' },
  { id: 'em.spin', title: 'Spin recovery', ar: 'الخروج من الدوران (السبن)', pg: 84, pre: 'Intentional spins are prohibited, but if an inadvertent spin does occur:', items: [['Rudder', 'HOLD OPPOSITE DIRECTION OF ROTATION'], ['Yoke', 'FULL FORWARD, AILERONS NEUTRAL'], ['Throttle', 'IDLE']], post: 'When spinning stops, centralise rudder, level the wings and ease out of the dive.' },
  { id: 'em.asi', title: 'Airspeed indicating system failure', ar: 'عطل نظام مؤشر السرعة', pg: 84, pre: 'In case of erroneous indications in flight:', items: [['Pitot heat', 'ON']], post: 'If erroneous indications persist, carry out a precautionary approach, maintaining an adequate airspeed margin above stall warning activation speed.' },
];

// ---- External walkaround (3D hotspots) ----------------------------------------------------------
// items cite manual checklist ids; `facts` are descriptive facts from the manual; `look`/`sat` are NOT in the manual and say so.
export const WALK = [
  { id: 'cabin', en: 'Cockpit / cabin', ar: 'قمرة القيادة', order: 1, pg: 75, items: ['pre.pb', 'pre.avi', 'pre.mix', 'pre.mag', 'pre.batt', 'pre.fgau', 'pre.ann', 'pre.batt2', 'pre.ctl', 'pre.flap', 'pre.trim', 'pre.bag'], facts: ['Cockpit checks are done first (p.75). Open the passenger door with the two latches rotated to OPEN, then the armrest (p.55).', 'Right door has two latches (side and top); both must be secured before flight (p.15).'] },
  { id: 'wing-l', en: 'Left wing', ar: 'الجناح الأيسر', order: 2, pg: 75, items: ['pre.fa', 'pre.wt', 'pre.tie', 'pre.ft'], facts: ['Fuel tank 25 US gal (24 usable) integral with the wing; tank attached at the leading edge with screws (p.9).', 'Pitot head is on the bottom of the left wing (p.10). Stall-warning lift detector is on the left wing leading edge (p.14).', 'Flaps extend to 10°, 25°, 40° (p.14).'] },
  { id: 'wing-r', en: 'Right wing', ar: 'الجناح الأيمن', order: 3, pg: 75, items: ['pre.fa', 'pre.wt', 'pre.tie', 'pre.ft'], facts: ['With flaps retracted the right flap locks over-centre and serves as a cabin-entry step (p.9, p.14).'] },
  { id: 'nose', en: 'Nose section / engine cowling', ar: 'منطقة المقدمة / غطاء المحرك', order: 4, pg: 75, items: ['pre.oil', 'pre.inl', 'pre.ll'], facts: ['Oil capacity 8 US quarts; oil cooler air inlet is in the nose cowling (p.7, p.14).', 'Lycoming O-320, 160 hp (p.6).'] },
  { id: 'prop', en: 'Propeller & spinner', ar: 'المروحة والسبينر', order: 5, pg: 76, items: ['pre.prop'], facts: ['Two-blade fixed-pitch propeller, 74 in diameter, 60 in pitch (p.14).'] },
  { id: 'ngear', en: 'Nose landing gear', ar: 'عجلة المقدمة', order: 6, pg: 75, items: ['pre.choc', 'pre.tow'], facts: ['Steerable 30° each side of centre through rudder pedals (p.13).'] },
  { id: 'mgear', en: 'Main landing gear, tyres & brakes', ar: 'العجلات الرئيسية والإطارات والفرامل', order: 7, pg: 13, items: [], facts: ['Fixed tricycle gear; toe brakes plus hand brake lever with common reservoir (p.13).', 'Tyre/brake inspection criteria: ' + NOT_IN_MANUAL + '.'] },
  { id: 'tail', en: 'Tail section', ar: 'منطقة الذيل', order: 8, pg: 76, items: ['pre.fin', 'pre.rud', 'pre.stab', 'pre.cone'], facts: ['All-movable stabilator with anti-servo trim tab; vertical fin and rudder (p.9).', 'Static pressure ports are button-type vents on each side of the aft fuselage (p.10).'] },
  { id: 'door', en: 'Passenger door & baggage door', ar: 'باب الركاب وباب الأمتعة', order: 9, pg: 13, items: ['bt.door'], facts: ['Passenger door on the right side; baggage door aft of the rear seat on the right side (pp.9, 15).', 'Baggage limit 200 lb (p.11).'] },
  { id: 'ant', en: 'Antennas', ar: 'الهوائيات', order: 10, pg: null, items: [], facts: ['Antenna positions and inspection: ' + NOT_IN_MANUAL + '.'] },
];

// Components with no manual inspection step get this standard note.
export const NO_DETAIL = 'The manual gives no further detail on defects or what "satisfactory" looks like beyond the checklist wording — consult the approved POH / maintenance documentation. Nothing is invented here.';

// ---- Oral examination bank (every answer is stated in the manual) -------------------------------
// q, a (correct), wrong[] distractors, cat (for weakness tracking), pg
export const QUIZ = [
  ['What is the maximum take-off/landing weight?', '2,325 lb (1,055 kg)', ['2,150 lb', '2,440 lb', '1,972 lb'], 'Limits', 7],
  ['What is VNE?', '160 KIAS', ['126 KIAS', '103 KIAS', '111 KIAS'], 'Speeds', 7],
  ['What is VNO, the maximum structural cruising speed?', '126 KIAS', ['160 KIAS', '111 KIAS', '103 KIAS'], 'Speeds', 11],
  ['What is the maximum flap extended speed VFE?', '103 KIAS', ['111 KIAS', '126 KIAS', '88 KIAS'], 'Speeds', 7],
  ['What is the manoeuvring speed at 2,325 lb?', '111 KIAS', ['88 KIAS', '126 KIAS', '103 KIAS'], 'Speeds', 7],
  ['What is the stall speed in landing configuration (VSO)?', '44 KIAS', ['50 KIAS', '63 KIAS', '39 KIAS'], 'Speeds', 7],
  ['What is the best rate of climb speed?', '79 KIAS', ['63 KIAS', '87 KIAS', '70 KIAS'], 'Speeds', 75],
  ['What is the best angle of climb speed?', '63 KIAS', ['79 KIAS', '87 KIAS', '52 KIAS'], 'Speeds', 75],
  ['What is the final approach speed with flaps 40°?', '63 KIAS', ['70 KIAS', '79 KIAS', '73 KIAS'], 'Speeds', 75],
  ['What is the power-off glide speed (2,325 lb, flaps 0)?', '73 KIAS', ['63 KIAS', '79 KIAS', '87 KIAS'], 'Emergency', 81],
  ['What is the green arc on the airspeed indicator?', '50-126 KIAS', ['44-103 KIAS', '126-160 KIAS', '40-100 KIAS'], 'Instruments', 11],
  ['What is the white arc range?', '44-103 KIAS', ['50-126 KIAS', '44-126 KIAS', '63-103 KIAS'], 'Instruments', 11],
  ['What is the normal (green) oil pressure range?', '60-90 PSI', ['25-60 PSI', '90-100 PSI', '75-245 PSI'], 'Instruments', 11],
  ['What is the minimum oil pressure (red line)?', '25 PSI', ['60 PSI', '10 PSI', '45 PSI'], 'Instruments', 11],
  ['What is the normal oil temperature range?', '75-245°F (24-118°C)', ['60-200°F', '100-300°F', '75-118°F'], 'Instruments', 11],
  ['What is the normal vacuum range?', '4.8-5.1 inHg', ['5.0-6.0 inHg', '3.0-4.0 inHg', '6.0 inHg'], 'Instruments', 11],
  ['What is the tachometer red line?', '2,700 RPM', ['2,500 RPM', '2,400 RPM', '2,900 RPM'], 'Instruments', 11],
  ['What is the green arc of the fuel pressure gauge?', '0.5-8 PSI', ['5-15 PSI', '25-60 PSI', '0.5-5 PSI'], 'Instruments', 11],
  ['How much fuel is usable?', '48 US gallons', ['50 US gallons', '24 US gallons', '46 US gallons'], 'Fuel', 12],
  ['How much fuel is unusable in total?', '2 US gallons (1 per tank)', ['4 US gallons', '1 US gallon total', '5 US gallons'], 'Fuel', 12],
  ['What are the forward and rearward CG limits at 2,325 lb?', '87.0 and 93.0 inches aft of datum', ['83.0 and 93.0', '87.0 and 95.0', '78.4 and 93.0'], 'Limits', 12],
  ['What is the maximum positive load factor?', '+3.8 G', ['+3.0 G', '+4.4 G', '+2.5 G'], 'Limits', 12],
  ['Are spins approved?', 'No — aerobatic manoeuvres including spins are not approved', ['Yes, in the normal category', 'Only below 2,000 lb', 'Only with flaps 10°'], 'Limits', 12],
  ['What is the maximum baggage compartment weight?', '200 lb (91 kg)', ['150 lb', '250 lb', '100 lb'], 'Limits', 11],
  ['What are the flap positions?', '0°, 10°, 25°, 40°', ['0°, 15°, 30°, 45°', '0°, 10°, 20°, 40°', '0°, 25°, 40° only'], 'Systems', 14],
  ['Which switch positions does the fuel selector have?', 'OFF, LEFT TANK, RIGHT TANK', ['LEFT, RIGHT, BOTH', 'OFF, ON, RESERVE', 'LEFT, RIGHT, AUTO'], 'Systems', 9],
  ['How do you shut the engine down normally?', 'Mixture to IDLE CUT-OFF', ['Magnetos OFF while running', 'Fuel selector OFF only', 'Battery master OFF'], 'Systems', 14],
  ['What are the ignition selector positions (clockwise)?', 'Right, Left, Left/Right (BOTH), Start', ['Off, Start, Both', 'Left, Right, Start', 'Both, Left, Right'], 'Systems', 14],
  ['What alternator and battery are fitted?', '14 V 60 A alternator; 12 V 35 Ah battery', ['28 V 60 A; 24 V battery', '14 V 35 A; 12 V 60 Ah', '12 V 60 A; 14 V battery'], 'Systems', 9],
  ['What does the ammeter show?', 'The electrical load on the system, not battery discharge', ['Battery discharge only', 'Alternator temperature', 'Bus voltage'], 'Instruments', 10],
  ['Where is the pitot head?', 'On the bottom of the left wing', ['On the nose', 'On the right wing tip', 'On the tail fin'], 'Systems', 10],
  ['Where are the static vents?', 'Button-type vents on each side of the aft fuselage', ['On the pitot head', 'Under the nose', 'On the wing tips'], 'Systems', 10],
  ['How far above stall speed does the stall warning horn activate?', '5 to 10 knots', ['1 to 2 knots', '15 to 20 knots', '20 to 25 knots'], 'Systems', 14],
  ['What must be ON for the stall warning to work?', 'Battery master switch', ['Avionics master', 'Alternator only', 'Pitot heat'], 'Systems', 14],
  ['Within how many seconds of start must oil pressure be positive?', '30 seconds', ['10 seconds', '60 seconds', '5 seconds'], 'Procedures', 76],
  ['Cold start: how far is the throttle opened?', '¼ inch', ['½ inch', 'Fully open', 'Closed'], 'Procedures', 76],
  ['Hot start: how far is the throttle opened?', '½ inch', ['¼ inch', 'Fully open', 'Closed'], 'Procedures', 77],
  ['If the engine does not start within 10 seconds…', 'Prime and repeat the starting procedure', ['Keep cranking for 30 s', 'Pump the throttle fully', 'Shut off the battery'], 'Procedures', 76],
  ['Idle RPM after start?', '800-1,200 RPM', ['500-700 RPM', '1,500-2,000 RPM', '2,000 RPM'], 'Procedures', 76],
  ['Ground check power setting and maximum magneto drop?', '2,000 RPM; 175 RPM', ['1,500 RPM; 100 RPM', '2,500 RPM; 50 RPM', '2,000 RPM; 300 RPM'], 'Procedures', 77],
  ['Normal take-off: accelerate to…', '40-55 KIAS then rotate', ['60-70 KIAS', '79 KIAS', '30 KIAS'], 'Procedures', 78],
  ['Short-field take-off flap setting and speed?', '25° (second notch), 52 KIAS', ['10°, 63 KIAS', '40°, 52 KIAS', '0°, 79 KIAS'], 'Procedures', 78],
  ['Normal descent: RPM and airspeed?', '2,000 RPM, 100 KIAS', ['2,400 RPM, 120 KIAS', '1,500 RPM, 79 KIAS', '2,700 RPM, 126 KIAS'], 'Procedures', 79],
  ['How often should engine power be applied in a power-off descent?', 'Every 1,500 ft', ['Every 500 ft', 'Every 5,000 ft', 'Never'], 'Procedures', 79],
  ['Maximum normal cruising power?', '75% of rated horsepower', ['65%', '85%', '100%'], 'Procedures', 79],
  ['Engine failure in flight (altitude permitting): first fuel action?', 'Switch to fullest tank, fuel pump ON, mixture RICH, carb heat ON', ['Mixture IDLE CUT-OFF', 'Fuel selector OFF', 'Carb heat OFF'], 'Emergency', 82],
  ['Engine fire in flight: first action?', 'Fuel selector OFF', ['Fuel pump ON', 'Mixture FULL RICH', 'Carb heat ON'], 'Emergency', 82],
  ['Electrical fire: actions?', 'BATT MASTR OFF, ALTR OFF, cabin heat OFF, land ASAP', ['Avionics ON', 'Reset all breakers', 'Pitot heat ON'], 'Emergency', 82],
  ['Spin recovery rudder action?', 'Hold opposite direction of rotation', ['Full pro-spin rudder', 'Centralise first', 'Full flaps'], 'Emergency', 84],
  ['Airspeed indicating system failure: first action?', 'Pitot heat ON', ['Flaps 40°', 'Mixture lean', 'Carb heat ON'], 'Emergency', 84],
  ['Icing: is flight into known icing permitted?', 'No, prohibited', ['Yes with pitot heat', 'Yes below 5,000 ft', 'Yes with carb heat'], 'Emergency', 84],
  ['Which transponder code means emergency?', '7700', ['7600', '7500', '0000'], 'Avionics', 26],
  ['Which transponder code means communications failure?', '7600', ['7700', '7500', '1200'], 'Avionics', 26],
  ['Which axis does the Century 21 autopilot control?', 'Roll only (no pitch)', ['Pitch only', 'Roll and pitch', 'Yaw only'], 'Avionics', 35],
  ['Rudder trim clockwise gives…', 'Nose-right trim', ['Nose-left trim', 'Nose-up trim', 'Nose-down trim'], 'Systems', 14],
  ['Elevator trim wheel forward gives…', 'Nose-down trim', ['Nose-up trim', 'Nose-right trim', 'Nose-left trim'], 'Systems', 13],
];
