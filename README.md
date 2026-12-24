# Over 9000

An ongoing mobile training plan. Open [Training](https://7arirabug.github.io/strength-hq/) or the [progression map](https://7arirabug.github.io/strength-hq/#progress). No start confirmation, block duration or weekly increase in effort is needed.

## Using the plan

- Select a day. Monday covers weighted dips and squats, Tuesday neutral-grip pull-ups and grip, Thursday upper body and Friday lower body. Home Saturdays default to Climbing (two easy paused dip sets and 30–60 minutes of bouldering). Choose Volume for two sets each of dips and pulls without climbing. Every other Saturday defaults to Away with an optional Friday climb. Switch any Saturday independently. Rest days have a shortcut to the next session.
- Choose Light when needed. This removes optional work and jumps, roughly halves the other sets and caps RPE at 6. Switching back restores regular targets. Climbing mode replaces Saturday lifting with easy paused dips and recreational climbing.
- Tap an exercise to see instructions or choose an alternative. Enter the reps or seconds for each set, peak RPE and optional load. Check the preview without saving or apply the result for the next matching session. Edit the same date to correct an entry. Use the three-dot menu to copy a session into Notes or export data.
- Progress each exercise, day, set type and variation independently. The last earlier result sets the next target. Missing several weeks never multiplies a load increase. The weight step is editable. If no weight is entered, follow the suggested change. Bodyweight work progresses through range, assistance or time.
- Monday top sets use RPE 8–8.5 and Tuesday uses 7.5–8.5. A clean triple at 8 or less permits a small increase. Repeat a triple at 8.5 or an in-range double. A missed minimum or exceeding the cap calls for a reduction. Back-offs, accessories and timed work progress across the prescribed range before increasing load.
- Tap the session illustration to see the full artwork. Training uses static HTML, CSS and JavaScript with no build or runtime dependencies.

## Weekly priorities

- Monday keeps the strict overhead press, followed by barbell push presses for 2 × 3 at RPE 6–7. Start with the empty bar and work toward 40 kg if speed allows. Count only fast reps. Rest 2–3 minutes between sets. Push presses progress separately and drop out on Light days.
- Tuesday uses neutral-grip weighted pull-ups (1 × 2–3 plus 3 × 4–6), chest-supported rows with tucked elbows (2 × 8–12) and standing cable lat pullovers (2 × 12–15). Thursday uses neutral-grip pull-ups (2 × 5–8), wider chest-supported rows (2 × 10–12) and neutral-grip lat pulldowns (2 × 8–12). Skip pulldowns if still fatigued. The full week has 14 back sets before optional Saturday work.
- Neutral pull-ups have separate targets from overhand work. Previous Thursday machine results now inform the standalone pulldown. Older logged overhand sessions and cable rows remain available on their dates.
- Tuesday farmer’s carries replace hangs. Start around 40 kg per hand for 2 × 20–30 seconds at RPE 8. Rest 2–3 minutes. Increase the load after two controlled 30-second sets. Old hangs and single carries remain editable on their original dates.
- From 22 January 2027, after four introductory Tuesdays, choose Carries under After legs on a non-climbing Friday if recovery and pull-up progress allow. Start at 32–36 kg per hand for 2 × 20–30 seconds at RPE 7–8. The choice applies to that Friday only. Light mode and Saturday climbing exclude the Friday carry.
- Plate pinches and Thumb War alternate weekly. Skip optional Thursday finger curls before a Friday climb.
- Friday includes two seated curl sets and two leg extension sets after split squats. Each has its own progression. Monitor knee comfort and Monday squat performance.
- Earlier three-set Tuesday back-offs and Saturday dips stay editable. For two-set targets, the app uses the two lowest rep counts and original peak RPE.

## Data and tools

The new planner stores dated results, exercise choices, light sessions and weekend overrides in the browser under `strength-hq-training-v1`. Existing program storage stays untouched. The planner reads available starting weights, standard exercise alternatives, compatible weight overrides and Saturday availability from the prior program. Old custom exercises, block settings and diary entries remain in the original storage and export. They do not determine the new progression. Targets are local to the current browser. There is no automatic cloud sync. Export is an archive, with no automatic restore.

The menu includes five strength calculators. The squat analyzer lives in its [separate repository](https://github.com/7arirabug/strength-form). Over 9000 does not read or delete previously saved video records. The training export retains its original file format for compatibility.

## Deployment and testing

Serve the repository root with `python3 -m http.server 3000`. GitHub Pages publishes the root of `main` at https://7arirabug.github.io/strength-hq/. Run `node --test` with Node 22.7 or newer. With a local server and Playwright installed, run `node qa/smoke.cjs` for the optional phone and desktop checks.

## Credits

The workout illustrations are fan art of Vegeta from Dragon Ball. This is an unofficial training app. Inter is distributed under the [SIL Open Font License](training/inter-LICENSE.txt).
