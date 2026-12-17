# Emilio — Training Framework Draft
**2026-12-16 · Decisions applied in v0.54.1 (Utah tempo; Barrancas off entirely) · Sources: `strava-audit-2026-12-16.md`, `strava-p0-src` (README + project-state; `ajuste.js` and activity JSON are not in that snapshot), `strava-analysis-src/assets/notas.js`**

## Diagnosis in one line
Fitness is progressing; execution is the limiter. Speed (5K 23:44) is ahead of run endurance (15K 6:02/km, Riegel exponent ≈1.21 vs normal 1.06–1.08), and easy days keep becoming medium days (14 Dec: 5:06/km vs prescribed 6:45–7:15; 16 Dec: 10.01 km vs 7 planned, reps fading). The framework therefore caps easy days and total quality first, and builds long-run durability second. Nothing else needs to get harder.

## 1. A-goal hierarchy (Utah/Barrancas decided by Emilio, 2026-12-16; no entry assumed for other events)
One A-goal per block. Everything else is B (complete, don't peak), C (fun/test), or maintenance. Entry/registration status for every event below is **unconfirmed in the sources** — this hierarchy does not invent one.

| Block | A-goal | B / C | Maintenance only |
|---|---|---|---|
| 17 Dec–6 Jan | **Finish the 365-day streak healthy** (day ~345 on 16 Dec; 1.6 km floor). Process goal, not performance. | Utah tempo Mon 21 Dec — **the trip's quality session (decided; no Utah long)** | Waist, V-taper, pull-ups, FTP, 5K sub-23 |
| 7–17 Jan | **None. Barrancas is off entirely (decided 16 Dec — not B, not an event, no countdown).** 14–17 Jan = normal base/recovery week at home. | Candelaria test 23 Jan as C/easy, or skipped if legs aren't back; 5K Bomberos 17 Jan optional inside the easy long | Strength 1–2×, easy volume |
| 17 Jan–14 Mar | **Base/durability block** (this 12-week framework): long run 9→16 km, easy discipline | One 5K/10K test late Feb–early Mar, fresh, to set paces | Bike Z2 support, pull-ups, waist (slow) |
| 15 Mar–30 May | **Medio Maratón de Cobán, 30 May** (already in plan as `MEDIO`, 9 Feb–29 May — start it, don't stack it on base) | 10K test 25 Apr as pace gate | Bike, strength, V-taper |
| Jun–Sep | **Challenge Cobán, 5 Sep** (trail-specific build after HM recovery) | Cantel (humility reference, his words) | 5K speed touches |
| Oct–Nov | 50K decision on 12 Sep with the 4 readiness tests already in the repo (UTG vs UTAM — not decided, don't decide now) | — | — |

Explicitly **not** A-goals this year: 5K sub-23 (a by-product test, not a block), FTP number (no power meter; Strava watts are estimated ≈190–230 W), waist 94→85 cm and V-taper/pull-ups (slow background, never at the cost of fueling or quality days), 3 quality sessions/week (dropped to 2 total — see §3).

## 2. Paces from evidence (not from tables alone)
Anchors: 5K **23:44** (5 Dec, 4:45/km, splits 4:14/4:44/4:56/4:59/4:48, after a 32 km bike + loaded vest — fresh potential estimated 23:03–23:30, a range not a mark); 5K 23:56 (20 Nov, VDOT ≈40.2, nominal threshold ≈5:04/km); 15K **1:30:28 moving, 6:02/km** (22 Nov, after MTB that morning); easy-high observed 6:15/km @ HR 137; 16 Dec threshold reps at 5:15–5:25 **not sustained** when fatigued. Normal-Riegel from 23:44 predicts HM ≈1:49–1:52 — his actual exponent predicts ≈2:15, matching the site's 2:10–2:17 forecast. **Trust the exponent, not the table.** The plan's HM pace 5:40–5:50/km (≈2:00–2:03) is a target to earn at the 25 Apr 10K gate, not a current training pace.

| Session | Pace now | Ceiling (never faster) | Effort cue |
|---|---|---|---|
| Easy / streak floor | 6:45–7:30/km | **6:30/km** | Full sentences; nose-breathing possible |
| Long run | 6:50–7:30/km | 6:40/km | Conversational throughout; last 10 min may reach 6:30 only if planned |
| Steady / HM-pace segments | 5:55–6:15/km | 5:50/km | Short phrases; only inside long runs from Feb |
| Threshold / cruise intervals | **5:20–5:35/km** to start | **5:15/km** | RPE 7/10, 2–3-word phrases; progress toward 5:10–5:20 only when reps are even, fresh |
| 5K-pace reps (400–800 m) | 4:50–5:05/km | 4:45/km | RPE 8, form first; full recoveries |
| Strides | Fast-relaxed, 15–20 s | — | 90% speed, never a sprint |
| Bike Z2 / torque climbs | No watts (estimated only) | RPE 5–6; torque 50–60 rpm seated | Talk test; HR is a sanity check only — wrist HR in cold has frozen (121 bpm in a max 5K) and cadence-locked (173 ≈ cadence 167) |

HRmax 207 is provisional (MTB peak) and wrist HR is unreliable in cold, so **RPE + talk test + pace ceiling govern; HR never overrides them.**

## 3. Weekly structure
**Two quality sessions per week total, across all sports** (not per sport). One long session (run *or* bike emphasis, alternating). Until 6 Jan the streak floor (1.6 km) replaces rest days; after 6 Jan, one true rest day weekly.

Template (post-streak, Retalhuleu/HM base; Charlotte version swaps weights→bodyweight K and moves quality to midday in cold):
- **Mon** — Rest or streak floor + prevention 12 min (lumbar/hip) + pull-up microdose
- **Tue** — **Q1 run:** threshold/cruise intervals *or* hills (alternate weeks)
- **Wed** — Easy 30–45 min + Strength A (legs/unilateral) 
- **Thu** — Bike Z2 45–75 min (occasional torque climbs as general mountain strength) or easy run; balance 10 min
- **Fri** — Easy 30–40 min + Strength B (upper/pull) — *or* Q2 if Tue was hills and legs are green
- **Sat** — Long bike (Barrancas/base weeks) **or** easy + strides (HM weeks)
- **Sun** — **Long run** (HM weeks) **or** 45–60 min easy (long-bike weeks)

Rules: never two hard days back-to-back; long bike + long run never the same weekend at full size; Q2 (5K reps or bike 3×8) only in weeks with no race/travel and only if Q1 executed evenly. In Charlotte cold, no hard weekday bike outdoors (existing `FRIO` logic) — quality goes to the warmest window.

## 4. Ceilings (the core fix)
- **Easy ceiling:** faster than 6:30/km on an easy/floor day = violation, however good it feels. The 5:06/km "easy" is what killed the 16 Dec quality.
- **Volume ceiling:** session cap is a cap — finishing >110% of planned km/minutes scores *worse*, not better (16 Dec: +43%). Weekly run volume grows ≤10%, and only after a green week (§8).
- **Quality ceiling:** threshold never faster than 5:15/km until reps are even at 5:20; first rep deliberately slowest. If rep 2 is slower than rep 1 at same RPE, session ends — quality is evenness, not survival.
- **Hard-day ceiling:** max 2/week, counted across run+bike+strength-heavy. A hard bike day *is* a quality day (15 Dec's 90 min bike is why quality moved).
- **Long-run ceiling:** ≤35% of weekly run km; grows ≤1.5 km/week, every 4th week cut 30%.
- **Deficit ceiling:** no calorie deficit in event weeks, HM peak/taper, or any week with 2 quality + long. Waist moves in base weeks only, protein ≈2.0 g/kg (existing target), fuel 30–60 g/h on anything >75 min. Audit flagged deficit+build (RED-S monitor): unexplained fatigue, libido/mood drop, or repeated illness = deficit ends.

## 5. Utah, 18–22 Dec (travel, ~1,300 m, cold, work/party)
**Decided by Emilio (16 Dec): tempo, not long.** The Sun 20 long is removed (short easy instead); Mon 21 tempo is the trip's quality session.
- **Thu 17** — Easy truly easy (6:45–7:15) + Strength K. This protects everything after.
- **Fri 18** — Travel. Streak floor before flying or on arrival; walking counts. No make-up volume.
- **Sat 19** — Easy explore 30–40 min, strides only if legs feel springy. Early night.
- **Sun 20** — **Short easy sightseeing, 5 km (4–6)**, 6:45–7:30 effort, ceiling 6:30/km. No long today — it was removed on purpose to protect the tempo.
- **Mon 21** — **Tempo (the quality session):** 1.5 km easy + strides + 2.5 km comfortable threshold at RPE 7 (expected 5:20–5:35/km at altitude, never chase 5:10) + 1 km easy, total ~5 km, before the cold front/office visit. Amber flags → cut to 2 × 6 min or easy 5 km, no guilt, no reschedule.
- **Tue 22** — Travel home. Streak floor only.
Altitude rule for the whole trip: prescribe by RPE/talk test, expect pace 15–30 s/km slower, hydrate more than feels necessary, dress for the start not the middle.

## 6. Barrancas, 16 Jan — OFF (decided 2026-12-16)
Emilio's decision: **Barrancas is off entirely — not an A-goal, not a B/completion ride, not an event in the plan, and no A/B countdown to it.** Applied in v0.54.1: removed from `EVENTOS` (`plan.js`, so the hero countdown moves to the next A/B event, Tecpanpana 6 Feb), from `DIAS_EVENTO`/`MTB_LARGAS` (`ajuste.js`), and from the 17 Jan conflict. The «Barrancas» guide tab stays as mountain/torque reference only, with no event attached. Rationale on record: 55 km / 2,250 m D+ at ~2,500 m, 3 days after returning to Guatemala (13 Jan), on December's reduced Charlotte bike volume — the November 100.5 km ride proved the engine, not current climbing durability at altitude.
- **14 Jan (Thu):** first day home — easy run 4 km + bike Z1–Z2 45 min, heat re-entry.
- **15 Jan (Fri):** normal base — easy 5 km + bike Z2 45 min + light strength B. No taper, no bike check for an event.
- **16 Jan (Sat):** normal Saturday base — MTB Z2 2 h, conversational, + streak mile. Not a test.
- **17 Jan (Sun):** easy long 9 km (8–10); 5K Bomberos optional *inside* that total, controlled; Travesía San Pablo only as a substitute, Z2. Pick at most one.
- **18–24 Jan:** base/re-entry continues; Candelaria 23 Jan as easy C-test only if legs are green, else skip. HM base builds from here without a recovery hole to climb out of.

## 7. Twelve-week progression (21 Dec–14 Mar)
Run volume anchored to actuals: ~30–32 km/week in December, longest recent run 7 km (10 km on 16 Dec). Deload = −30% volume, 1 quality max.

| Wk | Dates | Focus | Run km | Long run | Quality dose | Bike |
|---|---|---|---|---|---|---|
| 1 | 21–27 Dec | Utah tempo + re-entry | 22–26 | — (no Utah long; short easy Sun 20) | 1× tempo Mon 21 (decided) | —/easy spin |
| 2 | 28 Dec–3 Jan | Streak close, Charlotte | 28–32 | 9–10 | 1× cruise 3×6 min @5:25–5:35 | 1× Z2 60 |
| 3 | 4–10 Jan | **Streak ends 5–6 Jan** | 26–30 | 9 | 1× hills 6×45 s | 1× Z2 75–90 |
| 4 | 11–17 Jan | Travel home + **normal base/recovery (no Barrancas)** | 24–28 | 9 (Sun 17, easy) | None (re-entry) | Z2; Sat 16 MTB 2 h |
| 5 | 18–24 Jan | Base / re-entry Retalhuleu | 26–30 | 9–10 | Strides only | Easy Z2 ×2 |
| 6 | 25–31 Jan | Base 1 | 30–34 | 10–11 | Cruise 4×6 @5:20–5:30 | Z2 60–75 ×2 |
| 7 | 1–7 Feb | Base 1 | 32–36 | 11–12 | Hills 8×45 s + strides | Z2 + torque |
| 8 | 8–14 Feb | **Deload**; `MEDIO` block begins 9 Feb — merge, don't stack | 24–28 | 9 | 1× cruise 3×6 | Easy |
| 9 | 15–21 Feb | Base 2 | 34–38 | 12–13 | Cruise 3×8 @5:20–5:30 | Z2 ×2 |
| 10 | 22–28 Feb | Base 2 + **fresh 5K/10K test** (replaces Q1) | 34–38 | 13 | Test + strides | Z2 ×1–2 |
| 11 | 1–7 Mar | Base 2 | 36–40 | 14 | Cruise 4×8 or 5K reps 6×600 @4:55–5:05 | Z2 ×2 |
| 12 | 8–14 Mar | Consolidate, then HM-specific build | 32–36 | 15–16 (last 15 min steady 6:00–6:15 if green) | 1× cruise | Easy |

After 14 Mar the existing `MEDIO` progression (≈33→52 km/week, long 10→18 km, deloads, 10K gate 25 Apr) takes over — but re-anchor its start to actual March volume and its HM pace to the Feb/Mar test, not to 5:40–5:50 by default. Strength 2×/week throughout (1× in wks 4–5 and deloads); pull-up/V-taper microdoses Mon/Thu.

## 8. Form, cadence, strength
- **Cadence:** observed ≈162–165 easy, ≈172 in a hard 5K, 152 in a cold shuffle. Do **not** chase 180. Target +3–5% on quality only (≈168–175 at threshold) via shorter steps, not faster legs: cues "tall, quick off the ground, land under hips, arms drive back." Easy days: whatever cadence keeps pace under the ceiling.
- **Form work:** 2×/week, 6 min after warm-up — skipping low, heel kicks, A-march, 4×15 s progressive strides. Hills (30–45 s, walk down) are form training; stop the set when form breaks, not when the count ends.
- **Video protocol** (he already plans to send video): side + front, 20–30 s each, fresh vs last rep of a quality session, same shoes/pace/surface. Judge: overstride/braking, trunk collapse late, knee tracking, arm crossover. One cue at a time for 2 weeks.
- **Strength:** 2×30–40 min — unilateral leg (split squat/step-up), calf/soleus, hamstring (slider/Nordic eccentrics — left hamstring flagged 7 Dec), hip/glute, core; upper: pull progression + push. Prevention microdose (lumbar/hip 12 min, balance 10 min) stays, but as maintenance, not a third workout. Charlotte: bodyweight K version.
- **Pull-ups:** current max unknown (repo estimator is empty). Test once, fresh, after streak ends; then submaximal sets at 50–60% of max, Mon/Thu microdose + Strength B. No max attempts weekly, no pull work the day before quality if lats/grip affect form.

## 9. Compliance scoring (replaces volume-% that rewards overshoot)
Score each day 0–100, capped — overshoot can only subtract:
- **Completion (40):** planned dose done, capped at 100% of plan. Floor days: 1.6 km = full marks.
- **Ceiling discipline (30):** easy under 6:30/km, quality under pace ceiling, volume ≤110%. Each breach −10; >125% volume or easy >30 s/km under ceiling = day capped at 59 (amber) regardless of completion.
- **Quality execution (20, quality days; redistributed on easy days):** reps even (last within 3% of first), first rep slowest, recoveries jogged not stopped.
- **Recovery inputs (10):** sleep, RPE, pain logged (currently missing — add 3 taps: sleep h, RPE 1–10, pain 0–10 + location).
Weekly: **Green ≥85** → progress as planned. **Amber 70–84** → repeat week, no volume increase. **Red <70 or any stop-rule hit** → deload week, quality halved. Missed quality is **discarded, never made up** (existing replan rule — keep it). Hard-day counter displayed next to the score; 3 hard days in a week is red even if every session "succeeded."

## 10. Stop rules (non-negotiable, override streak and plan)
- **Stop the session:** sharp or localized pain, pain >3/10, pain that changes gait/stride, hamstring grab, knee swelling/giving way, toe/bone pain (Oct toe injury history), dizziness, chest pain, unusual breathlessness. Walk home; log it.
- **Downgrade quality → easy:** two of {poor sleep, resting RPE unusually high, soreness >48 h, easy warm-up pace >20 s/km slow at normal effort, illness above the neck}. One flag = shorten quality by a third.
- **No quality at all:** illness below the neck or fever, pain still present next morning above baseline, or quality aborted twice in 7 days → easy + strength-light until 2 consecutive green easy days.
- **In-session abort:** rep 2 slower than rep 1 at same RPE after a conservative start, form visibly breaks (trunk collapse, overstride he can't cue away), or cadence drops >5% rep-to-rep.
- **Streak exception clause (decide before 6 Jan, not during):** if a stop rule fires, the streak floor becomes a walk, and if walking hurts, the streak ends — 345+ days already prove the point; one day does not. Same logic after: rest days are training.
- **Escalate to medical review:** pain at rest/night, swelling that persists >48 h, recurrent hamstring/knee episodes, dizziness on effort (noted at Entre Senderos), or fatigue that doesn't lift after a deload week.

## Decisions
**Decided by Emilio, 2026-12-16 (applied v0.54.1):** Utah = tempo Mon 21, no long Sun 20. Barrancas = off entirely (not B), 14–17 Jan normal base/recovery.
Still open:
1. Cobán HM as the spring A-goal (hierarchy §1).
2. Easy ceiling 6:30/km + overshoot-penalizing score: accept, and should the site alarm on breach (audit decision D)?
3. Streak exception clause: walk-or-end if a stop rule fires before 6 Jan — agree now, in advance.
