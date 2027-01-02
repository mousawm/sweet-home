# Sweet Home: working notes

## Releases (important)

- **Do not release for each fix.** Releases happen once or twice a week, or when the owner says "release".
- Pushing to `main` with a new `version` in `package.json` publishes a GitHub release (`.github/workflows/release.yml`), so **do not bump `version`** in a normal fix or feature change.
- Every fix or change adds a one-line, user-facing note under `## Unreleased` in `CHANGELOG.md` (in `### Fixed`, `### Changed` or `### Added`), in the same commit as the change.
- `dist/` must still be rebuilt (`npm run build`) and committed with each change; CI checks it.

### Cutting a release (only when asked)

1. Bump `version` in `package.json` and `package-lock.json` (patch bump unless told otherwise).
2. In `CHANGELOG.md`, rename `## Unreleased` to `## v<version> — <YYYY-MM-DD>`, drop empty subsections, and add a fresh empty `## Unreleased` block (with the three subsections) above it.
   Always end it with a `### Thanks` line when anyone outside the project helped since the last full release: contributors (their PRs), and the people who
   reported or suggested what it fixes or adds, or tested its betas. Link each one's GitHub profile, say what for, and give the PR / issue number. Look in the
   merged PRs, the issues and their comments; name only people found there. A beta thanks the people whose work or report is in it.
3. `npm run build`, `npm test`, commit as `Release v<version>`.
4. Once merged to `main`, the workflow creates the release with that CHANGELOG section as its notes.
5. A **beta** ("beta release"): version `<next>-beta.N` (e.g. `0.6.63-beta.1`). Any version with a `-` is published as a
   GitHub pre-release, which HACS shows only with "Show beta versions" on. When the full version is released later, its
   CHANGELOG section lists everything since the last full release (the beta sections' notes included).

## Pull requests and merging

- When asked to "create a PR and merge it": open the PR, then **wait for its GitHub checks (Build and HACS validation) to finish and pass before merging**. Running `npm test` locally first is still required, but it does not replace CI (CI runs on a clean machine and also checks that `dist/` is up to date). The browser tests run there as parallel `browser (…)` jobs and the visual tests as parallel `visual (…)` jobs; the required `build` check passes only once they all have.
- If a check fails: find the cause, fix it on the branch, and wait for the checks again. Never merge on red or on checks still running; if it can't be fixed, report why instead of merging.
- After merging, confirm the checks on `main` passed too.

### Contributors' pull requests: beta first, merge after testing

A merged pull request can't be reopened, so **a contributor's PR stays open until its beta has been tested**. "Merge it and make a beta" for a contributor's PR means these steps, unless the owner says to merge before testing:

1. Review the PR. On a branch of this repo made from `main`, merge the contributor's branch (keep their commits), rebuild `dist/`, and add any fixes on top.
2. Set the beta version and its CHANGELOG section (Cutting a release, steps 1–3 and 5), push the branch, open a PR from it that names the contributor's PR, and wait for its checks to pass. Don't merge it yet.
3. Publish the beta from that branch: run the Release workflow on it (`gh api -X POST repos/mousawm/sweet-home/actions/workflows/release.yml/dispatches -f ref=<branch>`, or Actions → Release → Run workflow and pick the branch, not `main`). It creates the tag and the pre-release from the branch's `package.json` version, so nothing needs to reach `main`. Don't push the tag yourself: Claude's cloud sessions can't push tags (403). If starting the workflow needs the owner's approval, ask for it or give them the steps. Then check that the pre-release is there with both files, before asking anyone to test.
4. Comment on the contributor's PR: the beta's link, how to install it, what to test, and any changes made on top of theirs.
5. For a fix, or if `main` has moved: update the branch (merge `main` into it), and publish the next `-beta.N` the same way.
6. Once the owner confirms the testing went well, merge the branch's PR with a merge commit (not squash or rebase): GitHub then marks the contributor's PR as merged too. The full release is still cut only when asked.

## Code layout

- `src/card.js`: the card element (config, hass, build, tabs, clicks, room selection, sheets) and `SweetHome3DCard`.
- `src/panels/*.js`: one file per area (home, security, energy, car, water, media, system, zigbee, access, rename, device). Each exports a class
  whose methods are installed on `SweetHomeCard.prototype` in `card.js`, so `this` is the card.
- `src/files.js`: `loadFile`: the files the card downloads only when needed, each built into its own `dist/sweet-home-<name>.js` (listed in
  `build.mjs`; the release attaches all of `dist/`): `editor`, `three` (`src/three.js`), `lang-<code>` (`src/lang/`), `theme-<name>` (`src/art/`: a theme's
  pictures, `none` in styles.js). Such a file must not import what the card changes while it runs (`core.js`): it would get its own copy. The card's
  `_waitFiles` waits for the language and the pictures before the first drawing.
- A phone's status bar lies over the page in the Home Assistant app: whatever sticks to or is fixed at the top of the screen leaves it free with `var(--sat)` (styles.js, on `:host`).
  With Home Assistant's top bar hidden the card has the `bar` attribute (`src/panels/statusbar.js`): its page reaches up behind the clock, and the strip `.sbar` hides what scrolls by with
  a moving copy of the page's background (`.sbpage`), so a theme's background rule names both `.app` and `.sbpage`. `src/statusbar.js`: the color the app is told, which
  decides its dark or white icons (`barColor`; pure, unit-tested), put into and taken out of Home Assistant's page (`barTell`).
- What scrolls the page to a card stops under `_stuckH()` (card.js), the measured bottom of the tab bar and a safety alert: never at a fixed distance, since a theme, the labels or a large text size change the bar's height.
- `src/scene.js`: the Three.js scene (`HouseScene`). `src/styles.js`: the stylesheet. `src/core.js`: shared helpers
  and the current model (`MODEL`, `E`, `ROOMS`…, switched with `useModel`); change `FAHR` / `SHARED` / `SMART` only
  through `setFahr` / `setShared` / `setSmart`.
- `src/batch.js`: draws the still, solid pieces of each floor as a few meshes (`batch`; the originals stay on layer 1, for taps); a piece that
  moves or changes its look must be in the scene's list of moving things (`_batch` in scene.js), or it freezes. Undone while Move furniture is on.
- `src/gfx.js`: the 3D graphics setting (`graphics`): Auto / High / Battery saver → a step (pixels, shadows, frames), the meter that steps Auto down, and when
  Battery saver rests (`resting`; pure, unit-tested). At rest scene.js draws nothing and the card has the `rest` attribute, which pauses CSS animations: a new
  decorative loop goes in that list in styles.js (`:host([rest])`).
- `src/replay.js`: Replay the day: history → the state at a moment, the sun's height then, and the picked days and
  times → the range (`dayRange`; pure, unit-tested); `src/panels/replay.js`: its bar and its day and time sheet (its calendar is `_pickCal` in energy.js) (the house is
  drawn above it by `_lens` in scene.js, which never touches the camera). Only
  the scene's `sync` sees the past (the card's `s()` while `_past` is set).
