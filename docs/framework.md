# Emilio — Training Framework Draft
**2026-12-16 · Autoregulation semaphore added in v0.57.0 (§11, decided by Emilio 2026-12-17); science guardrails applied in v0.55.0; Utah tempo was replaced by adventure Sun 20 Dec + streak floor Mon 21 (Framework A); locked quality registry v0.63.0 (§15) + athlete framework v2/coach recalibration v0.64.0 (§16, decided by Emilio 2026-12-25); Barrancas off entirely · Sources: `strava-audit-2026-12-16.md`, `strava-p0-src` (README + project-state; `ajuste.js` and activity JSON are not in that snapshot), `strava-analysis-src/assets/notas.js`**

## Diagnosis in one line
Fitness is progressing; execution is the limiter. Speed (5K 23:44) is ahead of run endurance (15K 6:02/km, Riegel exponent ≈1.21 vs normal 1.06–1.08), and easy days keep becoming medium days (14 Dec: 5:06/km vs prescribed 6:45–7:15; 16 Dec: 10.01 km vs 7 planned, reps fading). The framework therefore caps easy days and total quality first, and builds long-run durability second. Nothing else needs to get harder.

## 1. A-goal hierarchy (Utah/Barrancas decided by Emilio, 2026-12-16; no entry assumed for other events)
One A-goal per block. Everything else is B (complete, don't peak), C (fun/test), or maintenance. Entry/registration status for every event below is **unconfirmed in the sources** — this hierarchy does not invent one.

| Block | A-goal | B / C | Maintenance only |
|---|---|---|---|
| 17 Dec–6 Jan | **Streak milestone 365 on 5 Jan, streak continues** (1.6 km floor, walk counts; recovery inside the streak). Process goal, not performance. | Utah adventure Sun 20 Dec (tempo replaced, not owed) + streak floor Mon 21 | Waist, V-taper, pull-ups, FTP, 5K sub-23 |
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
| Sub-threshold / cruise intervals | **5:30–5:35/km** to start; earn 5:20 only when reps are even and fresh | **5:20/km — no routine 5:15 allowance** | RPE 7/10, 2–3-word phrases; this is sub-threshold/HM-specific work, not LT2. Progress dose 20→35–40 min before pace |
| 5K-pace reps (400–800 m) | 4:50–5:05/km | 4:45/km | RPE 8, form first; full recoveries |
| Strides | Fast-relaxed, 15–20 s | — | 90% speed, never a sprint |
| Bike Z2 / torque climbs | No watts (estimated only) | RPE 5–6; torque 50–60 rpm seated | Talk test; HR is a sanity check only — wrist HR in cold has frozen (121 bpm in a max 5K) and cadence-locked (173 ≈ cadence 167) |

HRmax 207 is provisional (MTB peak) and wrist HR is unreliable in cold, so **RPE + talk test + pace ceiling govern; HR never overrides them.**

## 3. Weekly structure
> **SUPERSEDIDO por §15 (v0.63.0, 21 dic 2026)** en todo lo que contradiga el registro de calidad bloqueada: la calidad ya no se negocia, desplaza, recorta ni reprograma.

**Two differentiated quality sessions per week total, across all sports** (not per sport), capped at ~15–20% of training time: Q1 sub-threshold, Q2 rotating VO2/hills/HM-pace — never two copies of the same session, and in deep base 1 quality + strides is enough. One long session (run *or* bike emphasis, alternating); a long run with pace segments counts as a quality session (no hidden third). The streak floor (1.6 km, walk counts) is permanent: day 365 (5 Jan) is a milestone, not an exit; recovery = minimum/Z1 days + deload every 4th week (§16).

Template (post-streak, Retalhuleu/HM base; Charlotte version swaps weights→bodyweight K and moves quality to midday in cold):
- **Mon** — Rest or streak floor + prevention 12 min (lumbar/hip) + pull-up microdose
- **Tue** — **Q1 run:** sub-threshold/cruise intervals (5:30–5:35 to start, ceiling 5:20)
- **Wed** — Easy 30–45 min + Strength A (legs/unilateral) 
- **Thu** — Bike Z2 45–75 min (occasional torque climbs as general mountain strength) or easy run; balance 10 min
- **Fri** — Easy 30–40 min + Strength B (upper/pull) — *or* Q2 rotating (VO2 reps, hills from Feb, or HM-pace) only if legs are green and the long run stays easy
- **Sat** — Long bike (Barrancas/base weeks) **or** easy + strides (HM weeks)
- **Sun** — **Long run** (HM weeks) **or** 45–60 min easy (long-bike weeks)

Rules: never two hard days back-to-back; long bike + long run never the same weekend at full size; Q2 (5K reps or bike 3×8) only in weeks with no race/travel and only if Q1 executed evenly. In Charlotte cold, no hard weekday bike outdoors (existing `FRIO` logic) — quality goes to the warmest window.

## 4. Ceilings (the core fix)
> **SUPERSEDIDO por §15 (v0.63.0, 21 dic 2026)** en todo lo que contradiga el registro de calidad bloqueada: la calidad ya no se negocia, desplaza, recorta ni reprograma.

- **Easy ceiling:** faster than 6:30/km on an easy/floor day = violation, however good it feels. The 5:06/km "easy" is what killed the 16 Dec quality.
- **Volume price (proportional, §16):** overshoot is priced by minutes over plan × intensity gap × proximity to locked quality, with an irrelevance floor; compensation comes only from future adventure/extras, never locked quality/long. Missed quality is discarded, never made up. No weekly 10% myth: progress only after a green week (§9).
- **Quality ceiling:** sub-threshold never faster than 5:20/km, and the old routine 5:15 allowance is removed. Start 5:30–5:35, first rep deliberately slowest; earn 5:20 only with even reps, fresh. If rep 2 is slower than rep 1 at same RPE, session ends — quality is evenness, not survival. Re-anchor paces with a fresh Jan/Feb 30-min TT or 10K (5K and 15K anchors conflict).
- **Hard-day ceiling:** max 2/week, counted across run+bike+strength-heavy. A hard bike day *is* a quality day (15 Dec's 90 min bike is why quality moved).
- **Long-run ceiling:** ≤35% of weekly run km and **never >10% above the longest run of the prior 30 days** (single-run spike rule, Frandsen 2025) — that replaces any 10%-per-week rule. Peak 18–20 km, 2–3 times, every 4th week cut ~30%.
- **Deficit ceiling:** no calorie deficit in event weeks, HM peak/taper, or any week with 2 quality + long. Waist moves in base weeks only, protein ≈2.0 g/kg (existing target), fuel 30–60 g/h on anything >75 min. Audit flagged deficit+build (RED-S monitor): unexplained fatigue, libido/mood drop, or repeated illness = deficit ends.

## 5. Utah, 18–22 Dec (travel, ~1,300 m, cold, work/party)
**Decided by Emilio (16 Dec): tempo, not long. Moved 17 Dec: tempo Sun 20 (dry, ~55 °F), easy Mon 21 (Bonjou founding opening + rain/snow front).** No Utah long.
- **Thu 17** — Easy truly easy (6:45–7:15) + Strength K. This protects everything after.
- **Fri 18** — Travel. Streak floor before flying or on arrival; walking counts. No make-up volume.
- **Sat 19** — Easy explore 30–40 min, strides only if legs feel springy. Early night.
- **Sun 20** — **Adventure (tempo replaced, not owed):** streak run behind the Oval + Lodestone XC/canal bike. Judged as adventure, not quality.
- **Mon 21** — **Streak floor 1.6–2.5 km easy** in snow; Mason lunch, Vox tour, Nathan dinner, Bonjou founding opening.
- **Tue 22** — Travel home. Streak floor only.
Altitude rule for the whole trip: prescribe by RPE/talk test, expect pace ~8–12 s/km slower for the same effort, hydrate more than feels necessary, dress for the start not the middle. The Utah tempo is **exempt from pace compliance** (effort-graded only), and no quality session is scheduled immediately on return (22–23 Dec easy).

## 6. Barrancas, 16 Jan — OFF (decided 2026-12-16)
Emilio's decision: **Barrancas is off entirely — not an A-goal, not a B/completion ride, not an event in the plan, and no A/B countdown to it.** Applied in v0.54.1: removed from `EVENTOS` (`plan.js`, so the hero countdown moves to the next A/B event, Tecpanpana 6 Feb), from `DIAS_EVENTO`/`MTB_LARGAS` (`ajuste.js`), and from the 17 Jan conflict. The «Barrancas» guide tab stays as mountain/torque reference only, with no event attached. Rationale on record: 55 km / 2,250 m D+ at ~2,500 m, 3 days after returning to Guatemala (13 Jan), on December's reduced Charlotte bike volume — the November 100.5 km ride proved the engine, not current climbing durability at altitude.
- **14 Jan (Thu):** first day home — easy run 4 km + bike Z1–Z2 45 min, heat re-entry.
- **15 Jan (Fri):** normal base — easy 5 km + bike Z2 45 min + light strength B. No taper, no bike check for an event.
- **16 Jan (Sat):** normal Saturday base — MTB Z2 2 h, conversational, + streak mile. Not a test.
- **17 Jan (Sun):** easy long 9 km (8–10); 5K Bomberos optional *inside* that total, controlled; Travesía San Pablo only as a substitute, Z2. Pick at most one.
- **18–24 Jan:** base/re-entry continues; Candelaria 23 Jan as easy C-test only if legs are green, else skip. HM base builds from here without a recovery hole to climb out of.

## 7. Twelve-week progression (21 Dec–14 Mar)
> **SUPERSEDIDO por §15 (v0.63.0, 21 dic 2026)** en todo lo que contradiga el registro de calidad bloqueada: la calidad ya no se negocia, desplaza, recorta ni reprograma.

Run volume anchored to actuals: ~30–32 km/week in December, longest recent run 7 km (10 km on 16 Dec). Deload = −30% volume, 1 quality max.

| Wk | Dates | Focus | Run km | Long run | Quality dose | Bike |
|---|---|---|---|---|---|---|
| 1 | 21–27 Dec | Utah easy Mon + re-entry (tempo was Sun 20) | 22–26 | — (no Utah long) | Tempo Sun 20 (done in trip week) | —/easy spin |
| 2 | 28 Dec–3 Jan | Streak close, Charlotte | 28–32 | 9–10 | 1× cruise 3×6 min @5:25–5:35 | 1× Z2 60 |
| 3 | 4–10 Jan | **Streak milestone 365 on 5 Jan; streak continues** | 26–30 | 9 | 1× hills 6×45 s | 1× Z2 75–90 |
| 4 | 11–17 Jan | Travel home + **normal base/recovery (no Barrancas)** | 24–28 | 9 (Sun 17, easy) | None (re-entry) | Z2; Sat 16 MTB 2 h |
| 5 | 18–24 Jan | Base / re-entry Retalhuleu | 26–30 | 9–10 | Strides only | Easy Z2 ×2 |
| 6 | 25–31 Jan | Base 1 | 30–34 | 10–11 | Cruise 4×6 @5:20–5:30 | Z2 60–75 ×2 |
| 7 | 1–7 Feb | Base 1 | 32–36 | 11–12 | Hills 8×45 s + strides | Z2 + torque |
| 8 | 8–14 Feb | **Deload**; `MEDIO` block begins 9 Feb — merge, don't stack | 24–28 | 9 | 1× cruise 3×6 | Easy |
| 9 | 15–21 Feb | Base 2 | 34–38 | 12–13 | Cruise 3×8 @5:20–5:30 | Z2 ×2 |
| 10 | 22–28 Feb | Base 2 + **fresh 5K/10K test** (replaces Q1) | 34–38 | 13 | Test + strides | Z2 ×1–2 |
| 11 | 1–7 Mar | Base 2 | 36–40 | 14 | Cruise 4×8 or 5K reps 6×600 @4:55–5:05 | Z2 ×2 |
| 12 | 8–14 Mar | Consolidate, then HM-specific build | 32–36 | 15–16 (last 15 min steady 6:00–6:15 if green) | 1× cruise | Easy |

After 14 Mar the existing `MEDIO` progression takes over, re-anchored: sub-threshold sessions at 5:30–5:35 earning 5:20 (ceiling, no 5:15), Q2 rotating VO2/HM-pace, **hills and controlled downhill reintroduced from February** for Cobán (~1,326 m, ~300 m gain — Barrancas off now is not a permanent hill ban), long run under the single-run +10%-vs-prior-30-days rule, peak 18–20 km 2–3×. **Taper written now:** final 10–14 days volume −41–60% with intensity maintained (Bosquet/Wang ≈3%); strength drops to 1× maintenance. HM pace comes from the Feb/Mar re-anchor test and the 25 Apr 10K gate, not 5:40–5:50 by default. Strength 2×/week throughout (1× in wks 4–5, deloads and taper); pull-up/V-taper microdoses Mon/Thu.

## 8. Form, cadence, strength
- **Cadence:** observed ≈162–165 easy, ≈172 in a hard 5K, 152 in a cold shuffle. **No 180 target — removed.** Only if overstriding/knee symptoms show on video, nudge +~5% (≈170) on quality via shorter steps, not faster legs: cues "tall, quick off the ground, land under hips, arms drive back." Easy days: whatever cadence keeps pace under the ceiling.
- **Form work:** 2×/week, 6 min after warm-up — skipping low, heel kicks, A-march, 4×15 s progressive strides. Hills (30–45 s, walk down) are form training; stop the set when form breaks, not when the count ends.
- **Video protocol** (he already plans to send video): side + front, 20–30 s each, fresh vs last rep of a quality session, same shoes/pace/surface. Judge: overstride/braking, trunk collapse late, knee tracking, arm crossover. One cue at a time for 2 weeks.
- **Strength (a must, 2×30–45 min, ≥10–12 weeks; 1× maintenance in taper):** progressively heavy simple lifts — trap-bar/leg press, split squat/step-up, hip thrust, RDL pattern, calf/soleus — weeks 1–4 technique at RPE 6–7, then 3–4×3–6 at **RPE 7–8.5, never 1RM or failure** while form is sketchy and the lumbar is flagged; no heavy back squat/deadlift or loaded flexion/rotation until form is verified on video. Low-dose plyo only after 4–6 pain-free weeks. Trunk endurance (McGill Big 3 / dead bug / carries), hamstring slider/Nordic eccentrics (left hamstring flagged 7 Dec), pull progression + push. Evidence sells performance/capacity (running economy +2–8%, 5–10K TT +2–4%), not proven injury prevention in runners. **Hard days hard:** lift after quality/long (≥6 h later if split), never heavy the day before a key run, novel eccentrics ≥48 h from quality. Prevention microdose (lumbar/hip 12 min, balance 10 min) stays as maintenance, not a third workout. Charlotte: bodyweight K version.
- **Pull-ups:** current max unknown (repo estimator is empty). Test once, fresh, on a minimum/Z1 day; then submaximal sets at 50–60% of max, Mon/Thu microdose + Strength B. No max attempts weekly, no pull work the day before quality if lats/grip affect form.

## 9. Compliance scoring (proportional price, not punishment)
> **SUPERSEDIDO por §15 (v0.63.0, 21 dic 2026)** en todo lo que contradiga el registro de calidad bloqueada: la calidad ya no se negocia, desplaza, recorta ni reprograma.

Score each day 0–100, capped. Overshoot does **not** subtract points or downgrade the day; it books a proportional price (§16) compensated only from future adventure/extras. No make-ups, no pace-only grading (Utah tempo and heat/hills/altitude are effort-graded):
- **Completion (40):** planned dose done, capped at 100% of plan. Floor days: 1.6 km = full marks.
- **Ceiling discipline (30):** easy under 6:30/km (ceiling, never a target — talk test/RPE yield to heat, hills, altitude), sub-threshold under the 5:20 ceiling, volume within plan. A material breach books the proportional price (above) and flags the week amber for progression purposes; it does not cap or punish the day's score.
- **Quality execution (20, quality days; redistributed on easy days):** reps even (last within 3% of first), first rep slowest, recoveries jogged not stopped.
- **Recovery inputs (10):** sleep, RPE, pain logged (currently missing — add 3 taps: sleep h, RPE 1–10, pain 0–10 + location).
Weekly: **Green ≥85** → progress as planned. **Amber 70–84** → repeat week, no volume increase. **Red <70 or any stop-rule hit** → deload week, quality halved. Missed quality is **discarded, never made up** (existing replan rule — keep it). Hard-day counter displayed next to the score; 3 hard days in a week is red even if every session "succeeded."

## 10. Stop rules (non-negotiable, override streak and plan)
> **SUPERSEDIDO por §15 (v0.63.0, 21 dic 2026)** en todo lo que contradiga el registro de calidad bloqueada: la calidad ya no se negocia, desplaza, recorta ni reprograma.

- **Stop the session:** sharp or localized pain, pain >3/10, pain that changes gait/stride, hamstring grab, knee swelling/giving way, toe/bone pain (Oct toe injury history), dizziness, chest pain, unusual breathlessness. Walk home; log it.
- **Downgrade quality → easy:** two of {poor sleep, resting RPE unusually high, soreness >48 h, easy warm-up pace >20 s/km slow at normal effort, illness above the neck}. One flag = shorten quality by a third.
- **No quality at all:** illness below the neck or fever, pain still present next morning above baseline, or quality aborted twice in 7 days → easy + strength-light until 2 consecutive green easy days.
- **In-session abort:** rep 2 slower than rep 1 at same RPE after a conservative start, form visibly breaks (trunk collapse, overstride he can't cue away), or cadence drops >5% rep-to-rep.
- **Streak continues (decided 25 Dec 2026):** day 365 (5 Jan 2027) is a milestone, not an exit. The 1.6 km floor can always be walked; recovery lives inside the streak (minimum/Z1 days, deload every 4th week). Only a narrow medical flag cancels intensity.
- **Escalate to medical review:** pain at rest/night, swelling that persists >48 h, recurrent hamstring/knee episodes, dizziness on effort (noted at Entre Senderos), or fatigue that doesn't lift after a deload week.

## Decisions
**Decided by Emilio, 2026-12-16 (applied v0.54.1), moved 2026-12-17 (v0.55.2):** Utah = tempo Sun 20 (dry), easy Mon 21 (founding/rain-snow), no long. Barrancas = off entirely (not B), 14–17 Jan normal base/recovery.
Still open:
1. Cobán HM as the spring A-goal (hierarchy §1).
2. ~~Easy ceiling + overshoot score~~ — proportional price in v0.64.0 (§16), not punishment.
3. ~~Streak exception~~ — superseded 25 Dec 2026: streak continues past 365 (§16).

## 11. Autorregulación: el semáforo (decidido por Emilio, 2026-12-17)
> **SUPERSEDIDO por §15 (v0.63.0, 21 dic 2026)** en todo lo que contradiga el registro de calidad bloqueada: la calidad ya no se negocia, desplaza, recorta ni reprograma.


Los élite no entrenan duro todos los días: ~80 % de su volumen es zona 1–2 de verdad
fácil para ellos, y los días duros son duros *porque* los fáciles fueron fáciles. Lo que
sí copiamos no es su carga (10–15 años de base, genética, dormir 10 h, fisio y cero
oficina), es su precisión: **entrenar exacto cada día**. Emilio tiene durabilidad probada
(racha día 346/365 el 17 dic), así que los frenos de este marco no se quitan: se
**autorregulan**. Ningún techo cambia (fácil 6:30/km, sub-umbral 5:20/km, pasarse =
sobregasto de presupuesto, fuerza 2× pesada simple, largo +10 % sobre el mayor de 30 días, racha
que sigue tras el hito 365). Lo que cambia es quién decide la dosis del día: el cuerpo de
esa mañana, con reglas escritas antes de salir.

### El chequeo de la mañana (<1 min, antes de mirar el plan)
Cinco señales: **sueño** (¿dormí bien?), **piernas** (prueba de la escalera: ¿subo ligero o
arrastrando?), **dolor** (¿algo que cambie la zancada?), **pulso en reposo** si lo conoces
(¿en tu rango normal o claramente arriba?) y **ánimo** (¿quiero salir o me arrastro?).
Si dudas entre dos colores, es el más bajo. **Por defecto, amarillo.**

### Los tres colores
- **🟢 VERDE — dormí bien, piernas frescas, sin dolor, pulso en reposo normal.** El plan
  es el **mínimo**, no el máximo: se ejecuta completo y se puede añadir **un** ítem del
  menú extra (abajo). Verde nunca autoriza romper un techo: el extra es dosis, no ritmo.
- **🟡 AMARILLO — algo de fatiga, sueño regular, piernas pesadas.** El plan **tal cual**,
  techos intactos, sin extra y sin recortes por capricho. Es el día normal de un atleta
  que progresa: la mayoría de los días son amarillos y está bien.
- **🔴 ROJO — dolor que altera la zancada, enfermedad, pulso en reposo claramente
  elevado, mareo.** Mínimo de la racha (1,6 km muy suave, caminando vale), sin intensidad;
  no se negocia, ni Pogačar lo negocia. La calidad o el largo de ese día se
  **cancela o se mueve** a un día suave sin dos duros seguidos — nunca se «recupera»
  apilándolo mañana. Las reglas de parada de §10 siguen mandando sobre todo esto.

### Menú extra (sólo verde, UN ítem por día)
- **Día fácil/recuperación:** elige una — +20–30 min zona 2 (bajo el techo 6:30/km),
  4–6 rectas de 15 s sueltas, o un bloque extra de fuerza/movilidad. No las tres.
- **Día de calidad:** primero las repeticiones como están escritas. Extra = +1 repetición
  **sólo si** la última mantuvo ritmo, forma y pulso controlado; si no, rectas suaves o
  +10 min de vuelta a la calma. Subir el ritmo sobre el techo nunca es el extra.
- **Día largo:** +10 % de distancia como máximo (la regla de §4 manda), todo fácil — o
  últimos 10 min steady (no sub-umbral) si la forma aguanta. Una cosa o la otra.
- **Bici/fuerza:** +15–20 min de rodaje fácil Z1–Z2, o una serie extra de fuerza con el
  mismo tope de RPE (7–8,5). Una cosa, no las dos.
- **Víspera de calidad o largo:** extra = sólo volumen zona 2. Nada de rectas ni fuerza
  pesada: el extra de hoy no puede robar la sesión de mañana.
- **Viaje:** extra = sólo volumen fácil Z1–Z2 (paseo, rodaje suave); nada de intensidad.
  El día de calidad en viaje/altura (tempo de Utah) no tiene extra: verde = ejecutarlo
  perfecto.
- **Semana de carrera / taper:** sin menú extra. Verde significa ejecutar el plan
  perfecto; la forma ya está hecha y sólo se puede estropear.

### Ganarse la carga (la regla que lo gobierna todo)
El extra se gana con datos, no con sensaciones sueltas:
- Si **dos semanas seguidas** llegas verde a las calidades **y** las ejecutas completas
  sin apagarte (última repetición pareja a la primera), la carga base sube un escalón:
  +1 repetición en la calidad principal **o** +5–10 % de volumen semanal fácil — un
  escalón, no los dos, y se revisa a las dos semanas.
- Si una calidad **se apaga**, el semáforo estaba mal calibrado: el próximo día parecido
  entra por defecto en **amarillo** y el menú extra se cierra esa semana. No es castigo:
  es calibración.
- **Tolerar ≠ absorber.** Completar una carga no prueba que el cuerpo la convirtió en
  forma; la prueba es la siguiente calidad ejecutada entera.

### Calibración honesta: el ejemplo del 14–17 dic
14 dic: «fácil» a 5:06/km. 15 dic: 90 min de bici que se comieron la calidad. 16 dic: la
calidad (3 × 6 min a 5:15–5:25) se apagó tras el km 4 y salió con +43 % de volumen.
17 dic: recovery a 5:55/km contra un techo de 6:30. Eso fue un **amarillo leído como
verde** cuatro días seguidos: el cuerpo toleró todo, pero pagó la única sesión que
importaba. Con el semáforo, el 14 en amarillo habría sido fácil de verdad, el 15 bici
suave corta, y el 16 la calidad habría salido entera — que es exactamente como entrena
un élite: exacto, no máximo.

En la portada (Hoy) el semáforo se marca cada mañana y queda guardado por fecha en el
navegador; la guía del día (menú extra, plan tal cual o mínimo de racha) sale de ahí y
del tipo de sesión escrita. La sección de coaching de Sesión del día lo cita cuando
existe: verde con techo roto = extra no ganado.

## Coaching por actividad

La sección «Tu coach» de Sesión del día aplica este marco actividad a actividad (techos, sobregasto de presupuesto, versión al pie de la letra). Reglas de generación, avatar y voz: ver `docs/coaching.md`.

## 12. Framework A: coach pone precio, yo elijo reto (decidido por Emilio, 2026-12-20)
> **SUPERSEDIDO por §15 (v0.63.0, 21 dic 2026)** en todo lo que contradiga el registro de calidad bloqueada: la calidad ya no se negocia, desplaza, recorta ni reprograma.


Emilio eligió la opción A tras el reanálisis de todo 2026: su motor es volumen bajo en
intensidad + consistencia diaria; su modo de fallo probado no es la dosis total, es el
**impacto de carrera que salta** y la **intensidad no planificada junto a la calidad**.
Por eso el coach ya no prohíbe por umbrales genéricos: **pone precio en fichas y Emilio
elige el reto**. Esfuerzo máximo = máximo que puedes repetir, absorber y volver a atacar.

### Tipos de día y versiones
Cada mañana se declara **Entrenamiento / Aventura / Mantenimiento** junto al semáforo
cuerpo × ganas (Atacar/Ejecutar/Explorar/Proteger). Se juzga contra la intención
declarada; una re-etiqueta retroactiva por semana. La carga siempre se cobra: la etiqueta
cambia el veredicto, no la fisiología. Cada día ofrece **A reto / B sólida / C protectora**.
Aventura se juzga por objetivo, exploración, seguridad sin drops, reserva al volver,
disfrute y costo justificado.

### Presupuesto: 3 fichas/semana
Firma/calidad/largo/aventura grande = **1**; aventura media, fuerza pesada o complicación
menor = **0,5**; fácil/mantenimiento = 0. Sobregasto permitido si fue elegido sabiendo el
precio; el sobregasto se compensa bajando la próxima semana flexible o convirtiendo un reto en
mantenimiento, elección de Emilio al gastar. Recarga: fácil bajo techo, sueño, fuerza.
Vocabulario: **sobregasto/presupuesto** (sin vocabulario de cargo moral), techo → zona que hace la sesión repetible,
descanso → recarga, te pasaste → elegiste versión grande, cuesta X.

### Guardarraíles que sí mandan
- Sin tope genérico a bici Z1 ni a bici back-to-back; manda la respuesta 48 h
  (semáforo + ritmo fácil/EF). Esfuerzo ≥250 en bici → calidad a 48–72 h si verde;
  ≥500 o ≥7 h → 3–5 días suprimidos, sin calidad dentro.
- Impacto de carrera racionado: largo ≥12–15 km o 2 días ≥20 km corriendo → 2–3 días
  cortos; largo +10 % se mantiene (exposición baja, costo probado 6 sep).
- Fácil 6:30 es mediana objetivo y regla de colocación: nada rápido 48 h antes/después
  de calidad. Sub-umbral por temperatura, techo 5:20, se gana por parejas.
- Fuerza 2×/semana protegida y registrada; semana sin 2× no puntúa verde global.

### Sesión firma: repetibilidad, no heroísmo
N×6 plan-anchored, hoy 3×6 → 4 → 5 tras 2–3 sesiones **repetibles** (última rep ≤
primera +3 s/km, bajo techo, veredicto provisional 48 h). Verde no compra rep extra.
Sin estimación de lactato desde FC/ritmo; sin dobles. Rep pace no se inventa desde
splits por km. «No se desbloquea por aguantar. Se desbloquea por repetir parejo.»

### Banderas duras (lista completa, absolutas)
Dolor >3/10 agudo o que altera zancada, pecho/mareo/falta de aire, fiebre bajo el cuello,
calidad que se apaga 2×, fácil rápido con RPE subiendo, sueño roto 2 noches, agujetas
>48 h, pulso reposo elevado, presupuesto negativo 2 semanas. Todo lo demás: elección de
Emilio con precio mostrado. Amarillo+Atacar → complicación barata ruta/técnica;
Rojo+Atacar → aventura caminando/foto/movilidad, nunca intensidad.

### Utah aplicado
20 dic: tempo reemplazado por aventura (racha día 349 + Oval/Lodestone XC/canal), 1 ficha,
con su precio en fichas. 21 dic: mantenimiento, suelo de racha 1,6–2,5 km fácil, 0 fichas, verde no
reabre extra; prioridades Mason/Vox/Nathan/nieve.

## 13. Metas de Emilio: superar límites por escalones (2026-12-20)

Orden declarado por Emilio. **Correr: 1) resistencia, 2) trail running en Retalhuleu,
3) velocidad.** Bici: **subir mejor, equilibrio MTB/piedras sin saltos ni drops, y
resistencia tipo century** — hoy la cabeza para cerca de 50 km aunque el cuerpo puede.
Ninguna meta se ataca con un salto imposible: cada límite se supera por escalón repetible,
con precio en fichas y respuesta 48 h. Si un escalón sale dos veces parejo, sube; si se
apaga, se repite el mismo escalón, no se castiga.

