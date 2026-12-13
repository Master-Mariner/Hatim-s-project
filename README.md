# PA-28-161 Warrior II — Flight Training Simulator

Interactive web trainer built on the *Just Flight PA-28-161 Warrior II Operations Manual (MSFS)*.
**Educational simulation only — not approved flight training, not for operating a real aircraft.**

## Run
```bash
python3 -m http.server 8080   # then open http://localhost:8080  (ES modules need http, not file://)
npm test                      # headless simulation + data regression test (node ≥ 18)
```
iPad/desktop browsers: Safari/Chrome. Voice uses the browser's Web Speech API and prefers a female en-GB voice.

## What is in it
| Area | File |
|---|---|
| Manual database (limits, checklists, instruments, systems, walkaround, 56 oral questions) with page refs | `js/data.js` |
| Engine / electrical / fuel / flight model (educational approximation) | `js/sim.js` |
| SVG instruments + interactive cockpit | `js/instruments.js`, `js/cockpit.js` |
| Checklist-item verifiers against cockpit state | `js/checks.js` |
| Procedural 3D aircraft, raycast hotspots | `js/aircraft3d.js` (Three.js r160 vendored) |
| English voice instructor (play/pause/resume/stop/repeat/speed/volume) | `js/voice.js` |
| Guided, Practice (+emergencies, report), Inspection, Checklists, Instruments, Systems, Limits, Oral exam, Progress, Search | `js/views.js` |

## Honesty notes
* Every aircraft value cites the manual page; gaps are shown as "Not documented in the supplied manual".
* The manual is an MSFS add-on guide, not the POH: no CG envelope chart, performance tables, walkaround defect criteria, go-around procedure.
* Radio tuning, VOR/ILS/ADF/GPS signals, autopilot, wind are **not simulated** (see the ⓘ panel in the app).
* Manual internal inconsistency kept and flagged: tank switching every 15 min (p.79) vs 30 min (p.69).
* The cockpit/aircraft artwork is original; the manual's screenshots are copyrighted and not reproduced.