- `src/minigraph.js`: the rooms' 24-hour graphs (`room_graphs`): readings → a line (pure, unit-tested); loaded and drawn by `_rg…` in `src/panels/home.js`.
- `src/vacmap.js`: where a robot vacuum is: its map lined up with the house by room names, or only its room; `src/vacroom.js`: which vacuums can
  Clean this room (both pure, unit-tested).
- `src/usertabs.js`: tabs and cards hidden from some people (`hide_tabs`, `hide_cards`; pure, unit-tested), asked by the card's `_tabHidden` and `_cardHidden` (what draws a card's numbers elsewhere, such as a badge, asks it too).
- `src/planphoto.js`: the floor plan photo traced in the editor (kept in the browser only); `_photo…` in `src/editor.js` draws it.
- The editor's Simple view: `SIMPLE` in `src/editor.js` lists the settings it shows (the class `sh-adv` hides the others): a new main setting goes there.
- `demo/`: the online demo (`npm run demo` → `site/`, not committed): the test page with a house of its own (`demo/house.js`), a pretend Home Assistant
  (`demo/demo.js`: what a tap does, history, energy) and its card editor (`?editor=1`, form fields in `demo/forms.js`). `demo/tabs.js`: the settings and
  made-up devices behind every tab (cameras, calendars, films, Zigbee…). A new feature that needs a device gets a made-up one there, not in the test page.