### Bici — escalada
- Escalón: +10 % de desnivel o +5 min de subida continua por salida, cadencia ágil,
  sentado/de pie alternado, nunca sprint de cima. Precio: complicación menor 0,5 ficha;
  salida grande de montaña 1 ficha.
- Fuerza que lo sostiene: sentadilla/búlgara, peso muerto rumano, gemelo, core anti-rotación
  2×/semana RPE 7–8,5, separada 6 h de la firma.
- Prueba: misma subida repetida; mejora = más desnivel a igual FC/RPE o igual desnivel
  con piernas para correr fácil al día siguiente.

### MTB — equilibrio y piedras, sin saltos
- Línea dura permanente: **sin drops, sin saltos, sin features técnicas**. Caminar una
  piedra es ejecución correcta, no fallo.
- Escalón técnico: primero equilibrio lento y mirada lejos en verde; luego piedras bajas
  rodables a velocidad de caminar; luego enlazar 3–5 obstáculos sin pie. Un obstáculo nuevo
  por sesión, con salida caminable siempre.
- Fuerza: equilibrio unipodal, tobillo/gemelo, cadera, agarre y core; movilidad de cadera.
- Precio: técnica 0,5 ficha; aventura MTB grande 1 ficha. Bandera: barro que se pega,
  piedra mojada o cansancio que quita precisión = versión B/C.

