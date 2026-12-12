# Changelog

Fixes and changes collect under **Unreleased** as they land on `main`.
A release is cut once or twice a week (or on request): the Unreleased notes move under the new version heading, and those notes become the GitHub release text.

## Unreleased

### Fixed

### Changed

### Added

## v0.6.81-beta.2 — 2026-12-12

### Changed

- Terracotta theme: Needs Attention and Devices use the same card colour as the other cards.
- Terracotta theme: a tab with something running (an AC on…) only glows, instead of looking selected.
- Terracotta theme: the pop-ups (details, pickers, the room panel, messages) have the same textured background as the cards.

## v0.6.81-beta.1 — 2026-12-11

### Added

- New Terracotta theme (`theme: terracotta`, or Look & access → Theme): warm earth colours on textured cards, in a dark and a light version.

## v0.6.80 — 2026-12-11

### Fixed

- Home Lab: the temperature box now says "temperature" under its value, like the other boxes.

### Changed

- Card editor: Delete is now a visible button next to Duplicate on the selected room (it still asks first), instead of being hidden in the ⋯ menu.

### Added

- Card editor: garages. A room's new **Garage** setting makes it a **Building** (walls and a roller garage door that rolls up in 3D while its sensor or cover says open) or **Open** (a parking space outside: no walls, just a gate); each gets its car, two side by side when there is room. **Add a garage** puts a ready 6 × 6 m one on the plan, and Doors & windows has a new **Garage door** tool.
- Card editor: a room's new **Walls** switch: off, the room has no walls or railing of its own (a garden, a lawn, a yard), and the rooms it touches keep theirs. Pick **Grass** as its floor for a lawn.
- Card editor: **Add a garden** puts a ready garden on the plan along the front of the house: no walls, grass, with a tree, a hedge and a table you can move or remove.

## v0.6.80-beta.1 — 2026-12-11

### Fixed

- Home Lab: the temperature box now says "temperature" under its value, like the other boxes.

### Changed

- Card editor: Delete is now a visible button next to Duplicate on the selected room (it still asks first), instead of being hidden in the ⋯ menu.

### Added

- Card editor: garages. A room's new **Garage** setting makes it a **Building** (walls and a roller garage door that rolls up in 3D while its sensor or cover says open) or **Open** (a parking space outside: no walls, just a gate); each gets its car, two side by side when there is room. **Add a garage** puts a ready 6 × 6 m one on the plan, and Doors & windows has a new **Garage door** tool.
- Card editor: a room's new **Walls** switch: off, the room has no walls or railing of its own (a garden, a lawn, a yard), and the rooms it touches keep theirs. Pick **Grass** as its floor for a lawn.
- Card editor: **Add a garden** puts a ready garden on the plan along the front of the house: no walls, grass, with a tree, a hedge and a table you can move or remove.

## v0.6.79 — 2026-12-11

### Fixed

- Phones and tablets: popups (the Zigbee list from the Routers ring, a room, the info sheets…) open without the flash: they slide in, and the page behind them is dimmed and blurred.
- Opening the dashboard: the Energy tab is in the tab bar from the start, instead of appearing a moment later and moving every tab along; a Start tab of Energy now opens on Energy.
- Media Server: the Wanted tile counts Radarr's missing movies straight away, without opening the Wanted sheet first (and from every Radarr server).
- Card editor, Look: changing two settings one after the other (such as the title, then the wall height) no longer loses the second change.

### Changed

- Card editor: the Panels step is now **Tabs & panels**: one group per tab in the tab bar's order, with ↑ / ↓ to move the tab, each panel under its tab with a *Found* / *Nothing found* / *Automatic* badge, and the tab's Card order inside it.
- Card editor: the Look step is now **Look & access**: General, Header & tab bar, 3D house, Access, Names and Advanced sections that fold, each showing what it is set to. Short choices (language, appearance, Christmas, tab labels, View only, kiosk…) are segmented buttons, lists to pick several from (header chips, modes on the 3D view, what View only people can still control…) are chips, and the start view and floor are one small table by device. Home Assistant Repairs moved to Advanced.
- Card editor, Rooms: the setup guide is one line once you have rooms (progress, the next step and its button, **Guide** for the whole list); floors, Undo / Redo and the grid share one toolbar row; rooms are cards that show their status (shape, devices, furniture, or what to check); the **Entities** mode is now **Devices**.
- Card editor, Rooms: the selected room's settings are in one panel under the plan: name, area, floor and size on top, **Duplicate**, and **Delete room** in a ⋯ menu that asks first. The floor surface is a row of swatches, Outdoor a switch, and Stairs and the room's floor are segmented buttons.

### Added

- Card editor: a search box on Tabs & panels and on Look & access, to find a panel or a setting by name (it also finds settings that only show once another is on, such as the PIN).

## v0.6.79-beta.10 — 2026-12-11

### Fixed

- Phones and tablets: the one-frame flash as a popup finishes opening is gone (the page behind no longer shows through the popup for a moment).

## v0.6.79-beta.9 — 2026-12-11

### Fixed

- Phones and tablets: popups open without the flash (they slide in instead of fading in over the page), and the page behind them is blurred again.

## v0.6.79-beta.8 — 2026-12-11

### Fixed

- Phones and tablets: the background no longer flashes when a popup opens (the Zigbee list from the Routers ring, a room…). The page behind is now dimmed without a blur.

### Changed

- The card editor popup is back to Home Assistant's usual size.

## v0.6.79-beta.7 — 2026-12-11

### Fixed

- Popups (such as the Zigbee list opened from the Routers ring) no longer make the background flash as they open on Android: the blur behind them now stays steady.

### Changed

- The card editor opens in Home Assistant's large popup, using most of the screen (its shrink button still works).

## v0.6.79-beta.6 — 2026-12-11

### Changed

- Room pop-up: back to the previous layout (light rows with full sliders, nothing folded).

## v0.6.79-beta.5 — 2026-12-11

### Changed

- Room pop-up: a summary line under the room's name (lights on, the AC, open doors, the last motion); quick actions at the top (**All lights off** / **on**, the room's scenes and scripts); temperature, humidity and AC power as a small grid; lights and the room's fan as tiles, two per row, with a level bar to drag; sections show their count and fold, and this device remembers what you folded.

## v0.6.79-beta.4 — 2026-12-11

### Changed

- Card editor, Rooms: the setup guide is one line once you have rooms (progress, the next step and its button, **Guide** for the whole list); floors, Undo / Redo and the grid share one toolbar row; rooms are cards that show their status (shape, devices, furniture, or what to check); the **Entities** mode is now **Devices**.
- Card editor, Rooms: the selected room's settings are in one panel under the plan: name, area, floor and size on top, **Duplicate**, and **Delete room** in a ⋯ menu that asks first. The floor surface is a row of swatches, Outdoor a switch, and Stairs and the room's floor are segmented buttons.

## v0.6.79-beta.3 — 2026-12-11

### Fixed

- Card editor, Look: changing two settings one after the other (such as the title, then the wall height) no longer loses the second change.

### Changed

- Card editor: the Panels step is now **Tabs & panels**: one group per tab in the tab bar's order, with ↑ / ↓ to move the tab, each panel under its tab with a *Found* / *Nothing found* / *Automatic* badge, and the tab's Card order inside it.
- Card editor: the Look step is now **Look & access**: General, Header & tab bar, 3D house, Access, Names and Advanced sections that fold, each showing what it is set to. Short choices (language, appearance, Christmas, tab labels, View only, kiosk…) are segmented buttons, lists to pick several from (header chips, modes on the 3D view, what View only people can still control…) are chips, and the start view and floor are one small table by device. Home Assistant Repairs moved to Advanced.

### Added

- Card editor: a search box on Tabs & panels and on Look & access, to find a panel or a setting by name (it also finds settings that only show once another is on, such as the PIN).

## v0.6.79-beta.2 — 2026-12-11

### Fixed

