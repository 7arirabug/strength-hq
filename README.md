# Over 9000

An ongoing mobile training plan. Open [Training](https://7arirabug.github.io/strength-hq/) or the [progression map](https://7arirabug.github.io/strength-hq/#progress). No start confirmation, block duration or weekly increase in effort is needed.

## Using the plan

- Select a day. Monday covers weighted dips and squats, Tuesday overhand pull-ups and grip, Thursday upper body and Friday lower body. Saturday is optional. Every other Saturday defaults to away with an optional climb on Friday. Switch any Saturday independently. Rest days have a shortcut to the next session.
- Choose Light when needed. This removes optional work and jumps, roughly halves the other sets and caps RPE at 6. Switching back restores regular targets. Climbing mode replaces Saturday lifting with easy paused dips and recreational climbing.
- Tap an exercise to see instructions or choose an alternative. Enter the reps or seconds for each set, peak RPE and optional load. Check the preview without saving or apply the result for the next matching session. Edit the same date to correct an entry. Use the three-dot menu to copy a session into Notes or export data.
- Progress each exercise, day, set type and variation independently. The last earlier result sets the next target. Missing several weeks never multiplies a load increase. The weight step is editable. If no weight is entered, follow the suggested change. Bodyweight work progresses through range, assistance or time.
- Top sets use RPE 7.5–8.5. A clean triple at 8 or less permits a small increase. Repeat a triple at 8.5 or an in-range double. A missed minimum or exceeding the cap calls for a reduction. Back-offs, accessories and timed work progress across the prescribed range before increasing load.
- Tap the session illustration to see the full artwork. Training uses static HTML, CSS and JavaScript with no build or runtime dependencies.

## Data and tools

The new planner stores dated results, exercise choices, light sessions and weekend overrides in the browser under `strength-hq-training-v1`. Existing program storage stays untouched. The planner reads available starting weights, standard exercise alternatives, compatible weight overrides and Saturday availability from the prior program. Old custom exercises, block settings and diary entries remain in the original storage and export. They do not determine the new progression. Targets are local to the current browser. There is no automatic cloud sync. Export is an archive, with no automatic restore.

The menu includes five strength calculators. The squat analyzer lives in its [separate repository](https://github.com/7arirabug/strength-form). Over 9000 does not read or delete previously saved video records. The training export retains its original file format for compatibility.

## Deployment and testing

Serve the repository root with `python3 -m http.server 3000`. GitHub Pages publishes the root of `main` at https://7arirabug.github.io/strength-hq/. Run `node --test` with Node 22.7 or newer. With a local server and Playwright installed, run `node qa/smoke.cjs` for the optional phone and desktop checks.

## Credits

The workout illustrations are fan art of Vegeta from Dragon Ball. This is an unofficial training app. Inter is distributed under the [SIL Open Font License](training/inter-LICENSE.txt).