### Bici — resistencia y cabeza de century
- El límite actual es mental cerca de 50 km, no fisiológico probado. Protocolo por
  checkpoints: 50 → 60 → 70 → 85 → 100 km, un escalón cada 2–3 semanas si la respuesta
  48 h es verde/amarilla normal. Nunca 50→100 de golpe.
- Antes de salir: ruta con bailout escrito, comida 60 g/h desde el minuto 25, agua/sales,
  hora de regreso y punto de decisión. En el checkpoint se decide con datos: FC/RPE,
  comida ingerida, dolor, luz/clima. Parar por bandera dura es proteger; parar sólo por
  aburrimiento se entrena quedándose 15 min más suave hasta el próximo checkpoint.
- Frase de trabajo: «No tengo que terminar el century hoy; tengo que llegar al próximo
  checkpoint comiendo». La cabeza se entrena por segmentos, igual que la firma por reps.
- Precio: 60–70 km = aventura media 0,5–1 ficha según desnivel; 85–100 km = 1 ficha y
  calidad protegida 48–72 h después.

### Correr — resistencia primero, trail Retalhuleu, velocidad tercera
- Resistencia: largo +10 % máximo, de 10→16 km hacia Cobán; 2–3 días cortos tras largo
  ≥12–15 km. Meta no es ritmo del largo, es terminar parejo y correr fácil 48 h después.