- `src/panels/access.js`: View only (`view_only`, `view_allow`, `view_pin`): every control goes through the card's `call()`,
  which asks it (`_mayAct` / `_gate`); `more()` shows read-only details to a locked user.
- `src/panels/startview.js`: My view: the Start view sheet (edit mode → 📷 in the 3D view's header) and "Save what I see" (view, floor,
  3D angle) for this device (`devGet('myview')`) or its kind (`my_view`); the card's `_defView` / `_defFloor` and scene.js
  (`_startAngle`) read it. `src/myview.js`: its stored values, checked (pure; also used by the editor).
- `src/safety.js`: safety alerts (`safety`): the smoke, gas, CO and water leak sensors, found by device class, and what warns now (pure,
  unit-tested); `src/panels/safety.js`: the banner on every tab (`_safeSync` on each `_update`), also read by Needs Attention and the room labels in scene.js.
- `src/names.js`: names given on this dashboard, one per entity (`names`, a room's `names`, or a panel row's `name`): read with `dashNames`,
  changed only with `setDashName` (the pencil sheets, the editor's `_nameForm` fields and its Names list); pure, unit-tested.
  An appliance's row and a device follow them too: `standsFor` (the entity whose name is the row's) and `deviceNames` in `src/devcard.js` (→ `MODEL.devNames`); show a device's name
  only with the card's `_dvName`, a piece's with `_pieceName`, and shorten a name only with `tcut` (core.js), which leaves a given one as typed.
- `src/kiosk.js`: kiosk mode (Home Assistant's header / sidebar hidden): `kioskDecide` (pure, unit-tested) and the styles put into
  Home Assistant's page; `src/panels/kiosk.js` runs it on the card (and the held-title way back).
- `src/zigbee.js`: Zigbee2MQTT / ZHA devices → one list (pure, unit-tested); `src/panels/zigbee.js` draws it.
- `src/calendar.js`: calendar events and to-do items → what the Calendar & To-do tab shows (month / week / day ranges, the hour
  grid's layout, the New event form's data, to-do sorting; pure, unit-tested); `src/panels/calendar.js` loads and draws them.
- `src/energysrc.js`: Home Assistant's Energy settings → the meters and power sensors the Energy tab reads, and its numbers (pure, unit-tested). Today's power chart
  is `dayPower`: the power sensors' 5-minute means (`chart` in `energySources`), else the energy meters', whose catch-up after Home Assistant was off is spread
  by `fillGaps`. Totals and costs always come from the energy meters (`_loadETotals` in `src/panels/energy.js`).
- `src/repairs.js`: the entities the card's config names → which are broken → the Spook `repairs.create` / `repairs.remove`
  calls for Home Assistant's Repairs (pure, unit-tested); `_syncHaRepairs` in `src/panels/system.js` sends them.
- `src/appliances.js`: kitchen and laundry appliances (`fridge`, `oven`, `hood`…): sizes, what they stand on (`placeAppliances`,
  called by the model), when one runs (`runs`, also for washing machines) and its door is open (pure, unit-tested), and
  `buildAppliance`, their 3D shapes; scene.js turns, places and animates them (`appls`).
- `src/devcard.js`: which devices are appliances and what each of their entities is for (state, program, time left, temperatures, start / stop,
  options, care), by the integration's `translation_key`, else the entity id (pure, unit-tested with `test/brands.mjs`, made-up devices of
  each brand); `src/devart.js` draws their pictures (SVG); `src/panels/device.js`: their rows in the room panel and their card
  (sheet `ap:<piece number>` / `dev:<device id>`). The brands' status words are `STAGE_WORDS` in `src/appliances.js`.
- `src/relay.js`: a relay with several channels (a Shelly 2.5, a double plug): which of its power and energy readings are one channel's (`inChannel`; pure, unit-tested); used
  wherever a switch's power says whether something runs (devcard.js, gadgets.js, fireplace.js) and by the model's `powerOf`.
  `caughtUp`: a plug's power reading comes seconds after its switch, so a low one counts only once it has had the time; a fan follows its switch alone.
- `src/soon.js`: a tap shows at once: a light, switch, plug or fan switched with `call(…, true)` shows as asked until Home Assistant reports it, or for a few seconds (pure, unit-tested;
  kept by `_flip` in card.js and laid over the states in `_withNames`). Only for a plain on / off: never for a lock, a gate, a pump or an alarm.
