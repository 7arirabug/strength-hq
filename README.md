# Strength HQ

A private, mobile-first toolkit for training prescriptions, squat video review and strength calculations. Actual training performances can stay in Apple Notes. The five sections share one navigation, a light/dark theme and an on-device data store. No build, backend, accounts, analytics or paid services are required.

## Use the toolkit

- **Today** shows the scheduled session for your device’s local date, including rest days, prescribed work, warm-ups and coaching notes. Dates outside all blocks show the next scheduled block if one exists.
- **Program** lets you select a block, week and day. Edit a prescription to substitute an exercise or change its sets, reps, effort, load, notes or visibility for that week. Add exercises to a day or add another block from **Block schedule**. Week progression and recovery are editable. A deload reduces working sets, caps effort and clears suggested loads for that week. Returning to Continue restores your underlying targets.
- **Form Analysis** opens the existing Barline squat workbench. Mark the near plate, confirm the side view and set its known diameter for physical measurements. Review the actual tracked path, landmarks, frame-linked observations and any interrupted attempts. Use **Save session** to keep the measurements and, optionally, the uploaded video. The model and WASM load on the first scan or model-assisted suggestion. Ordinary planning and history browsing fetch neither.
- **Strength Tools** estimates weighted calisthenics total-system and external 1RM, rep equivalents, bodyweight-adjusted external loads, RPE-based working loads and back-offs. Warm-ups distinguish belt loading from barbell loading. The plate tool accepts custom denominations and bar mass, reports the closest achievable load at or below target, and lists plates per sleeve or on a single belt.
- **Analysis History** imports, opens, compares and exports saved sessions. Compare any detected attempt from each of two sessions. Curves include calibrated bar trajectory/displacement, side-view joint angles and eligible velocity. The table distinguishes mean from peak speed and marks a measured partial rise. Matching camera setups improve comparisons.

## Programming decisions

Block 2 uses four weekday sessions with optional push/pull volume and climbing on alternate Saturdays. It opens as a draft. In **Program → Block 2 → Block schedule**, select the first Monday, check **Confirm this block’s starting date**, and save. Use **An available Saturday** to anchor the two-week rotation to your calendar. Changing the first Monday leaves that Saturday anchor in place. Friday bouldering is optional during weekends away.

Tuesday starts with overhand pull-ups and keeps hangs ahead of optional heavy grippers and carries. Cable face pulls are the default for unedited rear-delt work. Existing pec deck prescriptions and starting loads retain their exercise. Rollouts finish Tuesday and Friday (two sets of 8–12 each). Thursday has a neutral pulldown alternative with a separate stack weight and history. Friday offers vertical jumps in place of box jumps. Standard hip work comes from squats, hinges and split squats.

**Switch to climbing focus** changes just the selected home Saturday to easy paused bodyweight dips and recreational climbing. Weighted dip and pull-up prescriptions stay available when you switch back. Friday remains available for climbing on travel weekends. Adjust or skip climbing in **Week progression & recovery**.

**What should I aim for next time?** on Today and Program checks clean sets at one weight against the selected exercise’s rep range and peak RPE. The check is temporary and independent of Log set. It supports numeric ranges and fixed targets. Recovery weeks and unsupported exercises such as jumps are excluded. Compare like-for-like sessions.

Plan for six to eight weeks, then extend if progress and recovery support it. The first two weeks default to introductory targets, including two RDL sets and heavy top sets at RPE 7.5–8.5. Later weeks default to RPE 7.5–9. Adjust introductory targets and volume week by week. See **Block 2 goals and progression** for load guidance, accessory progression and weekly volume. Use **Week progression & recovery** for a reduced week, a strength assessment, a group-specific partial deload, a full deload, or an adjustment to the selected day. Review training and readiness every two weeks.

In **Edit**, choose a listed alternative, enter a starting load used across the block, or override that load for the selected week. **Log set** records actual load, reps or time, RPE, and applicable hand and bodyweight data. The log shows exercise-specific history and best loads by rep count. These entries are stored separately from the prior diary and appear in the raw keys of a Strength HQ backup. Import program settings restores prescriptions only. Existing program overrides and historical records remain in their original storage.

## Data migration

1. **Back up the diary first.** In the original Strength HQ use **Settings → Export**. In the toolkit use **Program → Data export → Export Strength HQ data**. This downloads prior records and settings, a byte-preserving copy of the Strength HQ localStorage keys, and the editable program. The archive retains the version-7 diary fields for the original app. The toolkit never updates or deletes those legacy keys.
2. **Move program settings.** The program migrates to Block 2 on the same origin and browser profile. Former Block 2 dates, Saturday availability, duration and exercise edits carry forward. Confirm the starting date for the revised block. Earlier diary and personal-record storage remains available in exported backups. From another browser or device, use **Program → Data export → Import program settings** and choose a Strength HQ backup. This replaces the toolkit program only after confirmation. The previous diary can still read its own workout history.
3. **Copy local Barline sessions.** GitHub project paths on the same HTTPS host share an origin. In the same browser profile, use **Analysis History → Copy a local Barline library**. Select **Include stored videos** before copying if wanted. Each session and its optional video are written together to a separate Strength HQ database. Existing IDs are skipped. The original library remains readable in standalone Barline.
4. **Transfer between origins, devices or profiles.** In standalone Barline, export a session as **JSON**, then use **Import Barline JSON** in Strength HQ. Schema-1 files with sampled poses/plate data are supported. Computed summaries are recalculated. CSV is a measurement export and lacks the information required for reconstruction. JSON omits uploaded video bytes. Keep the original video files separately.
5. The private development preview, localhost and the production Pages host have separate storage. Export edits and analyses from the preview before switching. Clearing site data can remove saved programs, measurements and videos. Private browsing and device quotas can prevent video storage. The save dialog also supports measurements alone.

## Local review and deployment

From the repository root, run `python3 -m http.server 3000` and open `http://localhost:3000/`. Use the link from an HTTP server rather than opening the HTML file directly. Hash routes and relative asset paths work under the GitHub project subdirectory.

GitHub Pages publishes `main` from the repository root at https://7arirabug.github.io/strength-hq/.

## Accuracy and verification

Run `node --test` with Node 22.7 or newer. The dependency-free regressions cover the original squat analyzer and new programming, load calculations, import and data-preservation behavior.

Optional browser checks use a separate Playwright installation. With a local server running, run `node qa/smoke.cjs`, `node qa/video.cjs` and `node qa/plate-reference.cjs`. Set `PLAYWRIGHT_MODULE` to the installed package path when it lives outside this project. Set `BROWSER=webkit` for the first two scripts or `CHROMIUM` to a system Chromium path. `BASE_URL` accepts a Pages-style subdirectory with a trailing slash. Set `CLIPPED_VIDEO` to a clip of the bundled first squat ending mid-ascent to exercise fresh pose inference in the video check.

- Tested in Chromium and Linux WebKit at a 390 px iPhone viewport, including local H.264 decoding, pose inference on an uploaded cut ascent, frame stepping, calibration, velocity, timestamp seeking, session save/import, comparisons, native video copying and CSV/JSON export. A 1280 px desktop width was also checked. No physical iPhone test or laboratory velocity validation was available.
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