- Trail Retalhuleu: empezar en senderos conocidos, cortos, con salida fácil y calor
  controlado (temprano, agua, sombra); técnica = pasos cortos, mirada 3 m adelante,
  bajar caminando lo técnico. Escalón: +10 % tiempo en trail, no distancia y desnivel a
  la vez. Sin inventar rutas: cada ruta nueva entra primero como aventura B de reconocimiento.
- Velocidad tercera: firma N×6 repetible manda; velocidad sin resistencia no se compra.
  Si firma y largo compiten por fichas, gana resistencia en bloque Cobán.
- Fuerza trail: gemelo excéntrico, tibial, glúteo medio, equilibrio unipodal y core;
  2×/semana, nunca pierna pesada la víspera del largo/firma.

### Secciones que necesita la app
1. **Metas** en Hoy: orden correr/bici y escalón actual de cada meta.
2. **Checkpoint mental** en aventura larga: próximo checkpoint, comida, bailout, decisión.
3. **Técnica MTB** sin saltos: obstáculo del día, pie/no pie, caminable siempre.
4. **Escalada**: desnivel repetible a igual FC/RPE.
5. **Trail Retalhuleu**: rutas reconocidas primero, calor/agua/salida.
6. **Fuerza integrada**: 2× que sostiene escalada, equilibrio y trail, registrada.