- `src/fireplace.js`: a fireplace's entities → what each is for (flame switch, height, speed, color, embers, light, fan, front burner, pilot,
  thermostat, timer), which devices are fireplaces, and `fireState`: how the fire looks now (pure, unit-tested; `fireList` in `src/devcard.js` makes
  its list). `src/fireart.js` draws that state: the 3D piece (`buildFireplace`, moved each frame by `tendFire`: flames are a small shader) and the card's
  picture (`fireArt`, SVG; it moves with `.firesvg` in styles.js). `src/panels/fireplace.js`: its part of the device card (`_fireBits`) and `_fireOf`, a piece's state.
- `src/gadgets.js`: the home's other devices with a piece of their own (`radiator`, `thermostat`, `speaker`, `purifier`… `aquarium`, `desk`) and who is in a bed:
  their sizes and places (on a wall: `wallBehind`, which wall it is, how thick, and what is on its other side; on a table, on a desk that moves), what each of their entities is for (`gadgetRoles`), and how each looks now
  (`gadgetState`, `bedState`; pure, unit-tested). `src/gadgetart.js`: their 3D shapes, moved each frame by `step(state, t, dt)`, which says whether it still
  moves (an idle piece must not); scene.js places them (`gads`). `src/panels/gadget.js`: their part of the device card (`_gadBits`, the thermostat's dial `_gadDial`),
  their words (`_gadSay`) and their badge in 3D (`_gadTag`). Their pictures on the card are in `src/devart.js`.
- `src/stairs.js`: L, U and spiral stairs (`shape`, `turn`, `rail`, `open`): where each step is, the hole in the floor above (`stairWell`), the lines on the editor's plan
  (`stairLines`) and their 3D shape (`buildStairs`); a straight flight stays in scene.js (`_stairs`) (the plan is pure, unit-tested).
- `src/palette.js`: the editor's furniture list: its groups, the group a room starts on and the search's other words for a piece
  (pure, unit-tested). A new piece needs a line in a group and in `WORDS`.
- `src/christmas.js`: the optional Christmas decorations (`christmas`): when they show, the outside walls' string lights,
  where the tree stands, and the cards' pictures (garland, holly, snow… as SVG) with their CSS, `xmasCss` (pure, unit-tested);
  drawn by `setXmas` in `src/scene.js`, and on the cards by the `xmas` attribute (`src/styles.js`) and the `#xcss` style the card fills.
  styles.js can't hold `${}` (its build step minifies it as plain CSS), so CSS built from JS goes there.
- `src/car.js`: the car models list (body shape, size, color), guessing the model, the car device's entities → roles,
  seat levels and steps, and Since last charge (pure, unit-tested); `src/carart.js` draws the car from above and its cabin
  (SVG); `src/panels/car.js` draws the Car tab (car, Climate & comfort, Charging, Since last charge).
- `src/carcost.js`: what charging took and cost: the charger's energy meter, the price from the Energy settings, statistics (hours and
  5 minutes) → charges, months from any day, years (pure, unit-tested); the `_cc…` methods in `src/panels/car.js` load them and draw the
  Charging card's three numbers and the charging history popup (sheet `carhist:charge` / `month` / `year`).
- `src/cameras.js`: a camera's person, car, motion, face and number plate sensors, found by its name or on its device for any brand (pure, unit-tested);
  used by the model and the editor's `_cameraOptions`. Their last 7 days are read by `_loadSeen` / `_lastSeen` in `src/panels/security.js`.
- `src/playback.js`: the cameras' recordings (Frigate): which cameras have some, its events and recordings → marks, a moment's place in a video, the addresses, and which camera
  sees a door (pure, unit-tested); `src/panels/playback.js`: the Cameras card's Live / Playback switch and bar (`this._pb` while it is on: the live views stay unmounted), and the
  clips in the Openings list (`_pbClipCell`). `src/panels/camplayer.js`: the player both open (sheet `.pbp`, state `this._pp`, taps `data-act="pp"` → `_ppDo`): its timeline, days,
  events, Keep, Save clip and Photo; it plays with the same engine (`_pbLoad`, `_pbTick`, `_pbSync`… take the state as an argument). Every way in goes through `_gate('playback')`. `src/panels/scrub.js`: the picture while a
  time bar is dragged: Frigate's hourly preview videos (`.pbscr` over the recording; `P.scrub`), or the recording itself for an hour without one. `demo/frigate.js` is a pretend Frigate and player, for the demo and the browser test.