- Media Server: the Wanted tile counts Radarr's missing movies straight away, without opening the Wanted sheet first (and from every Radarr server).

## v0.6.79-beta.1 — 2026-12-11

### Fixed

- Opening the dashboard: the Energy tab is in the tab bar from the start, instead of appearing a moment later and moving every tab along; a Start tab of Energy now opens on Energy.

## v0.6.78 — 2026-12-10

### Fixed

- Smoother on a PC browser: changes from Home Assistant that come in a burst (power sensors, server monitoring…) are drawn together, at most 4 times a second, while the first one still shows at once; the 3D view draws at most 60 frames a second (also on 120 / 144 Hz monitors) and at most about 2.4 million pixels per frame on a large or high-resolution screen; a cleaning robot vacuum no longer keeps the 3D view at full speed; and the room labels on the 3D view no longer blur what's behind them.
- Home Assistant Repairs: an entity only renamed on the dashboard (`names`), or only given a light effect, place or row order, is no longer listed as used by the card, so a dashboard no longer reports entities it does not show.

### Changed

- The electric car's Charging card moved from the Energy tab to the new Car tab, and now draws your car from the side as the model picked for the Car card (sedan, SUV, hatchback, van, pickup…, in its colour).

### Added

- New **Car** tab: your car with a realistic top-down picture of its model (about 75 models to choose from in the card editor, or guessed from the car's device), tyre pressures, lock, open doors and boot, battery and range, and buttons for unlock, A/C, flash, find car, windows and boot; a **Climate & comfort** popup from the car's A/C button (cabin target, A/C, fresh air, steering wheel and battery heating, seats that step off → low → high); the **Charging** card with Start / Stop charging, charge limit and charging current; and **Since last charge** (battery used, distance driven and consumption). Also 12V battery, next service and software update chips, and a fuel bar for hybrid, petrol and diesel cars. Pick the car's device and the rest is found on it; each card has its own on / off switch in the card editor (Panels → Car).
- Media tab: new **Music** card for Home Assistant's music players (Music Assistant, Sonos, Cast, HomePod and others): now playing with cover art, seek, previous / play / next, shuffle, repeat, volume, source, and Browse library to pick what to play.
- Room popup: in edit mode, the new Reorder button (⇅) lets admins move each section's rows (Lights, Entrance, Plugs, Devices, Sensors, Other) by dragging their grip or with ▲ ▼; ✓ saves the order on this dashboard.
- **Home Assistant Repairs** (with the Spook integration from HACS): entities the card uses that no longer exist or are disabled show in Settings → Repairs at once, like Spook's own dashboard check: one issue per dashboard and kind ("Unknown entities used in: Home", "Disabled entities used in: Home") with the dashboard's icon and a link to it, each entity with the room or tab that uses it ("did you mean …?" for an unknown one), and an "edit the dashboard" link. Issues clear themselves once the entity is back; an entity Spook already lists is not listed twice; unavailable entities stay in Needs Attention. Always on; the card editor's Panels → Home Assistant Repairs lists what is being reported right now.
- **Christmas decorations**, on by default from 1 December to 6 January (card editor → Look → Christmas decorations: only in the season, always, or off): a pine garland with baubles in the header's corner, fairy lights along the header, a Santa hat on the last person's photo and snow on the header chips; pine and holly with berries and pine cones over each card's top corners under snow, warm fairy lights along each card's top and down its sides, a pine swag with a red bow on each tab's main card, a wreath round the open tab's icon, a gold outline on the status pills, a gold frame round the 3D view and light snow falling behind the cards; on the Energy card, the flow lines as strings of bulbs; on popups, snow and pine and holly sprigs along the top. On the 3D house: string lights along the outside walls of each floor and a decorated tree with a star in the living room. The first time they show on a device, admins get a tip on how to turn them off (shown once).

## v0.6.78-beta.8 — 2026-12-10

### Fixed

- Smoother on a PC browser: changes from Home Assistant that come in a burst (power sensors, server monitoring…) are drawn together, at most 4 times a second; the first one still shows at once, so a tap's result isn't delayed.
- Smoother on a PC browser: the 3D view draws at most 60 frames a second, also on 120 / 144 Hz monitors, and at most about 2.4 million pixels per frame on a large or high-resolution screen.
- Smoother on a PC browser: a robot vacuum cleaning no longer keeps the 3D view at full speed (it moves at the 30 frames a second of the other small animations), and the room labels on the 3D view no longer blur what's behind them.

## v0.6.78-beta.7 — 2026-12-10

### Fixed

- Christmas decorations: the wire of the fairy lights down each card's sides now runs through every bulb (on the lower loop the bulbs were floating).
- Christmas decorations: on popups, the pine and holly sprigs are in front of the popup's title bar instead of behind it.

### Changed

- Christmas decorations are now on by default in the Christmas season (1 December to 6 January). Card editor: Look → Christmas decorations → Off turns them off (`christmas: false`).

### Added

- Christmas decorations: the first time they show on a device, admins get a short tip on how to turn them off. It shows only once.

## v0.6.78-beta.6 — 2026-12-10

### Changed

- Christmas decorations, a richer look: pine and holly with berries and pine cones over each card's top corners under thicker snow, warm-white fairy lights looping along each card's top and down its sides, a pine swag with a big red bow and baubles on each tab's main card, fairy lights along the bottom of the header, thicker snow with sparkles on the header chips, a gold outline on the cards' status pills, and on the Energy card the flow lines as strings of bulbs, holly on the Home circle and snow on the totals. The bows under the tab icons and the bow on the open tab's wreath are gone.
- Christmas decorations on popups too (room details, info sheets, the PIN pad): snow along the top edge and pine and holly sprigs in the top corners, with no lights.

## v0.6.78-beta.5 — 2026-12-10

### Added

- Christmas decorations (card editor → Look → Christmas decorations: off, only from 1 December to 6 January, or always): a pine garland with baubles, a bow and fairy lights in the header's corner, a Santa hat on the last person's photo, snow on the header chips, snow, holly and a string of twinkling lights on every card, a bow under each tab icon and a wreath round the open tab's, a gold frame with holly and small lights round the 3D view, and light snow falling behind the cards. On the 3D house: string lights along the outside walls of each floor, a decorated tree with a star in the living room, and falling snow. Off by default.

## v0.6.78-beta.4 — 2026-12-10

### Changed

- Home Assistant Repairs: unavailable entities are no longer raised as repairs ("Unavailable entities used in: …"), as Needs Attention already lists them; only unknown and disabled entities are, and the Unavailable issues raised before clear by themselves.
- Car tab: the Charging card now draws your car from the side as the model picked for the Car card (sedan, SUV, hatchback, van, pickup…, in its colour), in place of the same estate car for every model.

### Added

- Car tab: each card (Car, Charging, Since last charge) has its own on / off switch in the card editor (Panels → Car), each in its own box with the settings only that card uses.

## v0.6.78-beta.3 — 2026-12-10

### Fixed

- Home Assistant Repairs: an entity only renamed on the dashboard (`names`), or only given a light effect, place or row order, is no longer listed as used by the card, so a dashboard no longer reports entities it does not show (e.g. valves listed under "Unavailable entities used in" with "Names" as their place).

### Changed

- The electric car's Charging card moved from the Energy tab to the new Car tab.

### Added

- New **Car** tab: your car with a realistic top-down picture of its model (about 75 models to choose from in the card editor, or guessed from the car's device), tyre pressures, lock, open doors and boot, battery and range, and buttons for unlock, A/C, flash, find car, windows and boot; a **Climate & comfort** popup opened from the car's A/C button (cabin target, A/C, fresh air, steering wheel and battery heating, seats that step off → low → high); the Charging card (moved from the Energy tab); and **Since last charge** (battery used, distance driven and consumption). Pick the car's device and the rest is found on it.
- Car tab: Start / Stop charging, charge limit and charging current sliders on the Charging card; 12V battery, next service and software update chips on the car card; a fuel bar for hybrid, petrol and diesel cars (in place of the battery bar when there is no battery).
- Media tab: new **Music** card for Home Assistant's music players (Music Assistant, Sonos, Cast, HomePod and others): now playing with cover art, seek, previous / play / next, shuffle, repeat, volume, source, and Browse library to pick what to play.

## v0.6.78-beta.2 — 2026-12-10

### Fixed

- Home Assistant Repairs: an entity the card uses that no longer exists (removed or renamed) or is disabled is now reported at once; before, the dashboard had to stay open for 10 minutes, so on a phone it was never reported.

### Changed

- Home Assistant Repairs: problems now show like Spook's own dashboard check: one issue per dashboard and kind ("Unavailable entities used in: Home", "Unknown entities used in: Home", "Disabled entities used in: Home") with the dashboard's icon, a link to it, each entity with the room or tab that uses it (and "did you mean …?" for an unknown one), and an "edit the dashboard" link. An entity Spook's own check already lists is not listed twice, each dashboard keeps its own issues, and the issues raised one per entity before are replaced.
- Home Assistant Repairs is now always on (no switch to turn on, and it works with Needs Attention switched off): with Spook installed, broken entities the card uses show in Settings → Repairs. The card editor's Panels → Home Assistant Repairs lists what is being reported right now.

## v0.6.78-beta.1 — 2026-12-09

### Added

- Room popup: in edit mode, the new Reorder button (⇅) lets admins move each section's rows (Lights, Entrance, Plugs, Devices, Sensors, Other) by dragging their grip or with ▲ ▼; ✓ saves the order on this dashboard.
- Needs Attention: new option "Report problems to Home Assistant Repairs". An entity the card uses that is missing, disabled or unavailable for 10 minutes now shows in Settings → Repairs, naming the room or tab that uses it, and clears itself once the entity is back (needs the Spook integration from HACS).

## v0.6.77 — 2026-12-09

### Fixed

- Needs Attention and the Online / Offline timeline: a Shelly's channels are again listed under the Shelly in one row on newer Home Assistant (which stores them as child devices), not as a row each.
- 3D view: a room's lights no longer shine through walls and closed doors into the rooms next to it; light reaches a neighbouring room only through an open door, an opening, a missing wall, or a half / glass wall, and follows the door as it opens and closes.
- 3D view: a room's flush lamp in the middle shows only when one of its ceiling lights uses it, not as an unlit disc in rooms whose lights are all hanging lights, spots, strips or placed lamps.

### Changed

- Card editor, Look → Kiosk mode: the notes are now one clear panel: a warning when admins lose the bars too, a list of the ways to get the bars back, and a short note on the kiosk-mode plugin. The per-device start view tip is shorter.
- Card editor: a light's own settings now sit in its card — an LED strip's walls and "Where there is no wall" under the strip, and a TV backlight says when the room has no TV to glow around yet.

### Added

- Card editor, Furniture: a piece's colours are now also shown as hex codes under its colour pickers. Type or paste a code (#e2725b), copy one code with a tap, or use Copy colours / Paste colours to give another piece the same colours (each part onto the part of the same name).
- Rooms with two or more ceiling lights, spot groups or LED strips: each one now has its own place in the room (a half, a quarter or the middle; a strip picks its walls), chosen next to the light in the card editor's Entities tab. Places another light of the same kind already has are greyed out, and lights left on Auto spread out on their own, so they never overlap.
- Ceiling lights and spot groups can also go at exact points: pick "Exact spot(s) on the plan" in the Entities tab, then tap the room's plan to put a lamp where it hangs, or add, drag and remove each spot. A point outside the room or too close to another light is refused, with the reason.
- New light type: Hanging light. In 3D it hangs from a ceiling canopy on a cord, with a dome shade, a glowing bulb in the light's colour and brightness, a soft cone of light and a pool of light under it. On its own it hangs over the room's table; like a ceiling light it can go in a zone or at an exact point, and it keeps clear of the room's ceiling lights.
- Kiosk mode: the "Only while this is on" helper shows in the Modes card for admins only, so one tap brings Home Assistant's bars back (turn it off with `tile: false`).
- Card editor: Kiosk mode has a "Create a Kiosk mode helper" button that makes an on / off helper (switched on) and picks it, and warns when admins are hidden too, naming the ways back on the Home Assistant app.

## v0.6.77-beta.5 — 2026-12-09

### Fixed

- Needs Attention and the Online / Offline timeline: a Shelly's channels are again listed under the Shelly in one row on newer Home Assistant (which stores them as child devices), not as a row each.

## v0.6.77-beta.4 — 2026-12-09

### Added

- Card editor, Furniture: a piece's colours are now also shown as hex codes under its colour pickers. Type or paste a code (#e2725b), copy one code with a tap, or use Copy colours / Paste colours to give another piece the same colours (each part onto the part of the same name).

## v0.6.77-beta.3 — 2026-12-09

### Fixed

- 3D view: a room's lights no longer shine through walls and closed doors into the rooms next to it; light reaches a neighbouring room only through an open door, an opening, a missing wall, or a half / glass wall, and follows the door as it opens and closes.

## v0.6.77-beta.2 — 2026-12-09

### Fixed

- 3D view: a room's flush lamp in the middle shows only when one of its ceiling lights uses it, not as an unlit disc in rooms whose lights are all hanging lights, spots, strips or placed lamps.

### Changed

- Card editor, Look → Kiosk mode: the notes are now one clear panel: a warning when admins lose the bars too, a list of the ways to get the bars back, and a short note on the kiosk-mode plugin. The per-device start view tip is shorter.
- Card editor: a light's own settings now sit in its card — an LED strip's walls and "Where there is no wall" under the strip, and a TV backlight says when the room has no TV to glow around yet.

### Added

- Rooms with two or more ceiling lights, spot groups or LED strips: each one now has its own place in the room (a half, a quarter or the middle; a strip picks its walls), chosen next to the light in the card editor's Entities tab. Places another light of the same kind already has are greyed out, and lights left on Auto spread out on their own, so they never overlap.
- Ceiling lights and spot groups can also go at exact points: pick "Exact spot(s) on the plan" in the Entities tab, then tap the room's plan to put a lamp where it hangs, or add, drag and remove each spot. A point outside the room or too close to another light is refused, with the reason.
- New light type: Hanging light. In 3D it hangs from a ceiling canopy on a cord, with a dome shade, a glowing bulb in the light's colour and brightness, a soft cone of light and a pool of light under it. On its own it hangs over the room's table; like a ceiling light it can go in a zone or at an exact point, and it keeps clear of the room's ceiling lights.

## v0.6.77-beta.1 — 2026-12-08

### Added

- Kiosk mode: the "Only while this is on" helper shows in the Modes card for admins only, so one tap brings Home Assistant's bars back (turn it off with `tile: false`).
- Card editor: Kiosk mode has a "Create a Kiosk mode helper" button that makes an on / off helper (switched on) and picks it, and warns when admins are hidden too, naming the ways back on the Home Assistant app.

## v0.6.76 — 2026-12-08

### Fixed

- 3D view: on some Android phones (Pixel 10, Imagination PowerVR graphics) the Home Assistant app turned the 3D view white when it was moved or a room tapped, and then said WebGL could not start. Those phones now get light graphics that only turn off shadows (edge smoothing and the usual sharpness stay); only a phone that still crashes also drops edge smoothing, drawn at a higher resolution so edges stay soft. A crashed view is built again, keeping its angle, floor, tab and open room, and the WebGL message says to reopen the app (#164).
- Card editor: ticking a box or making a choice (such as People with their own setting) no longer makes the list jump; every change keeps the editor where it was scrolled.
- Card editor: the popup on a PC no longer lags: the dashboard's card behind the popup pauses its 3D view while it is open, and dragging on the room plan draws once per frame.

### Changed

- Media Server: the Download queue shows one summary row per app ("N episodes in the Sonarr queue", "N movies in the Radarr queue") instead of listing Sonarr's downloads on the card as well; tap a row for every download and its state.

### Added

- Curtains: a new `curtain` furniture piece (card editor palette) whose pleated panels slide open and closed in 3D with the cover's position.
- Card editor: curtains and blinds placed near a window fit it by themselves (curtains reach 15 cm past each side, so they cover it whole).
- Room popup: covers and valves that support it get a position slider (0–100 %) and a stop button.

Thanks to [@suprexus](https://github.com/suprexus) for reporting the white 3D view in the Android app (#164).

## v0.6.76-beta.3 — 2026-12-08

### Fixed

- 3D view: light graphics on Pixel 10 / PowerVR phones look smooth again: they now only turn off shadows (edge smoothing and the usual sharpness stay). Only a phone that still crashes then also drops edge smoothing, drawn at a higher resolution so edges stay soft (#164).

## v0.6.76-beta.2 — 2026-12-08

### Fixed

- 3D view: on some Android phones (Pixel 10, Imagination PowerVR graphics) the Home Assistant app turned the 3D view white when it was moved or a room tapped, and then said WebGL could not start. Those phones now get light graphics (no shadows or edge smoothing, normal resolution), as does any device whose 3D view crashed once; a crashed view is built again, keeping its angle, floor, tab and open room, and the WebGL message says to reopen the app (#164).

## v0.6.76-beta.1 — 2026-12-08

### Fixed

- Card editor: ticking a box or making a choice (such as People with their own setting) no longer makes the list jump; every change keeps the editor where it was scrolled.
- Card editor: the popup on a PC no longer lags: the dashboard's card behind the popup pauses its 3D view while it is open, and dragging on the room plan draws once per frame.

### Changed

- Media Server: the Download queue shows one summary row per app ("N episodes in the Sonarr queue", "N movies in the Radarr queue") instead of listing Sonarr's downloads on the card as well; tap a row for every download and its state.

## v0.6.75 — 2026-12-07

### Fixed

- Media Server: the Active torrents tile now counts from qBittorrent's own Active and All lists (refreshed every 30 s), so it matches the Torrents sheet instead of lagging behind Home Assistant's sensor.
- Download queue: Sonarr / Radarr states read as words ("Import pending", not "Importpending").

### Changed

- Media Server: the Sonarr / Radarr rows under Downloads sit under their own "Download queue" title, each row says what is happening (Downloading, Waiting to import, Importing, Queued, Paused, Failed…), and the list shows the first 4 downloads, with Show more for the rest.

### Added

- Calendar & To-do tab: browse your calendars by month, week or day (‹ › and Today), show or hide each calendar with its chip, add events, and tap an event for its details: delete it (where Home Assistant allows it; CalDAV calendars such as iCloud or Nextcloud say they can't) or open its location in your maps app. A header badge for today's and/or tomorrow's events opens the tab, and the tab shows a counter while something is on today. Set it up in the card editor under Panels → Calendar & To-do (#154).
- To-do lists (`todo`) on the same tab: tick items off, add them with a due date (and time, on lists that support it), delete them with their bin icon (tap twice), clear the done ones; a To-do tile in At a glance.
- Today & tomorrow card on the Home tab, under At a glance: today's events (finished ones greyed out), tomorrow's ("Put out tonight" for a bin due tomorrow) and the to-do items due by then. Tap its icon or title to open the Calendar tab; the arrow folds it away (remembered on each device). `home: false` shows a Next up tile instead.
- Calendar & To-do options: `mode` keeps the tab to calendars only or to-do lists only (the tab is named and drawn after what it holds), `view` picks the view it opens on, and each calendar and list can get its own colour and name. In the card editor they are grouped into a Calendars box and a To-do lists box.
- Tab order (`tab_order`): put the tabs in the order you like, in the card editor under Panels → Tab order.

Thanks to [@MoaClem45](https://github.com/MoaClem45) for suggesting the calendar and for helping to test and debug it (#154).

## v0.6.75-beta.7 — 2026-12-07

### Fixed

- Media Server: the Active torrents tile now counts from qBittorrent's own Active and All lists (refreshed every 30 s), so it matches the Torrents sheet instead of lagging behind Home Assistant's sensor.

### Changed

- Media Server: the Sonarr / Radarr rows under Downloads now sit under their own "Download queue" title, and each row says what is happening (Downloading, Waiting to import, Importing, Queued, Paused, Failed…).
- Editor: the Calendar & To-do options are grouped: what the tab shows first, then a Calendars box (calendars, view, badge, days ahead, names and colours) and a To-do lists box (lists, names and colours).

## v0.6.75-beta.6 — 2026-12-06

### Changed

- Calendar: on the Today & tomorrow card, tapping the icon or the title now opens the Calendar tab, and the arrow folds the list away or brings it back (remembered on each device).

### Added

- To-do: a new item can have a due time as well as a date, on lists that support it.
- Calendar: tap an event's location in its pop-up to open it in your maps app.

## v0.6.75-beta.5 — 2026-12-06

### Changed

- Calendar: the event pop-up no longer repeats the calendar's name as a separate row (it's already shown under the title).
- Calendar: the Today & tomorrow card on the Home tab now keeps today's finished events, greyed out, instead of dropping them.

## v0.6.75-beta.4 — 2026-12-06

### Fixed

- Calendar: tomorrow's bin collection ("Put out tonight") no longer disappears from the Home tab when something is on today.
- Calendar: where Home Assistant can't delete a calendar's events (CalDAV, such as iCloud or Nextcloud), the event's pop-up now says so instead of just showing no Delete button.

### Changed

- Calendar: the Today & tomorrow card is back on the Home tab, under At a glance: today's and tomorrow's events ("Put out tonight" for a bin due tomorrow) and the to-do items due by then. It replaces the Next up tile; `home: false` (card editor: Panels → Calendar & To-do) brings the tile back instead.

### Added

- To-do: delete an item with its bin icon (tap twice), where the list allows it.

## v0.6.75-beta.3 — 2026-12-06

### Fixed

- Download queue: Sonarr / Radarr states read as words ("Import pending", not "Importpending").

### Changed

- Media Server: the Downloads list shows the first 4 downloads, with Show more for the rest.

## v0.6.75-beta.2 — 2026-12-06

### Changed

- Calendar: the events now have their own tab instead of the pop-up and the Upcoming card on the Home tab (`show` is no longer used); the header badge and the Next up tile open the tab, and the tab shows a counter while something is on today.

### Added

- Calendar & To-do tab: browse your calendars by month, week or day (‹ › and Today), show or hide each calendar with its chip, see an event's details and delete it, and add new events. To-do lists (`todo`) on the same tab: tick items off, add them (with a due date), clear the done ones; a To-do tile in At a glance. Set it up in the card editor under Panels → Calendar & To-do.
- Calendar & To-do: `mode` keeps the tab to calendars only or to-do lists only (the tab is named and drawn after what it holds), `view` picks the view it opens on, and each calendar and list can get its own colour and name in the card editor.
- Tab order (`tab_order`): put the tabs in the order you like, in the card editor under Panels → Tab order.

## v0.6.75-beta.1 — 2026-12-05

### Added

- Calendar panel: upcoming events from your calendars (bin collection, family…), with a header badge for today's and/or tomorrow's events that opens them in a pop-up, or an Upcoming card on the Home tab. Set it up in the card editor under Panels → Calendar (#154).

## v0.6.74 — 2026-12-04

### Fixed

- Update pop-up: the changelog shows again on newer Home Assistant (it showed `[object Object]`), with Home Assistant's update notices (e.g. a firmware warning) above it.
- Power Now sheet: the "Sending … to the grid" line no longer shows a stray `<bdi>` tag.

### Changed

- Needs Attention and the Online / Offline timeline: a device's channels (e.g. a Shelly's Channel 1 and 2) are shown in the main device's row instead of as separate devices, also when only a channel is offline; hiding the main device hides its channels too. Devices behind a hub keep their own rows.

## v0.6.74-beta.3 — 2026-12-04

### Fixed

- Update pop-up: the changelog shows again on newer Home Assistant (it showed `[object Object]`), with Home Assistant's update notices (e.g. a firmware warning) above it.

## v0.6.74-beta.2 — 2026-12-03

### Fixed

- Power Now sheet: the "Sending … to the grid" line no longer shows a stray `<bdi>` tag.

### Changed

- Needs Attention and the Online / Offline timeline: a device's channels (e.g. a Shelly's Channel 1 and 2) are shown in the main device's row instead of as separate devices, also when only a channel is offline; hiding the main device hides its channels too. Devices behind a hub keep their own rows.

## v0.6.73 — 2026-12-02

### Fixed

- Doors: the bubble shown when you tap a door's bar no longer disappears when the minute changes.
- Card editor: a panel's settings no longer fold shut when you pick an option that adds or removes fields (e.g. the stability ranking or the first integration in Online / offline timeline); every panel now stays open.

### Changed

- The Water & Garden tab is named after what it shows: "Water" when only the water card is on, "Garden" when only irrigation is on, and "Water & Garden" when both are.
- Online / Offline timeline: the stability ranking's rows setting (`ranking_rows`, 0 for all) now works in every layout, with Show all / Show less.

### Added

- Kiosk mode (`kiosk`; card editor: Look → Kiosk mode): hide Home Assistant's top bar and/or sidebar for admins, everyone else or named people, only on some devices or while an entity is on. No plugin needed; when the kiosk-mode plugin is installed and the dashboard has its `kiosk_mode` block, that block decides. Hold the 3D view's title, or add `?disable_km` to the address, to get the bars back.
- Online / Offline timeline: each device in the stability ranking (and the device you follow) gets a strip of the whole window with its outages in red where they happened.
- Online / Offline timeline: devices pinged by the Device Pulse integration are watched through their ping sensor (`device_pulse`, on by default): offline while the pings fail.
- Online / Offline timeline: "Events shown before Show more" (`fold_events`) shows only the first events, with a Show N more / Show less button for the rest.
- Online / Offline timeline: a new layout, "Two sides; one column on phones" (`layout: auto`), and drops that happen while you watch slide in.

## v0.6.73-beta.4 — 2026-12-02

### Fixed

- Online / Offline timeline: "Events shown at most" and the shortest drop shown (`max_events`, `min_offline`) work again (since v0.6.73-beta.2 they were ignored: every event showed, blips included).

### Changed

- Online / Offline timeline: the stability ranking's rows setting (`ranking_rows`, 0 for all) now works in every layout, with Show all / Show less.

### Added

- Online / Offline timeline: "Events shown before Show more" (`fold_events`) shows only the first events, with a Show N more / Show less button for the rest.

## v0.6.73-beta.3 — 2026-12-02

### Fixed

- Card editor: a panel's settings no longer fold shut when you pick an option that adds or removes fields (e.g. the stability ranking or the first integration in Online / offline timeline); every panel now stays open.

## v0.6.73-beta.2 — 2026-12-02

### Fixed

- Online / Offline timeline: "Two sides" stays two sides on phones again (since v0.6.73-beta.1 it turned into one column there). The new layout "Two sides; one column on phones" (`layout: auto`) does that instead.

## v0.6.73-beta.1 — 2026-12-02

### Fixed

- Doors: the bubble shown when you tap a door's bar no longer disappears when the minute changes.

### Changed

- The Water & Garden tab is named after what it shows: "Water" when only the water card is on, "Garden" when only irrigation is on, and "Water & Garden" when both are.

### Added

- Online / Offline timeline: each device in the stability ranking (and the device you follow) gets a strip of the whole window with its outages in red where they happened.
- Online / Offline timeline: devices pinged by the Device Pulse integration are watched through their ping sensor (`device_pulse`, on by default): offline while the pings fail.
- Online / Offline timeline: on a phone-sized card the two sides become one column, and drops that happen while you watch slide in.
- Kiosk mode (`kiosk`; card editor: Look → Kiosk mode): hide Home Assistant's top bar and/or sidebar for admins, everyone else or named people, only on some devices or while an entity is on. No plugin needed; when the kiosk-mode plugin is installed and the dashboard has its `kiosk_mode` block, that block decides. Hold the 3D view's title, or add `?disable_km` to the address, to get the bars back.

## v0.6.72 — 2026-12-01

### Fixed

- Online / Offline timeline: offline and back-online events sit on their two sides of the line again (since v0.6.71 every event was stacked full width).

## v0.6.71 — 2026-12-01

### Fixed

- Tab bar on phones: a long tab name (Water & Garden) ends in "…" again; a style from the Online / Offline timeline had leaked onto the tab labels.
- Zigbee map: "Scanning…" now shows the moment a scan starts.

### Added

- Media Server: tap Active torrents to see qBittorrent's torrents in a popup (Active / All): state, progress, time left, ratio and when each was added.
- Online / Offline timeline: pick integrations to watch every device of theirs (Panels → Online / offline timeline → Integrations), on top of the usual list or instead of it.

## v0.6.70 — 2026-12-01

### Fixed

- Doors timeline: on desktop, hovering an opening on a door's bar now shows its time and duration.

### Changed

- Energy history: more space between the Net Imported / Exported box and the chart under it.

### Added

- Needs Attention: tapping an update opens a popup with its changelog and an Update button; once tapped, a progress bar shows the download and install.
- System tab: new Online / Offline timeline card showing when each device went offline and when it came back (and for how long). Tap one to follow that device; set the span, layout, devices and short-drop filter under Panels → Online / offline timeline.
- Online / Offline timeline: a stability ranking (most drops or longest time offline, with % up), shown folded or in full under the timeline, above it, as its own tab, alone, or off.
- Online / Offline timeline: Zigbee devices and Cloudflare tunnels are included (each can be switched off), and ignore windows (e.g. 03:00-03:30) leave out drops from a scheduled nightly reboot.

## v0.6.69 — 2026-11-30

### Fixed
- Swiping left / right to change tab now also works on the footer and the empty space under a short tab's cards (e.g. Water & Garden), not only on the cards.
- With no mode ticked in Look → Modes on the 3D view, the “lights on / off” legend no longer shows on the 3D view.

### Changed
- Energy History: a cleaner header. The periods are one row of equal buttons, and the period sits in a ‹ › bar with its dates under it (or a button back to today / this week… when looking at an earlier one).
- Energy History: tapping a bar now shows that hour's (day's, month's) use in the device list under the chart, sorted by use, with its total and net import / export; “Whole period” goes back.

### Added
- Arabic room names: rooms named *غرفة المعيشة*, *المطبخ*, *الحمام*, *غرفة النوم*, *الحديقة*, *الدرج*… get the same icon, floor, outdoor setting and automatic furniture as their English names, with or without short vowels (and أ / ا, ة / ه written either way). The setup guide sizes them the same way too.
- Energy History: a Custom period. Pick From and To dates, or 7, 30, 90 or 365 days; one day shows hours, up to 92 days shows days, longer shows months.
- French: the card and its editor are translated. They follow a French Home Assistant, or pick it with `language: fr` (card editor: Look → Language). Thanks to [@oallain](https://github.com/oallain) for the French translation (#124).
- French room names: rooms named *Cuisine*, *Salle de bain*, *Chambre*, *Jardin*, *Escalier*… get the same icon, floor, outdoor setting and automatic furniture as their English names, with or without accents. The setup guide sizes them the same way too. Thanks to [@oallain](https://github.com/oallain) (#126).

## v0.6.68 — 2026-11-28

### Changed
- Tab bar: counters sit on the corner of the tab's icon, so tabs no longer change width when one appears. A counter now means something needs attention (doors open, water tank low, alerts). Something running (AC, car charging, TV playing) makes the icon glow in its colour instead.
- Tab bar on phones: icons only by default, with the tabs sharing the bar's width, so every tab and its counter stays in view without scrolling.

### Added
- A “tab_labels” option (card editor: Look → Tab bar labels): icons and labels, icons only on phones (default), labels everywhere, icons only, or small labels under the icons on phones.
- A “tab_badge” option (card editor: Look → Tab counters): show the tab counters on the top or the bottom corner of the icon.

## v0.6.67 — 2026-11-28

### Fixed
- Phones: a room with no temperature now keeps its label on the 3D view while its AC is on, a door is open, a lock is unlocked, a phone is charging or a plug is in use (before: only lights and motion).

### Added
- A “phone_badges” option (card editor: Look) to choose what keeps a room’s label on the 3D view on phones, including “always” for every room.

## v0.6.66 — 2026-11-28

### Added
- Media Server: a “Shows and Movies count” option in the card editor: show everything in Sonarr / Radarr (unreleased included, as before), only what is in Jellyfin / JellyHA / Plex, or both as “in library / total”.

## v0.6.65 — 2026-11-28

### Added
- Media Server: Plex support. What's playing on your Plex apps shows under Now Watching (alongside Jellyfin), Shows / Movies counts come from Plex's library sensors when there's no Sonarr / Radarr or Jellyfin, with both servers the client count reads “N Jellyfin clients”, and Plex has its own switch under Found from in the card editor.

## v0.6.64 — 2026-11-27

### Fixed
- Water tank trend: a tank that is draining now no longer shows as filling because the pump filled it earlier in the trend window; the rate and time left follow the latest fill or drain only.
- Zigbee device list: a long status such as “Router offline · 3 h” is no longer cut off.
- Zigbee mode on the 3D view: the coordinator no longer carries a name that could cover a device's name next to it (it is the big teal dot; its name shows on hover).

### Changed
- Tapping a tab in the tab bar now swaps to it like a swipe does (it slides in) and takes you back to the top of its cards.
- README: Zigbee, View only and the new choices in the overview, and new screenshots (the System tab with Zigbee, the Zigbee network map, Zigbee mode on the 3D house).

## v0.6.63 — 2026-11-27

Everything since v0.6.62, including the two betas (their notes are kept below).

### Added
- Zigbee (System tab): your Zigbee2MQTT or ZHA network at a glance. A Summary (online devices, routers, healthy devices, coordinator, weakest link, quietest device, lowest battery), a Device list with problems first, and a pop-up with every device, its link quality, last seen, power and details; Needs Attention gets *Zigbee Offline* and *Weak Zigbee* sections. Choose the views, alerts and weak-signal limit in the card editor (Panels → Zigbee).
- Zigbee network map: coordinator, routers and end devices with each link's quality; tap a device for its way to the coordinator, hop by hop. *By area* groups devices by area, *Names* shows every device's name without overlaps, and *Scan network* draws a fresh map (opening the map also scans when the last map is 10 minutes old or more; can be turned off). Devices behind an offline router show as *Router offline* in Needs Attention.
- Zigbee mode on the 3D view: devices as dots in their rooms and links as arcs over the house; rooms with an offline device turn red, with a weak one amber. Tap a dot for the device.
- View only: pick who can look but not control (everyone who is not an admin, or chosen people) and what they can still control (lights, media…). An optional PIN unlocks the rest until the card is left alone, and the PIN pad closes by itself. A long press shows a device's details without its controls (card editor: Look → View only).
- Card order: put the cards of each tab in the order you want (Panels → Card order).
- 3D view: choose which mode buttons show (Lights, Climate, Presence, Zigbee) and which one it opens on (Look → Modes on the 3D view).
- Header chips: choose which chips show at the top (weather, alarm, doors, locks, lights, inside temperature, power, people; Look → Header chips).
- Water: a *Tank trend from the last* option (2, 6, 12 or 24 hours).
- Card editor: many YAML-only options can now be set in the editor: locks, gates, irrigation zones, Energy rows and the card's language; each device's name, icon, charging sensor and tracker; the Proxmox node shown first; which entities count as unavailable; a gate's open / closed words and a car's “parked” state.

### Changed
- Sweet Home is now in the Home Assistant Marketplace's default store: search for it there, no custom repository needed.
- The Zigbee pop-up is much wider on desktops and taller on tablets and phones.
- Water: the tank trend now looks at the last 6 hours by default instead of 2, for a steadier estimate.

### Fixed
- At a glance: the Home Lab, Water Tank, Cameras and TV tiles no longer show when their panel is switched off.
- Header: the alarm, doors and locks chips hide with Security switched off, the inside temperature with Climate off, and power with Energy off.

## v0.6.63-beta.2 — 2026-11-27

_Beta (pre-release): shown in HACS only with “Show beta versions” turned on for Sweet Home. Adds to v0.6.63-beta.1 below._

### Changed
- Zigbee: the Zigbee pop-up (devices and network map) is much wider on desktops and taller on tablets and phones, so the map is easier to read.

### Added
- View only: pick who can look but not control (everyone who is not an admin, or chosen people), what they can still control (lights, media…), and an optional PIN that unlocks the rest until the card is left alone; the PIN pad closes by itself after a while. A long press shows a device's details without its controls (card editor: Look → View only).
- Card order: put the cards of each tab in the order you want (card editor: Panels → Card order, or `card_order` in YAML).
- 3D view: choose which mode buttons it shows (Lights, Climate, Presence, Zigbee) and which one it opens on (card editor: Look → Modes on the 3D view, or `view_modes`).

## v0.6.63-beta.1 — 2026-11-27

_Beta (pre-release): shown in HACS only with “Show beta versions” turned on for Sweet Home._

### Changed
- Sweet Home is now in the Home Assistant Marketplace's default store: search for it there, no custom repository needed.
- Water: the tank trend (rate and “empty in / full in”) now looks at the last 6 hours by default instead of 2, for a steadier estimate.

### Added
- Zigbee (System tab): your Zigbee2MQTT or ZHA network at a glance. A Summary (online devices, routers, healthy devices, coordinator, weakest link, quietest device, lowest battery), a Device list with problems first, and a sheet with every device, its link quality, last seen, power and details; Needs Attention gets *Zigbee Offline* and *Weak Zigbee* sections. Choose the views, the alerts and the weak-signal limit in the card editor (Panels → Zigbee).
- Zigbee: a Network map (System tab card and a tab in the Zigbee sheet): coordinator, routers and end devices with each link's quality; tap a device for its way to the coordinator, hop by hop. *Scan network* asks Zigbee2MQTT for a fresh map (ZHA's comes from its own neighbour tables), *By area* groups the devices by area, and devices behind an offline router show as *Router offline* in Needs Attention.
- Zigbee mode on the 3D view: your Zigbee devices as dots in their rooms and their links as arcs over the house, coloured by link quality; rooms with an offline device turn red, with a weak one amber. Tap a dot for the device.
- Water: a *Tank trend from the last* option (`trend_hours`: 2, 6, 12 or 24 hours) sets how much history the tank trend uses.
- Card editor: options that were YAML only can now be set in the editor: each lock's name, kind and icon, and each gate's name and kind (Panels → Security), each irrigation zone's name and watering time (Panels → Irrigation), extra rows and meters to leave out on the Energy card (Panels → Energy), and the card's language (Look → Language).
- Card editor: each device's name, icon, charging sensor and tracker (Panels → Devices), the Proxmox node shown first when there are several (Panels → Home Lab), and which kinds of entities and integrations count as unavailable, plus batteries to leave out (Panels → Needs Attention).
- Card editor: a gate read by a text sensor (such as Frigate's state classification) takes the words that mean open and closed (Panels → Security), and a car takes the exact state of its sensor that means parked (Furniture).

## v0.6.62 — 2026-11-25

### Added
- Floor plan: a **Fence** kind for separate walls (posts, rails and boards), and a **Gate** in Doors & windows that cuts the fence and swings open with its sensor or cover.
- Floor plan: type the exact width (m) of a door, gate, window or open passage.
- Doors: a *Timeline span* option (`doors_hours`) shows the last 6, 12, 18 or 24 hours on the timeline; the counts and the list of openings follow it.

## v0.6.60 — 2026-11-25

### Fixed
- After editing and saving the dashboard with a room open, the room panel no longer shows as an empty bar over the 3D view.
- Media Server: the torrents tile is labelled "Active torrents" instead of qBittorrent's raw status ("Up Down").
- Doors timeline: the bubble for a tapped opening now points at it and outlines its door's bar, so it no longer looks like it belongs to the door above.

### Changed
- Media Server: the Wanted tile counts Radarr's missing movies as well as Sonarr's episodes; its sheet has Shows and Movies tabs, and a tab with nothing wanted is hidden.

### Added
- Media Server: tapping a Sonarr or Radarr queue row opens a Download queue sheet listing each download (poster, progress, status, time left, size), with Shows and Movies tabs.

## v0.6.59 — 2026-11-25

### Fixed
- A house with no rooms yet sometimes showed an empty 3D view instead of the *No rooms yet* guide when another Sweet Home card on the same dashboard was busy while it started.

### Changed
- Security: checked again that every entity name, attribute and state the card writes into its HTML is escaped, including the Water pump tiles, the Energy card's consumers and the Jellyfin sheets' subtitle (escaped since v0.6.42). The automated check (every friendly_name and state set to HTML markup) now also covers the Doors details view and the lists of openings.

## v0.6.58 — 2026-11-24

### Changed
- Security → Doors: Show details no longer swaps to a separate list. The same rows open a second line (openings today, when the door last opened or since when it is open), turn into cards and show the Open now / Last hour / Earlier titles, with smooth CSS transitions; nothing is redrawn, so it no longer flickers or shows rows cut in half.

### Added
- Security → Doors: a *Timeline bars* option (`doors_timeline`, card editor: Panels → Security, shown with the timeline): `fill` (default, each bar runs from its door's name to its time) or `aligned` (every bar on one scale, with -24 h / -12 h / now under them).
- Security → Doors: tap *openings* for a list of every opening in the last 24 hours, newest first by day, with each door, the time and how long it stayed open; *Busiest* lists that door's openings and *At night* the ones between midnight and 5 am.

## v0.6.57 — 2026-11-24

### Changed
- Security → Doors: smoother switch between the timeline and the list. Only the Doors block is redrawn (the alarm and lock tiles above it no longer redraw, so it starts at once); the list's rows unfold from the timeline rows; the summary, group titles and row cards fade out instead of vanishing; the Show details button rides on the bottom edge and its arrow turns.
- Security → Doors timeline: each bar now starts right after its door's name and runs to the time on the right, with no empty gaps (the -24 h / -12 h / now labels are gone).
- README: new screenshots (the Doors timeline and list, the animation between them, and the light look) and the newer features: Doors view, update progress, live tab counters, the light look.

### Added
- Security → Doors timeline: tap a door's bar to see the opening nearest your tap, when it was and how long it stayed open ("14:32 · 4 min"); on a computer, hover a mark.

## v0.6.56 — 2026-11-24

### Added
- Security tab: Doors now show the last 24 hours as a timeline, and Show details opens a list with when each door last opened and how often today. Choose timeline, list or both with the new Doors view option.

## v0.6.55 — 2026-11-24

### Fixed
- The System tab's counter now shows Home Assistant repairs as soon as the dashboard loads, without opening the System tab first.
- The Security tab's counter now follows a gate or garage door opening or closing right away, not on the 30-second refresh.

## v0.6.54 — 2026-11-24

### Changed
- Needs Attention and the System tab's counter follow changes within a second (an update's progress, a battery, a device going offline or coming back, Home Assistant repairs), instead of refreshing every 30 seconds.

## v0.6.53 — 2026-11-24

### Fixed
- Phones: pressing a tile or button no longer shows the browser's grey rectangle around it (it ignored the rounded corners); the card's own press effect shows instead (a small press-in, and a slight darkening in the light look).

### Added
- Needs Attention → Updates: an update being installed shows a progress bar and its percentage (Home Assistant's update progress), "Updating to <version>", and a moving bar when no percentage is reported; it follows the progress live.

## v0.6.52 — 2026-11-22

### Fixed
- Arabic: the header chips (weather, doors, locks), pickers, door pills, lock badges, the tip and the Jellyfin back button have their spacing mirrored: the tight side is next to the icon, on the right.
- Arabic: dates a sensor gives as text ("27 Nov at 4:00 AM", next watering, reminders) are written in Arabic and in the right order; the water tank pill ("1.8%/h · empty in ~37 h", full in, steady) is translated and no longer scrambled; sensor values with a unit ("12.5 L/min") keep their order.
- Arabic: more text translated: alarm Night / Trip, camera LIVE / MOTION, "Tap again to update / unlock", the solar chart legend and Peak, Climate "N running" / target / AC mode, Home Lab updates / VMs / containers / "Show more · N servers", the Swap sheet, device charging / on battery / at home, Media Server watching / clients, TV state, episode and movie details, the Daily limit picker, and durations (min / h / days).

## v0.6.51 — 2026-11-22

### Fixed
- Arabic: the Needs Attention card's section titles (Low Batteries, Weak WiFi, Repairs, Tunnels), "+N more", "Offline", "N parts offline", "Updating" and Home Lab's "Stopped" are translated.

### Added
- `room_backdrop` option (Look, on by default): on phones the 3D view behind an open room is blurred and a tap outside the room closes it. Off: no blur, and a tap on another room switches to it.

## v0.6.50 — 2026-11-22

### Fixed
- Room panel: white in the light look (dark glass in the dark look), and on phones the 3D view behind the open panel is dimmed and blurred so the panel stands out (light and dark looks).

## v0.6.49 — 2026-11-22

### Fixed
- Light look: the room panel over the 3D view is frosted light glass that shows the house blurred behind it (it was a heavy dark block), with readable temperatures.
- Arabic on phones: the room panel fills the width and is centred (it shrank to its content), and slider fills start on the right with their thumb.
- Arabic: the clock's "ص" / "م" (AM / PM) was cut off at the bottom. The gradient on the clock was painted only inside its tight line box, so the part of the letter below the line disappeared.

## v0.6.48 — 2026-11-22

### Fixed

- Arabic: swiping between tabs now goes the right way. The next tab is to the left, so swipe right to open it, and the tab slides in from the left.
- Arabic: numbers with units and English option names keep their order. "-75 dBm" and "-175 kWh" no longer show as "dBm 75-" and "kWh-", and option names such as "2 hours", "30 min" or "1 Week" show as the entity has them, number first, instead of "hours 2". Weekdays are translated.
- Arabic: more texts translated: the weather condition, Energy History's Day / Week / Month / Year, the solar forecast's "Tomorrow", "still to come today" and "peak at", the AC's swing chips, "Daily limit", the picker's title, and the lock tiles' state. The greeting uses the Arabic comma.
- Arabic: the pop-up sheets (option pickers, weather, lights…) and messages are laid out right to left too: title on the right, close button on the left, options aligned to the right.
- Arabic: times such as "15 min" and "15 min ago" (motion, Needs Attention, last changed) are now in Arabic ("15 دقيقة", "قبل 15 دقيقة"). They follow the card's language through the browser's own formatting.
- Arabic on phones: the people's pictures no longer cover the clock (they move to the left), and back / forward arrows point the right way.

## v0.6.47 — 2026-11-21

### Fixed

- Light look: the water tank's level ("80.0 %") was dark navy on the blue water. It is now white on the water and dark on the empty glass above it, whatever the level. "Quality" under it is translated too.

## v0.6.46 — 2026-11-21

### Fixed

- Energy flow: a bubble now glows only while power flows through it. Before, Solar and Home always glowed (Solar even at 0 W at night) while the Grid and the devices never did. Now Solar glows while producing, the Grid while importing (blue) or exporting (green), and Home and each device while using power.
- Light look (and Sweet Home 3D in a light theme): the Lights / Climate / Presence switch had a muddy grey track and its selected option barely stood out. It now has a soft light track with the selected option on a white pill, and darker labels. The media artwork placeholder is light too.
- Arabic: about 130 texts that were always shown in English are now translated. They include panel and section titles (Energy History, Media Server, Coming Up, Library, Storage…), buttons (Show all, Reboot, Reconnect…), status words (Downloading, Importing, Stopped…), alarm states, AC modes, Home Lab gauges and the option chips. A new test checks every tab for English text left untranslated.

### Changed

- Faster loading: the card file is about 20% smaller (1.40 MB → 1.14 MB; 420 KB → 344 KB compressed). It now takes only the parts of three.js the 3D view uses, and the card editor is its own file (`sweet-home-editor.js`), downloaded only when you edit the card. Manual installs need both files next to each other.

### Added

- Several servers of the same kind are all used. **Media Server:** two Sonarr, Radarr or qBittorrent servers (for example a 4K Radarr) add up their shows, movies, wanted, speeds and torrents, and combine their queues, calendars and storage; the editor's *Found from* list says *2 servers*. **Home Lab:** with several Proxmox nodes, one chip per node switches the gauges; `homelab.node` sets the one shown first.
- The full Sweet Home dashboard has a **light look**: `appearance: light`, or `auto` to follow your Home Assistant theme (light or dark). Set it in the card editor under Look → Appearance. Panels, tabs, header and pop-ups turn light, with darker accent colours so text stays readable; the 3D view stays dark. Dark stays the default and looks the same as before.

## v0.6.45 — 2026-11-21

### Fixed

- card-mod: styles added with `card_mod:` are no longer lost when the card is edited (they were removed each time the card redrew itself, until the page was reloaded).

### Added

- Sweet Home 3D follows the dashboard theme, light or dark, like the cards around it. It is drawn inside Home Assistant's card (`ha-card`), so it takes the theme's card background, corners, border and shadow, as well as card-mod theme rules and `card_mod` `ha-card` styles. Its title, buttons and room pop-up use the theme's text colours; the 3D picture stays dark, like a camera image.
- README: a *Styling* section with the card's colour variables, the parts to style with card-mod, and examples.
- Sweet Home 3D: **room zoom**. The new `room` option (card editor → Look → *Zoom on one room*) opens the card framed on one room, on its floor, with no floor buttons. Closing a room's pop-up, or tapping the 3D / floor plan buttons, comes back to it.

## v0.6.44 — 2026-11-20

### Fixed

- Energy History: *Show all* is the first button of the legend, so it sits on the top row instead of dropping onto a line of its own when it doesn't fit after *Other*.
- Media Server: Downloads, Coming Up and Wanted no longer show empty tiles when qBittorrent, the calendars or Sonarr aren't installed.

### Added

- **Sweet Home 3D**, a new card (`custom:sweet-home-3d-card`) with only the 3D view, to place among your other cards. Tapping a room opens its controls as a pop-up over the dashboard. It resizes in Sections views, and `height` sets its size elsewhere. Its editor has the Rooms and Look steps, using the same `house` settings as the full card.
- Card editor → Panels: a **Found from** list on Energy, Media Server and Home Lab shows each integration the panel reads (Forecast.Solar, Jellyfin, JellyHA, Sonarr, Radarr, qBittorrent, Proxmox VE). Each one is marked found (with how many entities) or not found (with a hint). Found ones get an on/off switch that hides their part of the card, for example qBittorrent off hides Downloads.

## v0.6.43 — 2026-11-20

### Fixed

- 3D view: a light set as the *TV backlight* (room → lights) now glows around the room's TV. It needed a hand-written `tv_glow` position before, so picking it in the editor showed nothing. The glow follows the TV's place, size and facing; a `tv_glow` written by hand is kept.

### Added

- 3D view: the TV's screen shows a picture while the TV is on: the cover art of what's playing (from Home Assistant), else a lit screen. It fades out when the TV is off.

## v0.6.42 — 2026-11-20

### Fixed

- Security: entity names and states are always shown as text. A few places put them into the page as HTML (a pump's name on the Water card, a device's name in the Energy card's list, the TV's name in the Jellyfin sheets and every sheet's title, and a few Sonarr / qBittorrent counts), so a name containing markup could be rendered as HTML.

### Changed

- Media Server: with *Jellyfin + JellyHA*, the clients count next to Now Watching comes from JellyHA's active sessions (`sensor.jellyha_active_sessions`) instead of every connected client; with *Jellyfin* it stays `sensor.jellyfin_active_clients`. Panels → Media Server has a *Clients count* picker to choose another sensor.

### Added

- Home Lab: Panels → Home Lab has pickers for CPU, Memory, Disk, Swap, Temperature, Containers, VMs and Updates (empty: found from the Proxmox node as before), a *Show every container and VM automatically* switch (on by default) and a *Servers* list: pinned at the top while the switch is on, the only servers shown when it is off.
- Card editor: Panels → Media has pickers for the screen-time limits (watched today, daily limit, limit picker, Block and Force Unblock switches), and a new *TV light* panel picks the TV backlight and its mode / effect selectors (switching it off hides its card). Both used to need YAML.
- Card editor: Panels → Energy has an *Energy stored* picker; the chosen sensor shows as *Stored* next to Today / Month / Year on the Energy card. Not set (or the sensor is gone): no Stored box.

## v0.6.41 — 2026-11-19

### Fixed

- Room lights: a dimmable light's brightness % shows once, on its row; the extra % next to the slider is gone, and the row's % follows the slider while you drag it.

### Changed

- Energy card: Month and Year now come from Home Assistant's Energy data (like Energy History) by default, with a switch in Panels → Energy. The Month / Year sensor fields show only when the switch is off, and only then are those sensors used.

## v0.6.40 — 2026-11-19

### Fixed

- Room badges: a plug that is on (a fan, a heater, a kettle…) shows its own icon instead of a charging battery; the battery now shows only for a charger that is charging. The icon is drawn plain, like the badge's other icons (it was shown inside a tile).
- 3D doors: a door now opens to the side its arc shows on the floor plan. Doors drawn right-to-left or top-to-bottom used to open the opposite way.
- Energy card: tapping Home, Solar or Grid with no sensor of its own does nothing, instead of opening an empty "null" dialog; no tile opens a details dialog for a missing entity any more.
- Media Server: tapping a movie or an episode to play it on the TV no longer starts it on a phone that has Jellyfin open: a phone or tablet app is never picked when there is a TV to open Jellyfin on.

### Added

- Media Server: *Jellyfin integration* (Panels → Media Server): *Jellyfin* or *Jellyfin + JellyHA*. With *Jellyfin + JellyHA*, Now Watching, the client count and the Shows / Movies library come from JellyHA, and a tapped movie or episode is played on the TV through the official Jellyfin integration. Not set: Jellyfin when it is installed, else Jellyfin + JellyHA.
- Media Server: a *Quick Connect* switch (Panels → Media Server) for a TV whose Jellyfin app signs in with Quick Connect. After the card opens Jellyfin on the TV, the sheet asks you to sign in there and sends the video when you tap *I've signed in · Play*.
- Card editor: Panels → Energy has a *Current* picker; the chosen sensor is shown next to Home on the energy flow (e.g. *Home · 2.2 A*). Not set: Home shows just its power, as before.

## v0.6.39 — 2026-11-19

- Water: pump tiles show running time, power or both; turning a pump on takes 1 or 2 presses.
- Cameras: the face badge shows the recognised name or "No face", and no empty badge in the header.
- Editor: pick the face recognition sensor in the Security panel.
- Edit mode: no pencil on panels and rooms with nothing to rename.
- Rename · Devices lists every device and renames what the panel shows.
- Needs Attention: "Tap again to hide it" sits on the eye button.
- Home Lab: drag the servers to arrange them; the temperature field is labelled CPU temperature.
- Jellyfin: play on the TV with no setup, and say why when it can't.
- TV source: "Android TV Launcher" presses Home on ADB players.