## 14. Cómo lograr calidad (v0.60.0 — suelo que el semáforo no puede vender)
> **SUPERSEDIDO por §15 (v0.63.0, 21 dic 2026)** en todo lo que contradiga el registro de calidad bloqueada: la calidad ya no se negocia, desplaza, recorta ni reprograma.


Verificación 20 dic (tres agentes): el semáforo tal como salió en v0.59.2 **sí podía
sacrificar la calidad** — fichas fungibles sin suelo, presupuesto sin cobrar, rutina de
enero de 5 fichas contra un presupuesto de 3, firma sin fechar. Corregido sin quitar la
elección de Emilio: **coach pone precio, tú eliges reto, pero la calidad tiene suelo y
precio de reposición creciente.**

### Suelo de calidad (manda sobre el presupuesto)
- Fichas **etiquetadas**: 1 calidad/firma + 1 largo + 1 libre (aventura/complicación).
  La aventura sale de la libre; nunca sustituye el suelo.
- **Fuerza 2×/semana protegida fuera de presupuesto** (es recarga): así una semana
  normal del plan cierra en 3 fichas sin recortar lo protegido.
- Desplazar la calidad es elección de Emilio, con precio escalado: **+0,5 ficha por
  cada desplazamiento en ventana móvil de 14 días**, y esa Q abre la semana siguiente
  (movida, nunca apilada). Repetir deja de costar lo mismo.