- `src/faces.js`: face recognition sensors (Frigate, any NVR): the name in a state, the sensors to suggest, and the last face recognised from their history
  (pure, unit-tested); `_faceBadge` in `src/panels/security.js` shows it, `_faceSuggest` in `src/editor.js` suggests them.
- `src/screentime.js`: screen time's numbers: a timer, a duration sensor (History Stats) or a number helper → seconds, a limit
  picker's option ("1 hour") → seconds, "1 h 32 min", and a row's status (pure, unit-tested); `src/panels/media.js` draws the
  Media card's Screen time rows and their sheet.
- `src/people.js`: a room's *People Detected* (`count`): the sensors that count people, found in its area (Frigate, mmWave, counters), and what
  several say together: counts, on / off sensors, phones by room (pure, unit-tested); used by `discoverRoom` / `roleOf` and `src/panels/home.js`.
- `src/appuse.js`: Apps used today (`panels.media.apps`): the app in a TV's attributes, its history → the time of each app, and which limit it
  counts against (`E.media.limits`: an app's own, else the TV's) (pure, unit-tested); `_apuLoad` / `_appsSheet` in `src/panels/media.js`
  read the history and draw the popup (sheet `apps:<tv>`), `_appField` in `src/editor.js` offers the app names.
- `src/tvapp.js`: the app that plays Jellyfin's videos on the TV (`jellyfin_tv.app`: Jellyfin, Moonfin or ask): which one, Moonfin's play link
  and ADB command, and reading Android's answer (pure, unit-tested); `_jfPlay` / `_mfPlay` in `src/panels/media.js` play with it.
- `src/stsetup.js`: what the editor sends Home Assistant to set up a screen time: the History stats answers, the limit picker's options, and the
  time-limit automation, whose templates count as `src/screentime.js` does (pure, unit-tested); `_stSetup` in `src/editor.js` sends it.
  `src/sttrack.js`: the tracker behind Watched today (a Template on / off helper and its History stats sensor): which apps count (`countOf`, also used by
  the popup) and the helper's template, which is `appOf` / `appKey` of appuse.js in Jinja: change them together (pure, unit-tested; `_stTrack` in the editor makes it).
  `src/stblock.js`: its network block (AdGuard Home, Pi-hole 6, a switch): the services, the `rest_command` text to paste and the
  automation's steps; `src/nodered.js`: the same automation as a Node-RED flow (both pure, unit-tested; `_stNet` in `src/editor.js`)
  (the Media panel's folds: `_mediaForms`, `_medFold`, `_screenTimeOptions`).
- `src/drapes.js`: curtains and blinds: the window and the wall they hang on (`hangsOn`, kept as the piece's `hang` by the model), their usual size, and the
  editor's sliders (`drapeNow` / `drapeSet`); a window's glass (`glassOf`) (pure, unit-tested; read by the model, scene.js and the editor).
- `src/doormat.js`: what a door, a cabinet or a counter is made of (`material`; stone only for the last two): the list, default colors, and the grain as grey pixels that `color` tints (pure,
  unit-tested); `_doorMat` / `_doorBox` in `src/scene.js` put it on the door, `slab` / `topped` on a cabinet, counter or table (`top_material`: the top's own), `tableOnWall` a table of `style: wall`.
- `src/model.js`: config + Home Assistant → model (pure, unit-tested). `src/editor.js`: the card editor. `src/i18n.js`:
  translations (`t()`), one file per language in `src/lang/*.js`, downloaded with `loadLang`. A new text needs a line in
  every language (the model tests check it); a new language also needs its room names (`ROOM_WORDS` in `src/model.js`) and furniture words (`src/palette.js`).
- Tests: `test/model.test.mjs` (model), `test/e2e.mjs` (card and editor in a browser, fake WebGL; in parts: `E2E_PARTS=card1,editor` runs only
  those, and it waits with the test page's `settle()` rather than fixed pauses), `test/visual.mjs`
  (real WebGL screenshots, pixel checks; in parts too: `VISUAL_PARTS=house,plan`).
