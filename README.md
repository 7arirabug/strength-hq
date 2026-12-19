# Strength HQ

An ongoing mobile training plan. Open [Training](https://7arirabug.github.io/strength-hq/) or the [progression map](https://7arirabug.github.io/strength-hq/#progress). No start confirmation, block duration or weekly increase in effort is needed.

## Using the plan

- Select a day. Monday covers weighted dips and squats, Tuesday overhand pull-ups and grip, Thursday upper body and Friday lower body. Saturday is optional. Every other Saturday defaults to away with an optional climb on Friday. Switch any Saturday independently. Rest days have a shortcut to the next session.
- Choose Light when needed. This removes optional work and jumps, roughly halves the other sets and caps RPE at 6. Switching back restores regular targets. Climbing mode replaces Saturday lifting with easy paused dips and recreational climbing.
- Tap an exercise to see instructions or choose an alternative. Enter the reps or seconds for each set, peak RPE and optional load. Check the preview without saving or apply the result for the next matching session. Edit the same date to correct an entry. Use the three-dot menu to copy a session into Notes or export data.
- Progress each exercise, day, set type and variation independently. The last earlier result sets the next target. Missing several weeks never multiplies a load increase. The weight step is editable. If no weight is entered, follow the suggested change. Bodyweight work progresses through range, assistance or time.
- Top sets use RPE 7.5–8.5. A clean triple at 8 or less permits a small increase. Repeat a triple at 8.5 or an in-range double. A missed minimum or exceeding the cap calls for a reduction. Back-offs, accessories and timed work progress across the prescribed range before increasing load.
- The barbell artwork is a locally rendered Blender asset. Training uses static HTML, CSS and JavaScript with no build or runtime dependencies.

## Data and separate tools

The new planner stores dated results, exercise choices, light sessions and weekend overrides in the browser under `strength-hq-training-v1`. Existing program storage stays untouched. The planner reads available starting weights, standard exercise alternatives, compatible weight overrides and Saturday availability from the prior program. Old custom exercises, block settings and diary entries remain in the original storage and export. They do not determine the new progression. Targets are local to the current browser. There is no automatic cloud sync. Export is an archive, with no automatic restore.

The [Barline analyzer](https://7arirabug.github.io/strength-hq/barline.html#form), analysis history and strength calculators are kept separately at `barline.html`. Existing #form, #history and #tools links redirect there. Training does not load analysis scripts, video, pose models or history. Analysis files are separate from the training export.

### Transferring analyses

1. **Copy local Barline sessions.** GitHub project paths on the same HTTPS host share an origin. In the same browser profile, use **Analysis History → Copy a local Barline library**. Select **Include stored videos** before copying if wanted. Each session and its optional video are written together to a separate Strength HQ database. Existing IDs are skipped. The original library remains readable in standalone Barline.
2. **Transfer between origins, devices or profiles.** In standalone Barline, export a session as **JSON**, then use **Import Barline JSON** in Strength HQ. Schema-1 files with sampled poses/plate data are supported. Computed summaries are recalculated. CSV is a measurement export and lacks the information required for reconstruction. JSON omits uploaded video bytes. Keep the original video files separately.
3. The private development preview, localhost and the production Pages host have separate storage. Export edits and analyses from the preview before switching. Clearing site data can remove saved programs, measurements and videos. Private browsing and device quotas can prevent video storage. The save dialog also supports measurements alone.

## Local review and deployment

From the repository root, run `python3 -m http.server 3000` and open `http://localhost:3000/`. Use the link from an HTTP server rather than opening the HTML file directly. Hash routes and relative asset paths work under the GitHub project subdirectory.

GitHub Pages publishes `main` from the repository root at https://7arirabug.github.io/strength-hq/.

## Accuracy and verification

Run `node --test` with Node 22.7 or newer. The dependency-free regressions cover the original squat analyzer and new programming, load calculations, import and data-preservation behavior.

Optional browser checks use a separate Playwright installation. With a local server running, run `node qa/smoke.cjs`, `node qa/video.cjs` and `node qa/plate-reference.cjs`. Set `PLAYWRIGHT_MODULE` to the installed package path when it lives outside this project. Set `BROWSER=webkit` for the first two scripts or `CHROMIUM` to a system Chromium path. `BASE_URL` accepts a Pages-style subdirectory with a trailing slash. Set `CLIPPED_VIDEO` to a clip of the bundled first squat ending mid-ascent to exercise fresh pose inference in the video check.

- Earlier analyzer versions were tested in Chromium and Linux WebKit at a 390 px iPhone viewport, including local H.264 decoding, pose inference on an uploaded cut ascent, frame stepping, calibration, velocity, timestamp seeking, session save/import, comparisons, native video copying and CSV/JSON export. A 1280 px desktop width was also checked. No physical iPhone test or laboratory velocity validation was available.
- On the bundled 602 × 800 gym video, the integrated tracker was run from one manually checked point at a time, reusing only poses. A seed at 0.00 s covered 39% of sampled frames. Five additional manual checkpoints had median error 6.4 px and maximum 11.4 px. A seed at 2.32 s covered 23%, with nine checkpoints, median 12.9 px and maximum 21.9 px. These are errors where the tracker returned a point. Missing intervals remain visible. Manual marks are needed for a reliable full set on this clip.
- Velocity is net vertical displacement over ascent time or a smoothed peak. It requires a known plate dimension and a continuous, confident ascent. Velocity loss uses the fastest comparable completed rep in the clip. Oblique footage, variable frame rate, occlusion and camera motion limit measurement accuracy. A failure cue is an observed movement event, not an injury diagnosis.
- Strength calculations apply Brzycki to total load using estimated reps in reserve. The tool limits effort to RPE 6–10 and effective repetitions to 12. Applying a given total-system estimate at a new bodyweight assumes similar technique and strength. Warm-ups are short suggestions, and the plate calculator assumes enough plates of each entered size.

## Source and licenses

Strength HQ’s original repository contains a single HTML file combining programming, controls and diary storage. The source has no standalone license grant. This integration does not relicense that code.

Barline was integrated from revision `6f51ad7d8f81d848265ea8ecb916403c37c5a53b`. Its tracker, pose, video, geometry, analysis, charting and tests are bundled locally. Project-specific changes are confined to this Strength HQ checkout. No third-party computer vision framework or new model was added. The original Barline repository remains independently runnable. See the [standalone source](https://github.com/7arirabug/strength-form/tree/6f51ad7d8f81d848265ea8ecb916403c37c5a53b).

- Barline and the reused Justin Bischoff Bar Path code carry MIT notices. [Bundled MIT license](analysis/LICENSE)
- MediaPipe runtime and Pose Landmarker Lite carry Apache 2.0 terms. The bundled model SHA-256, `59929e1d1ee95287735ddd833b19cf4ac46d29bc7afddbbf6753c459690d574a`, matches the Lite model in Google’s linked distribution. [Model card](https://huggingface.co/litert-community/MediaPipe-PoseLandmarker-Lite/tree/105f65fd3484e46a25fe517a3722932d4392083c) · [Bundled license](analysis/vendor/mediapipe/LICENSE)
- The sample video and poster use edited footage by Antoni Shkraba under the Pexels License. Inter is distributed under the SIL Open Font License. [Footage and attribution](analysis/README.md#reused-code-and-assets) · [Font license](analysis/media/inter-LICENSE.txt)

## Next worthwhile work

Measure tracking error and coverage on additional manually labeled gym videos, and compare reported velocity against a velocity transducer. Test long-session memory and native iPhone camera formats on physical devices. Additional lift analyzers can reuse the video transport, landmark inference, plate tracker, history and export format. Weighted dips and pull-ups need separate phase and observation rules validated against labeled examples before release.