- Amarillo = **plan tal cual** (versión A), sin extra; B sólo con segunda señal
  (calentamiento >20 s/km lento, dolor, piernas que no responden). No marcar = amarillo.
  2 amarillos en días de calidad en 14 días o 2 rojos/14 días → semana de descarga.
- Extra verde cuesta **0,5 de la ficha libre**; sin extra en día aventura ni víspera de
  calidad/largo/aventura grande. Verde en firma compra precisión, nunca rep extra
  (queda tachado el «+1 repetición» de §11: manda §12/§14).
- Fácil 6:30 es **techo, nunca objetivo** (corrige «mediana objetivo» de §12).

### Qué es calidad para Emilio
Velocidad delante de resistencia (5K 23:44; 15K 6:02/km; Riegel ≈1,21): no correr más
rápido, sostener ritmo sin apagarse rumbo a Cobán 30 may 2027. Calidad = dosis
sub-umbral **pareja, repetible y absorbible** que deja intactos largo y fuerza.
Orden: resistencia → trail Retalhuleu → velocidad; si firma y largo compiten, gana el largo.

### Sesión firma: protocolo (1 ficha etiquetada)
Jakob hace 5×6 y lleva 800+; su post no da ritmo/FC/lactato. Copiamos formato y
repetición, no números. Sin dobles, sin estimar lactato, rep pace no se inventa desde splits km.
1. Calentamiento 12–15 min fácil (techo 6:30) + 4 rectas 15–20 s + 2 min trote.
2. N×6 (hoy 3×6), 1ª rep la más lenta, demás parejas, última igual; queda 1 rep de reserva.
3. Recuperación 2 min trote, nunca parado. Parar = dosis menor la próxima.
4. Ritmo 5:30–5:35 ganando techo 5:20 sólo con parejas en fresco. Ajustes: 23–27 °C
   +8–12 s/km · ≥28 °C/sol Retalhuleu +15–25 y salir temprano · <5 °C +5–10 ·
   1.200–1.500 m +8–12 · calor+altitud tope +25. Viento/cuestas: manda esfuerzo, no desbloquea por ritmo.
5. RPE 7/10, frases de 2–3 palabras; si no salen, vas rápido aunque el reloj diga que no.
6. Enfriamiento 10 min fácil. Nada de volumen extra «porque salió bien».

**Scoring:** repetible = última ≤ primera +3 s/km, ninguna bajo techo ajustado, rec.
trotadas, RPE ≤7,5. **Provisional 48 h:** cuenta si el fácil sale bajo techo a RPE normal,
sin agujetas >48 h. Desbloqueo 3→4→5 tras 2 repetibles seguidas confirmadas (3 si alguna
en amarillo); al subir reps el ritmo vuelve a 5:30–5:35. En 5×6 se gana ritmo/terreno
Cobán, no una 6ª rep. «No se desbloquea por aguantar. Se desbloquea por repetir parejo.»

**Protección 48 h:** antes nada rápido (fácil 6:45–7:30, bici Z1–Z2 corta, sin aventura
media/grande ni pierna pesada); después 24 h fácil/mantenimiento y hasta cerrar provisional
ninguna otra calidad/largo rápido/pierna pesada. Fuerza pesada mismo día ≥6 h después o
pasadas 48 h, nunca víspera ni día siguiente.

