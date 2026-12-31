# Over 9000

An ongoing mobile training plan. Open [Training](https://7arirabug.github.io/strength-hq/) or the [progression map](https://7arirabug.github.io/strength-hq/#progress). No start confirmation, block duration or weekly increase in effort is needed.

## Program C

[Preview Program C](https://7arirabug.github.io/strength-hq/#program-c). The calendar switches to the new split on Monday 28 December 2026. Previous dates retain their original exercises. The plan continues without timed peaks or deloads.

| Day | Main work | Additional work |
| --- | --- | --- |
| Monday · Upper A | Heavy dips, volume neutral pull-ups, push press, neutral supported rows and military press | Optional pec deck, EZ-bar curls, side delts, overhead triceps, carries and home grip |
| Tuesday · Lower A | Jumps and heavy squats | Assisted teardrop squats, leg curls and extensions, adductors, standing calves, tib raises, face pulls and ab wheel |
| Thursday · Upper B | Heavy neutral pull-ups and volume dips | Wide supported rows, incline press, pec deck, pulldowns or pullovers, side delts, strict EZ-bar curls, overhead triceps, reverse curls and home grip |
| Friday · Lower B | Countermovement jumps, volume squats and Romanian deadlifts | Supported split squats, leg curls and extensions, standing calves, tib raises and ab wheel |
| Saturday | Optional bouldering for 45–75 minutes | No extra lifting |
| Wednesday and Sunday | Recovery | Rest day shortcut to the next session |

- Monday’s neutral pull-ups start at 3 × 5–8 at RPE 7–8 from week one. Select two sets for that session if fatigued. Monday climbing keeps two sets. From week three, Friday adds optional seated calf raises after standing raises (2 × 12–15 at RPE 8). Light days omit both additions.
- Begin Tuesday teardrop squats with one band-assisted set of 15. Use two sets of 15–25 only if comfortable through the next day. Choose the introductory variation again if needed. Optional adductor work appears on 12 January after two weeks. Tib raises use a resistance band twice a week.
- Monday’s optional pec deck is 2 × 10–15 at RPE 8. On Thursday, do 2 × 10–15 at RPE 8–9 after incline press, resting 90–120 seconds between sets. Each day tracks its own load.
- Monday EZ-bar curls start with one assisted set of 4–5, lowering for 3–5 seconds to about 90° at the elbow. Skip negatives on light days. Monday strict curls are 2 × 6–10. Thursday uses only strict EZ-bar curls (2 × 8–12 at RPE 8–9) before triceps, followed by reverse curls. Log the plates added to the bar. Each day tracks its own load.
- Home grip on Monday and Thursday includes wrist curls, wrist extensions and Golden Grip Thumb War. Monday has two 20–30 second carries and the option to replace wrist curls with the forearm roller.
- Saturdays alternate between Bouldering and Away. Rest skips climbing without travel adjustments. Pick Away to enable the option to climb later on Monday, which removes carries and wrist curls and lowers pulling effort. On travel Thursdays the incline press allows two or three sets. Barbell finger curls can replace wrist curls that day.
- Tap an exercise to see technique, change an available variation or check a result. Enter reps or seconds per set, peak RPE and optional load. Apply to save, or close to discard the preview. The menu copies the session into Notes or exports the data.
- Dips and neutral pull-ups use 2–3 reps for the top set. Squats use 3. Increase after a clean triple at RPE 8 or less. Repeat an in-range double or a triple at 8.5. Reduce after a missed minimum or exceeding the cap. Build other sets across their range before increasing load. Light days reduce sets, skip explosive work and cap effort at RPE 6 without changing saved progression.
- Matching pre-switch records follow the lift to its new day. Variations, top sets, back-offs and volume work are separate. Increasing the set count builds the extra sets first. When returning from three to two sets the planner considers the two lowest results and peak RPE.

## Data and tools

The new planner stores dated results, exercise choices, light sessions and weekend overrides in the browser under `strength-hq-training-v1`. Existing program storage stays untouched. Earlier dates read compatible starting weights and alternatives from the prior program. Program C uses its own starting suggestions, compatible results and existing Saturday availability. Old custom exercises, block settings and diary entries remain in the original storage and export. They do not determine the new progression. Targets are local to the current browser. There is no automatic cloud sync. Export is an archive, with no automatic restore.

The menu includes five strength calculators. The squat analyzer lives in its [separate repository](https://github.com/7arirabug/strength-form). Over 9000 does not read or delete previously saved video records. The training export retains its original file format for compatibility.

## Deployment and testing

Serve the repository root with `python3 -m http.server 3000`. GitHub Pages publishes the root of `main` at https://7arirabug.github.io/strength-hq/. Run `node --test` with Node 22.7 or newer. With a local server and Playwright installed, run `node qa/smoke.cjs` for the optional phone and desktop checks.

## Credits

The workout illustrations are fan art of Vegeta from Dragon Ball. This is an unofficial training app. Inter is distributed under the [SIL Open Font License](training/inter-LICENSE.txt).