**Cuenta:** firma repetible, Q2 rotando (cuestas/5K/HM) sólo si Q1 salió pareja, test/carrera
reemplaza calidad. **Gasta sin serlo:** largo con cierre steady, aventura grande, bici
esfuerzo ≥250 (calidad a 48–72 h; ≥500/≥7 h: 3–5 días sin calidad). **No cuenta:** fácil
rápido (14 dic 5:06 apagó el 16: EL error), rectas sueltas, fuerza, bici Z2, intensidad escondida.

**Rescate amarillo sin perder la semana:** B = (N−1)×6 suave parejo, rec. 2–3 min, 0,5 ficha,
o mover firma 48–72 h intercambiando con un fácil. Rojo: C, calidad se mueve una vez si
caben ≥48 h desde el último duro y ≥72 h hasta el largo cancelando Q2/aventura media; si
no cabe se descarta y el precio de desplazamiento se cobra igual. Largo en rojo se descarta.

**Mínimos:** sin déficit en semanas calidad+largo, proteína ≈2,0 g/kg, carbohidrato antes,
30–60 g/h si >75 min, noche previa protegida (2 noches rotas = bandera dura).

**Éxito:** 4 sem ≥3/4 firmas repetibles confirmadas, cero fáciles rápidos en 48 h de la
firma, fuerza 7–8/8 · 8 sem desbloqueo 4×6 ganado, largo creciendo sin robar firma ·
12 sem 4–5×6 parejos hacia 5:20, test fresco 10K re-ancla, Riegel bajando de 1,21.

### Plan en divisiones originales (§1/§7, sin estructura nueva)
21 dic mantenimiento Utah · 22 vuelo · 23–26 fácil/fuerza/aventura media · 27 fácil 8 ·
**29 dic FIRMA #1 3×6** · 3 ene largo 10 · 5 ene día 365 hito celebración fácil · la racha sigue (año 2 desde el 6 ene)
racha · 7 ene cuestas 6×45 s (TT 5K cancelado, sin A enero) · 11–17 viaje/reentrada sin
calidad, largo 9 el 17 · 18–24 base, Candelaria 23 B controlada · **26 ene FIRMA #2 3×6**,
largo 11 el 31, escalada repetible 30 (FTP cancelado) · **2 feb FIRMA #3 3×6**, Tecpanpana
6 aventura grande sustituye largo · 8–14 feb descarga, century 60 el 13 · **16 feb FIRMA
4×6 si gated**, largo 12 · **23 feb TEST 10K fresco** reemplaza Q1, largo 13 · 2 mar firma
4×6 #2 + Q2 cuestas sólo verde, largo 14 · 11 mar firma 4×6 #3, **14 mar largo 15** hito
(16 violaría +10 %). 5×6 no cabe antes del 14 mar sin sacrificar largo/test/descarga:
finales de marzo en bloque Cobán, gated. Century 70 en próxima descarga, no antes.


## 15. Calidad bloqueada (v0.63.0 — decisión de Emilio, 2026-12-21)

Emilio cambia muchas cosas y **no quiere cambiar la calidad otra vez**. El semáforo y el
coach dejan de negociar: registro canónico único en `assets/ajuste.js`
(`CALIDAD_BLOQUEADA`), impuesto como última pasada sobre los tres volúmenes flexibles.

| Fecha | Sesión bloqueada | Dosis | Techo |
|---|---|---|---|
| 2026-12-29 | Firma #1 | 3×6 min | 5:20/km (ritmo 5:30–5:35) |
| 2027-01-07 | Cuestas | 6×45 s | 6:30/km fuera de las cuestas |
| 2027-01-26 | Firma #2 | 3×6 min | 5:20/km |
| 2027-02-02 | Firma #3 | 3×6 min | 5:20/km |
| 2027-02-16 | Firma #4 | 4×6 si las dos anteriores fueron repetibles; si no, 3×6 **en la misma fecha** | 5:20/km |
| 2027-02-23 | Test 10K fresco | 2 km fácil + 10 km controlado + 1 km fácil | primera mitad controlada |
| 2027-03-02 | Firma #5 | 4×6 min | 5:20/km |
| 2027-03-11 | Firma #6 | 4×6 min | 5:20/km |

Reglas que mandan sobre §3/§4/§7/§9/§10/§11/§12/§14 en la ventana 21 dic–14 mar:

- **Ninguna otra calidad** en la ventana: plantillas, Charlotte, rutina de enero, bloque
  MEDIO, selector de volumen, aventura, semáforo, replan y export no crean, borran,
  mueven ni alteran calidad. Lo demás es fácil, largo, mantenimiento o aventura flexible
  desintensificada (Tecpanpana/Candelaria controlada/escalada repetible son aventura, no
  calidad ni sustituto).
- **Semáforo = información.** Verde/amarillo: la sesión escrita tal cual, sin recorte,
  sin rep extra, sin mover. Rojo sólo con bandera médica estrecha (dolor que altera la
  zancada/agudo, fiebre/enfermedad sistémica, mareo, pecho): cancela la ejecución, se
  marca cancelada médica y **nunca se reprograma ni se apila**. Fatiga, sueño regular o
  agujetas informan; no cancelan ni recortan. No hecha por otro motivo = no hecha.
  Parcial = parcial, no cumplida.
- **Largo bloqueado** en la ventana: tampoco se mueve, baja ni convierte en replan.
- **Protección 48 h** antes/después de cada bloqueada: sin intensidad añadida en días
  separados ni rectas. Enmienda v0.64.0: la fuerza A consolidada el mismo día PM tras
  la firma y la B corta del viernes sí van (protección contra intensidad en días
  separados, no contra fuerza consolidada programada). Fuerza programada no gasta ficha.
- **Fichas sólo para lo flexible** (aventura/extras). Calidad y largo no se compran ni
  se desplazan a ningún precio; el sobregasto se compensa sólo con menos aventura/extras
  futuros.
- **Selector de volumen** (normal/intermedio/alto) sólo cambia volumen flexible; la
  calidad bloqueada es idéntica en los tres.
- **Export**: `connector/plan-feed.mjs` genera `plan.json`/`plan.ics` desde plan+ajuste
  en sandbox vm, con texto templado del registro, UID estable
  `calidad-bloqueada-<id>@strava-analyzer`, `bloqueada: true` y zona horaria por fase;
  aserción anti-negociación en el texto bloqueado. La entrega día-antes por Gmail/
  calendario es un cron aparte, tras verificar el feed; este batch no envía nada.
- Tras el 14 mar el bloque MEDIO/Cobán retoma su progresión; re-anclar entonces con el
  test del 23 feb. Pendiente Batch 2: navegación 11→5 y lazy-load.


## 16. Framework atleta v2 + coach recalibrado (v0.64.0 — decisión de Emilio, 25 dic 2026)

Supersede §1/§3/§4/§7/§9/§10/§11/§12 en lo que contradiga esto. El registro de
calidad bloqueada (§15) no cambia: fecha, dosis, techo y sesión intactos.

### La racha no para
Día 365 = **5 ene 2027, hito, no salida**. Mínimo diario 1,6 km caminando vale.
Recuperación dentro de la racha: días mínimo/Z1 (lunes y viernes típicos) y
descarga cada 4ª semana. Nunca días en cero en el plan ene–may. Sólo una bandera
médica estrecha (dolor que altera zancada/agudo, fiebre/sistémica, mareo, pecho)
cancela intensidad; el semáforo es información y rojo sin bandera médica no
cancela la calidad.

### Horas semanales: métrica titular con suelo
Definición única de hora: tiempo en movimiento de carrera + bici + fuerza
programada (A ≈35 min, B corta ≈20 min; prevención/movilidad cuenta dentro de
esos bloques o del día mínimo). Natación/V-taper no están programados en v2: si
se hacen, cuentan como extra flexible y se anotan, no rellenan cuota.
Progresión: **ene 6–8 h → feb 8–10 → mar 9–11 → abr–may pico 9–11,5 → taper
5–6 h antes de Cobán**. Semana de evento grande (Tecpanpana) puede pasar el
rango y se declara como excepción, con descarga después.
80/20 es **distribución de intensidad, no techo de volumen ni cuota a rellenar**:
por tiempo ~85–90 % bajo LT1 / 8–12 % sub-umbral / 2–5 % alto, como descripción
de una semana bien construida. Si una semana sale 92/6/2 por descarga o viaje,
no se añade intensidad para «cumplir» el porcentaje.

### Bici base y protagonista del finde
Bici Z1–Z2 = **volumen base programado, 0 fichas**. Ficha sólo con complicación:
desnivel, técnica/piedras o checkpoint (0,5; aventura grande 1). Techo semanal de
bici base: ene–feb ≤4 h (fuera evento/checkpoint), mar–may ≤3,5 h subordinada a
Cobán. Protagonista único del finde ene–feb alternando carrera/bici (matriz en
`FRAMEWORK_V2.semanas` de `assets/ajuste.js`: 28 dic carrera, 4 ene carrera
(cuestas+larga), 11 ene viaje/descarga sin ficha libre, 18 ene bici, 25 ene
carrera, 1 feb bici/Tecpanpana, 8 feb bici/century 60 en descarga, 15 feb
carrera, 22 feb carrera/test). Desde marzo manda Cobán: larga/calidad
protagonistas, bici base. Century 60 controlado el 13 feb (excepción declarada:
queda a 3 días de la Firma #4 por decisión explícita; mitigación Z1–Z2 sin
desnivel grande, domingo 8 fácil estricto, lunes mínimo, dosis de firma gated).
Century 70/85/100: junio, tras Cobán.

### Escalera de impacto y desbloqueo
Carrera 25–30 → 50–58 km/sem; larga 10 → 19–20 km; **+3 km/sem máx.** frente a
la última semana de carga comparable (descarga/test no cuentan como base de
salto); larga **≤35 %** del km semanal y **≤+10 % sobre la mayor de los 30 días
previos** (la larga de 14 km del 14 mar es +7,7 % sobre el test de 13 km del
23 feb, dentro de 30 días). Desnivel semanal 100 → 350 m+ progresivo, rutas
conocidas, sin inventar nombres de senderos. Desbloqueo por repetibilidad
limpia, todo junto: larga sin desplome, pies/uñas sin daño nuevo, firma
repetible bajo techo, fuerza 2× hecha, fueling practicado si >90 min. Si falta
una, se repite escalón; no se castiga.

### Semana tipo y fuerza consolidada
Lun mínimo/Z1 · Mar calidad gobernada (bloqueada hasta 14 mar; después dosis
del martes en `ajuste.js`, sin versión B/C) + **fuerza A PM consolidada** ·
Mié fácil + bici base · Jue fácil + bici base (cuestas bloqueadas 7 ene con A
ese jueves PM) · Vie racha fácil + **fuerza B corta** · Sáb protagonista/base ·
Dom larga o fácil estricto. Conteo real 2×: A y B viven en campos
`fuerzaPM`/`fuerzaB` del día y en Hoy/calendario/feed; en protección 48 h la B
es movilidad/core ligero sin pierna pesada. Densidad post-14 mar gobernada:
16 mar fácil de absorción tras firma#6+larga 14, 27 abr fácil tras test 25 abr,
18/25 may calidad breve de taper. Sin déficit calórico en semanas >9 h o con
calidad+largo: la puerta de déficit se cierra ahí (waist sólo en base ligera).
Con calor o altura, los techos se leen por esfuerzo/conversación: el número no
manda sobre la fisiología del día.

### Coach recalibrado: precio proporcional
Precio = minutos sobre el plan + minutos bajo el techo ponderados por brecha de
intensidad, × cercanía a la próxima bloqueada (<24 h ×3, <48 h ×2, <72 h ×1,
más lejos ×0,5). **Suelo de irrelevancia:** <4 puntos = leve, se anota y no se
cobra. **Una sola mención de precio** (sección Precio). La intención no se
afirma: input Elegido/Deriva en el coach o copy neutro. La fuerza faltante va
antes que los km extra en el relato. Tabla contrafactual sólo si el delta de
tiempo supera el 15 %. Sin contradicción fácil/no fácil: 6:30/km es techo de
recuperación que protege la calidad; la E de Daniels puede ser más rápida y eso
se explica una vez en la lectura. Patrón (fáciles rápidos repetidos) separado
del episodio. Caso 25 dic (5,0 km a 5:47/km vs 4 km escritos, sin FC, firma a
96 h, fuerza K no hecha): **leve, sin cargo, fuerza K pendiente principal**.
Firma/cuestas/test/largo se juzgan con criterio propio y el mismo veredicto en
coach, calendario (`analizarSesion`/`evaluarDia`) y Hoy: parcial = parcial.
