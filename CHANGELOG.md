# Changelog

Fixes and changes collect under **Unreleased** as they land on `main`.
A release is cut once or twice a week (or on request): the Unreleased notes move under the new version heading, and those notes become the GitHub release text.

## Unreleased

### Fixed

### Changed

### Added

## v0.6.100-beta.1 — 2027-01-02

### Fixed

- Screen time, **Which apps** and **Limit for one app only**: an app used for less than a minute, or read from the TV's history while you were already tapping in the card editor, was missing from the list.

### Added

- Apps used today: give an app a name of your own (e.g. "FX File Explorer" instead of "Nextapp"), in the card editor under Tabs & panels → Media → Apps used today → **App names**. It shows in the popup and wherever you pick apps.

## v0.6.99 — 2027-01-02

### Fixed

- Replay the day: on computers and tablets the time bar keeps its width while the time beside it changes.

### Changed

- Card editor: the choice between **Simple view** and **All settings** is now a clear switch in its own box at the top, which says what is shown.

### Added

- **Security: play back your Frigate recordings.** The Cameras card has a Live / Playback switch (icons only on a phone): every camera shows the same moment, with one time bar for all of them, marks for people, cars and animals, and a day and time to jump to. Drag the bar and the pictures follow your finger.
- **Security: a full player for the recordings.** Tap a camera in Playback, or a door's clip: speed up to 8×, 10 seconds back and forward, the event before and after, sound, and full screen (on its side on a phone); a timeline with its own line for people, cars and animals, over 1, 6 or 24 hours; any day; and another camera at the same moment.
- **Security: the day's events beside the recording** (a tab on a phone), with their picture, zone and score: filter them by people, cars, animals, zone or kept. A green dot marks the ones not seen yet; it goes once you play them, in Frigate too.
- **Security: keep an event in Frigate, save its clip or take a photo** of the picture shown.
- **Security: see who opened the door.** Each opening in the Doors list has its clip from the camera that sees the door, found by its name or picked in the card editor (Tabs & panels → Security → *Camera recordings* and *Door cameras*).
- **View only** can lock the camera recordings on their own, behind the PIN: Look & access → View only → *Lock whole cards* → *Camera recordings*.
- **Access: hide whole cards from some people**, not only tabs (`hide_cards`; Look & access → Access → Hidden cards).
- [Online demo](https://mousawm.github.io/sweet-home/?show=playback): play the made-up home's recordings, from the button at the top.

## v0.6.99-beta.7 — 2027-01-02

### Fixed

- Security: on computers and tablets the recordings' time bar keeps its width while the time beside it changes, and so does Replay the day's.

## v0.6.99-beta.6 — 2027-01-02

### Fixed

- Security: an event's green dot (not seen yet) goes once its recording has played, in Frigate too.
- Security: a recording's clock no longer runs ahead of its picture, by up to some seconds late in each hour.

### Added

- Access: hide whole cards from some people, not only tabs (`hide_cards`; Look & access → Access → Hidden cards).
- Security: a recording in full screen on a phone held upright shows on its side and fills the screen; a button turns it back.

## v0.6.99-beta.5 — 2027-01-02

### Changed

- Security: drag a recordings' time bar and the picture follows your finger at once, with Frigate's small previews, on every camera; the full recording takes over when you let go.

## v0.6.99-beta.4 — 2027-01-02

### Changed

- Security: the number beside the recordings' Events follows what you pick: people, cars, animals, a zone or kept.
- Security: a recording plays on past midnight into the next day, and 10 seconds back or forward go over it too.

## v0.6.99-beta.3 — 2027-01-02

### Fixed

- Security: the recordings' events list scrolls on phones and wall tablets.
- Security: the recordings' play button is a clear colored circle in every theme (it was almost invisible in Carbon).
- Security: the day's timeline stops at the current time, and on busy cameras shows all of the day's events instead of the newest 1,000.

### Changed

- Security: a car that stays parked is drawn faint on the timeline, so the other cars that day stand out.

## v0.6.99-beta.2 — 2027-01-02

### Added

- **Security: a full player for the recordings.** Tap a camera in Playback, or a door's clip: speed up to 8×, 10 seconds back and forward, the event before and after, sound and full screen; a timeline with its own line for people, cars and animals, over 1, 6 or 24 hours; any day; and another camera at the same moment.
- **Security: the day's events beside the recording** (a tab on a phone), with their picture, zone and score: filter them by people, cars, animals, zone or kept, and mark them as seen in Frigate.
- **Security: keep an event in Frigate, save its clip or take a photo** of the picture shown.

## v0.6.99-beta.1 — 2027-01-02

### Changed

- Card editor: the choice between **Simple view** and **All settings** is now a clear switch in its own box at the top, which says what is shown.

### Added

- **Security: play back your Frigate recordings.** The Cameras card has a Live / Playback switch (icons only on a phone): every camera shows the same moment, with one time bar for all of them, marks for people, cars and animals, and a day and time to jump to.
- **Security: see who opened the door.** Each opening in the Doors list has its clip from the camera that sees the door, found by its name or picked in the card editor (Tabs & panels → Security → *Camera recordings* and *Door cameras*).
- **View only** can lock the camera recordings on their own, behind the PIN: Look & access → View only → *Lock whole cards* → *Camera recordings*.

## v0.6.98 — 2027-01-01

**Please test your devices and tell us how it goes.** These fixes were checked against the integrations' code and test data, not with every real device.

1. Find your device in the [list of devices and brands](https://github.com/mousawm/sweet-home/blob/main/README.md#devices-and-brands).
2. Open its card in Sweet Home and compare it with the device: its state, program, time left, temperatures and buttons.
3. [Send a short report](https://github.com/mousawm/sweet-home/issues/new?title=Device%20report%3A%20&body=Device%3A%20%0ABrand%20and%20model%3A%20%0AIntegration%20%28built%20in%20or%20HACS%29%3A%20%0AWhat%20is%20right%3A%20%0AWhat%20is%20wrong%20or%20missing%3A%20%0AScreenshot%20%28optional%29%3A%20): what is right, what isn't, and its brand, model and integration. A screenshot helps, and “everything works” is useful too.

### Fixed
- Double ovens (Electrolux / AEG, Whirlpool, GE) and air fryers with two baskets (Cosori): the card now shows the state, program, time left and buttons of the one that is running, and both temperatures. Most of it was missing.
- Fridges whose compartments share one name in Home Assistant (Matter, LG): each temperature is under its own compartment, fridge or freezer. Miele fridge-freezers no longer list their temperatures twice.
- GE Home and Haier hOn washing machines, dryers and dishwashers, and Roborock vacuums: whether they are running, their program, phase and time left are read correctly.
- Ovens show the oven's own temperature, not the food probe's (Miele) or the second oven's (Samsung).
- More devices get their card: Miele freezers, LG kimchi fridges, Tuya kettles, Bosch Cookit. A Volvo is no longer taken for a washing machine, nor a Comelit thermostat for a dehumidifier.
- Dehumidifiers with a separate fan (Tuya) show as on or off by the dehumidifier, not by its fan.
- PC and mini PC: a server is online by its own status, not by its backup, charger or keep-awake entities (Proxmox VE, System Bridge), and its processor is its own, not its containers' (Glances) or only part of its load (Synology).
- 3D printers: the nozzle, the bed and the print's state are read correctly for Dremel and Moonraker (Klipper), and a print that is starting or transferring counts as printing (OctoPrint).
- Aquariums with an EHEIM heater show the water's temperature, and ventilation units show fresh air only, never the heating's water temperature (Viessmann).

### Added
- The README lists [every device in the furniture list with the brands it works with](https://github.com/mousawm/sweet-home/blob/main/README.md#devices-and-brands), linked from “What you get”.

## v0.6.98-beta.1 — 2027-01-01

**Please help test your appliances.** The fixes below were checked against the integrations' code and test data, not with the real devices. If you have one of them, open its card
and [tell us how it goes](https://github.com/mousawm/sweet-home/issues/new?title=Device%20card%3A%20): what is right, what isn't, and its brand, model and integration.

### Fixed
- Double ovens (Electrolux / AEG, Whirlpool, GE) and air fryers with two baskets (Cosori): the card now shows the state, program, time left and buttons of the one that is running, and both temperatures. Most of it was missing.
- Fridges whose compartments share one name in Home Assistant (Matter, LG): each temperature is under its own compartment, fridge or freezer. Miele fridge-freezers no longer list their temperatures twice.
- GE Home and Haier hOn washing machines, dryers and dishwashers, and Roborock vacuums: whether they are running, their program, phase and time left are read correctly.
- Ovens show the oven's own temperature, not the food probe's (Miele) or the second oven's (Samsung).
- More devices get their card: Miele freezers, LG kimchi fridges, Tuya kettles, Bosch Cookit. A Volvo is no longer taken for a washing machine, nor a Comelit thermostat for a dehumidifier.
- Dehumidifiers with a separate fan (Tuya) show as on or off by the dehumidifier, not by its fan.
- PC and mini PC: a server is online by its own status, not by its backup, charger or keep-awake entities (Proxmox VE, System Bridge), and its processor is its own, not its containers' (Glances) or only part of its load (Synology).
- 3D printers: the nozzle, the bed and the print's state are read correctly for Dremel and Moonraker (Klipper), and a print that is starting or transferring counts as printing (OctoPrint).
- Aquariums with an EHEIM heater show the water's temperature, and ventilation units show fresh air only, never the heating's water temperature (Viessmann).

### Added
- The README lists [every device in the furniture list with the brands it works with](https://github.com/mousawm/sweet-home/blob/v0.6.98-beta.1/README.md#devices-and-brands).

## v0.6.97 — 2027-01-01

**Please help test the new furniture.** Not all of the new devices below have been tried with a real one yet. If you have any of them at home, add it from the card editor's furniture list and [tell us how it goes](https://github.com/mousawm/sweet-home/issues/new?title=New%20furniture%3A%20): what works, what doesn't, and its brand, model and integration. A screenshot helps too.

To try: radiator, thermostat, speaker, air purifier, humidifier, dehumidifier, extractor fan, ventilation unit, pedestal or wall fan, PC, mini PC, 3D printer, aquarium, standing desk, and a bed with bed sensors.

### Fixed
- The 3D home could freeze after “Refresh” on “Dashboard updated in another session”, or after coming back to it, until it was scrolled out of view and back. After a rename, Refresh is also lighter: the card being replaced no longer builds a second house in the background.
- Home Assistant app, with Home Assistant's own top bar hidden: the phone's status bar now goes with the card, in every theme, light or dark. Its icons (clock, Wi-Fi, battery) are dark on a light page and white on a dark one; they could be white on white. The page reaches up behind them, the tab bar stops below them, and what scrolls by no longer shows through the clock.
- Swiping to another tab, or tapping one, from down the page: the new tab's first card no longer starts behind the tab bar where this is taller (the Frieren theme, above all with labels under the icons), or behind a safety alert.
- A fan on a smart plug or a relay could take up to 20 seconds to show as on or off after a tap: it waited for the power reading. It now follows its switch alone. Fireplaces, kettles and other appliances on a plug no longer wait for the reading either.
- A relay with two channels (such as a Shelly 2.5): a fan, fireplace, kettle or coffee machine on one channel now follows its own power. It could show off while it was running, because the other channel was read. Its card shows that channel's power and energy only, and a room's plug its own power.
- A name given on this dashboard is now used everywhere. An appliance or device row (a fan, a kettle, a washing machine…) kept its device's name, such as “Shelly 2.5”, after its switch was renamed; its card, Needs Attention, the online / offline timeline, the Zigbee list and the Devices panel now show the new name too, and names you type are no longer shortened (“Shelly”, “occupancy”).
- A room's rename sheet lists its appliances by the name they show, also those with no entity of their own to rename, such as a fridge.
- A device's row in a room now follows all of that device's entities right away, not only the one its piece is linked to.
- A fan's switch is listed once in its room, not under Plugs as well.
- Device cards: a reading with a decimal and no unit (a pH of 7.2) is no longer split in two.

### Changed
- **Taps show at once**: lights, switches, plugs and fans switched from the card show on or off right away, in the panels and in 3D, without waiting for the device to answer. If it doesn't answer in a few seconds, or refuses, they go back to what they really are. Locks, gates and alarms still show only what is reported.

### Added
- **New furniture that follows its device**, each piece with a badge that says what matters (20.4°, 64%, 1 in bed): radiator (warms up as its valve opens), thermostat, speakers (floor-standing and smart), air purifier, humidifier, dehumidifier, ventilation unit, pedestal and wall fans, PC, mini PC, 3D printer (the print grows with its progress) and aquarium. They are in the card editor's furniture list, with a new group, *Heating & air*.
- **Extractor fan**, in a wall or the ceiling: its blades turn while it runs, and in an outside wall it blows the air out of a vent on the other side.
- **Standing desk** whose top is at its real height, with its screen and whatever stands on it.
- **Bed occupancy**: a bed shows who is in it, on each side, from bed sensors.
- **L-shaped, U-shaped and spiral stairs**, turning left or right, with a railing, a glass side or none, and open steps.
- **Device cards** for all of these: a round dial for a thermostat, playback and volume for a speaker, swing for a fan, Sit / Stand and the height for a desk, Pause / Stop for a 3D printer, and more.

## v0.6.97-beta.5 — 2027-01-01

### Fixed
- Swiping to another tab, or tapping one, from down the page: the new tab's first card no longer starts behind the tab bar where this is taller (the Frieren theme, above all with labels under the icons), or behind a safety alert.

## v0.6.97-beta.4 — 2027-01-01

### Fixed
- Home Assistant app, with Home Assistant's own top bar hidden: the phone's status bar now goes with the card, in every theme, light or dark. Its icons (clock, Wi-Fi, battery) are dark on a light page and white on a dark one; they could be white on white. The page reaches up behind them instead of leaving a band in Home Assistant's color, and what scrolls by no longer shows through the clock.

## v0.6.97-beta.3 — 2027-01-01

### Fixed
- The 3D home could freeze after “Refresh” on “Dashboard updated in another session”, or after coming back to it, until it was scrolled out of view and back. After a rename, Refresh is also lighter: the card being replaced no longer builds a second house in the background.
- A fan on a smart plug or a relay could take up to 20 seconds to show as on or off after a tap: it waited for the power reading. It now follows its switch alone. Heaters, speakers, fireplaces, kettles and other appliances on a plug no longer wait for the reading either.
- Home Assistant app: while scrolling, the tab bar no longer slides under the phone's status bar (clock, Wi-Fi, battery). It stops below it, and the clock stays easy to read.
- A device's row in a room now follows all of that device's entities right away, not only the one its piece is linked to.

### Changed
- Lights, switches, plugs and fans switched from the card now show on or off at once, in the panels and in 3D, without waiting for the device to answer. If it doesn't answer in a few seconds, or refuses, they go back to what they really are. Locks, gates and alarms still show only what is reported.

## v0.6.97-beta.2 — 2026-12-31

### Fixed
- A relay with two channels (such as a Shelly 2.5): a fan, radiator, PC, speaker, 3D printer, fireplace, kettle or coffee machine on one channel now follows its own power. It could show off while it was running, because the other channel was read. Its card shows that channel's power and energy only, and a room's plug its own power.
- A name given on this dashboard is now used everywhere. An appliance or device row (a fan, a kettle, a washing machine…) kept its device's name, such as “Shelly 2.5”, after its switch was renamed; its card, its 3D badge, Needs Attention, the online / offline timeline, the Zigbee list and the Devices panel now show the new name too, and names you type are no longer shortened (“Shelly”, “occupancy”).
- A room's rename sheet lists its appliances by the name they show, also those with no entity of their own to rename, such as a fridge.
- A fan's switch is listed once in its room, not under Plugs as well.
- 3D home: a thermostat or an extractor fan on an outside wall is no longer sunk into the wall.

### Changed
- 3D home: an extractor fan also shows its other side. In an outside wall it has a vent outside, with its blades turning and the air blowing out; one in the ceiling blows up. In a wall to another room no air comes out there.

## v0.6.97-beta.1 — 2026-12-31

### Fixed
- Device cards: a reading with a decimal and no unit (a pH of 7.2) is no longer split in two.

### Added
- 3D home: new pieces that follow their device, each with a badge that says what matters (20.4°, 64%, 1 in bed). Radiator (warms up as its valve opens), thermostat, speakers (floor-standing and smart), air purifier, humidifier, dehumidifier, extractor fan, ventilation unit, pedestal and wall fans, PC, mini PC, 3D printer (the print grows with its progress) and aquarium. They are in the card editor's furniture list, with a new group, *Heating & air*.
- 3D home: a standing desk whose top is at its real height, with its screen and whatever stands on it.
- 3D home: a bed shows who is in it, on each side, from bed sensors.
- 3D home: L-shaped, U-shaped and spiral stairs, turning left or right, with a railing, a glass side or none, and open steps.
- Device cards for all of these: a round dial for a thermostat, playback and volume for a speaker, swing for a fan, Sit / Stand and the height for a desk, Pause / Stop for a 3D printer, and more.

## v0.6.96 — 2026-12-31

### Fixed
- Energy: today's power chart no longer shows a false peak after Home Assistant was off for a while. The energy counted meanwhile is spread evenly over that time instead of drawn in one step.
- Energy: after Home Assistant was off for a few hours, Today, Month and Year count all the energy used meanwhile at once. A big catch-up was left out until the hour was over.
- Energy: a power sensor that reads in kW now shows the right power in the energy flow, the devices list and the chart. It was taken as W.

### Changed
- Energy: today's power chart and its peak are drawn from the power sensors in Home Assistant's Energy settings (their 5-minute averages, like its own "Now" page). Without a power sensor, from the energy meters as before. Totals and costs still come from the energy meters.

## v0.6.96-beta.1 — 2026-12-31

### Fixed
- Energy: today's power chart no longer shows a false peak after Home Assistant was off for a while. The energy counted meanwhile is spread evenly over that time instead of drawn in one step.
- Energy: after Home Assistant was off for a few hours, Today, Month and Year count all the energy used meanwhile at once. A big catch-up was left out until the hour was over.
- Energy: a power sensor that reads in kW now shows the right power in the energy flow, the devices list and the chart. It was taken as W.

### Changed
- Energy: today's power chart and its peak are drawn from the power sensors in Home Assistant's Energy settings (their 5-minute averages, like its own "Now" page). Without a power sensor, from the energy meters as before. Totals and costs still come from the energy meters.

## v0.6.95 — 2026-12-31

### Fixed
- Curtains start at the top of their window and hang in front of the wall, not half inside it. Their rod height and length are now sliders up to the wall height, showing the size they have: a height above the 3D walls did nothing before.
- Blinds cover their own window, also one with its own bottom or top height.
- Card editor: emptying a furniture setting (height, radius, opacity…) brings its default back. It kept the old value.
- Furniture: the color of a TV (its frame), a cooktop and a sprinkler now shows. A big ball no longer sinks into the floor, a bench's back stays above a high seat, a bathtub's tap follows the way it faces, and a mirror or towel warmer set high on the wall keeps its shape.
- Energy: an hour with more than 25 kWh from the grid (15 kWh of solar or battery) now counts in the totals, the history and the cost. It was left out as a reading error.

## v0.6.94 — 2026-12-30

### Fixed
- Phones: the "Tap a room" tip uses the full width of the 3D view instead of a tall, narrow box, and room labels no longer show on top of it.
- Energy History: a car charger or a big heater above 5 kW now counts in full in the device list and its cost. Its busiest hours were left out and showed as "Untracked".

### Changed
- Online demo: it now has smoke, gas, carbon monoxide and leak sensors with an alert you can set off, a robot vacuum that drives to the room you send it to, and the card editor to try.
- Online demo: a bigger two-floor house with a garage, terrace and garden, and every tab filled in: calendars and to-do lists, cameras, car charging and its cost, water tank and watering, TV, screen time and media server, Zigbee. The Christmas decorations are gone, and the cards' icons look as they do in Home Assistant.

## v0.6.93 — 2026-12-30

**Manual install:** copy every `sweet-home-….js` file of the release, not only two. HACS does this for you.

### Fixed
- Card editor: with another language picked, the preview showed its tabs and greeting in the saved dashboard's language until you saved. Each card on a page now keeps its own language.
- Language: the date, the clock and the other dates and times on the card now follow the language picked for the card, not only Home Assistant's.
- Energy: the device lists no longer leave empty space beside the bars: long names get more room and the bars fill the rest.

### Changed
- **Faster loading**: the dashboard's first download is about 65% smaller (1.1 MB → 380 KB compressed). Your language, the Winter and Frieren themes' pictures and the 3D library are downloaded only when they are used, and the tabs and cards show while the 3D view is still loading. Pages without Sweet Home load less too.
- **Lighter 3D view**: still parts of the house are drawn together, in less than half the draw calls. It looks the same and leaves more room on phones and wall tablets.
- Lighter in a big home: with devices renamed on the dashboard, the card no longer copies every Home Assistant entity at each change, only when it redraws.
- The robot vacuum in 3D follows the real one when its integration gives its position or the room it is in.

### Added
- **Safety alerts**: when a smoke, gas, carbon monoxide or water leak sensor warns, a banner shows on every tab, with the room and how long ago. Tap it to open the room, whose label turns red in the 3D view; ✕ hides it until the sensor clears. The alerts also lead Needs Attention, which now lists one of these sensors when it goes offline too. Your sensors are found by themselves, also on the Sweet Home 3D card. Add or leave out some, or turn it off, in Look & access → Safety alerts.
- **Replay the day**: a button in the 3D view plays today's lights, doors, motion and temperatures. Tap the time in its bar to pick a day or several (up to 31) and the hours to play, or Yesterday / Last 24 hours, as far back as your recorder keeps history. The house stays in view, at the angle and zoom you chose.
- **Graphics** setting (Look & access → 3D house): Auto, High or Battery saver, for phones, tablets or computers. Auto lowers the quality by itself on a device that can't keep up. Battery saver rests: 10 seconds after your last touch the 3D view stops drawing and animations stand still, until you touch the card or something in the home changes.
- **24-hour graphs** of temperature and humidity in each room and on the Climate tab.
- **Clean this room**: a button in the room's pop-up for vacuums that support Home Assistant's Clean area action.
- **What each device cost**, in Energy History: its share of the grid cost. Turn it off in Panels → Energy → Show on the Energy tab.
- **Hide tabs** from some people (Look & access → Access): everyone but admins, or people you pick.
- Choose which buttons show above the 3D view: top view, 3D view, auto-rotate, Replay the day (Look & access → 3D house).
- Card editor, **Simple view**: only the main settings; the search still finds every one. New cards start with it.
- Card editor: **trace a photo of your floor plan**. The photo stays in your browser.
- **[Online demo](https://mousawm.github.io/sweet-home/)**: try Sweet Home in your browser with a made-up home.

## v0.6.93-beta.11 — 2026-12-30

### Fixed
- Replay the day: Today, Yesterday and Last 24 hours now fill in the days and times they stand for (Play starts them), and Last 24 hours stays marked.

### Added
- The online demo is live, linked at the top of the README: try Sweet Home in your browser with a made-up home.

Includes everything in betas 1 to 10.

## v0.6.93-beta.10 — 2026-12-30

### Added
- Replay the day: it now starts with today; tap the time in its bar to pick a day or several, and the hours to play, or Today / Yesterday / Last 24 hours, as far back as your recorder keeps history.

Includes everything in betas 1 to 9.

## v0.6.93-beta.9 — 2026-12-30

### Fixed
- Replay the day: its bar no longer covers the house, which moves up and shrinks to stay in view, at the angle and zoom you chose.

### Added
- Choose which buttons show above the 3D view: top view, 3D view, auto-rotate, Replay the day (Look & access → 3D house).
- Energy: a switch for the cost shown under each device (Panels → Energy → Show on the Energy tab).

Includes everything in betas 1 to 8.

## v0.6.93-beta.8 — 2026-12-30

### Fixed
- Energy: the device lists no longer leave empty space beside the bars: long names get more room and the bars fill the rest.

Includes everything in betas 1 to 7.

## v0.6.93-beta.7 — 2026-12-30

### Changed
- Battery saver now really rests: 10 seconds after your last touch the 3D view stops drawing and animations stand still, until you touch the card or something in the home changes. Blur is off too.

Includes everything in betas 1 to 6.

## v0.6.93-beta.6 — 2026-12-30

### Fixed
- Graphics, Battery saver: the air from an AC, fans and other looping effects move smoothly and at their normal speed (they were slow and choppy).

Includes everything in betas 1 to 5.

## v0.6.93-beta.5 — 2026-12-30

### Fixed
- Graphics, Battery saver and Auto: no more jagged edges in the 3D view on phones that draw it without edge smoothing.

Includes everything in betas 1 to 4.

## v0.6.93-beta.4 — 2026-12-30

### Changed
- Lighter 3D view: still parts of the house are drawn together, in less than half the draw calls. It looks the same and leaves more room on phones and wall tablets.
- The robot vacuum in 3D follows the real one when its integration gives its position or the room it is in.

### Added
- Graphics setting (Look & access → 3D house): Auto, High or Battery saver, for phones, tablets or computers. Auto lowers the quality by itself on a device that can't keep up.
- Replay the day: a button in the 3D view plays the last 24 hours of lights, doors, motion and temperatures.
- Small 24-hour graphs of temperature and humidity in each room and on the Climate tab.
- Clean this room: a button in the room's pop-up for vacuums that support Home Assistant's Clean area action.
- What each device cost, in Energy History: its share of the grid cost.
- Hide tabs from some people (Look & access → Access): everyone but admins, or people you pick.
- Card editor, Simple view: only the main settings; the search still finds every one. New cards start with it.
- Card editor: trace a photo of your floor plan. The photo stays in your browser.
- An online demo with a made-up home (`npm run demo`), published once GitHub Pages is on.

Includes everything in betas 1 to 3 (faster loading, lighter in a big home, each card keeps its own language, safety alerts).

## v0.6.93-beta.3 — 2026-12-30

### Added
- **Safety alerts**: when a smoke, gas, carbon monoxide or water leak sensor warns, a banner shows on every tab, with the room and how long ago. Tap it to open the room, whose label turns red in the 3D view; ✕ hides it until the sensor clears. The alerts also lead Needs Attention, which now lists one of these sensors when it goes offline too. Your sensors are found by themselves, also on the Sweet Home 3D card. Add or leave out some, or turn it off, in Look & access → Safety alerts.

Includes everything in betas 1 and 2 (faster loading, lighter in a big home, each card keeps its own language).

## v0.6.93-beta.2 — 2026-12-30

### Fixed
- Card editor: with another language picked, the preview showed its tabs and greeting in the saved dashboard's language until you saved. Each card on a page now keeps its own language.
- Language: the date, the clock and the other dates and times on the card now follow the language picked for the card, not only Home Assistant's.

Includes everything in beta 1 (faster loading, lighter in a big home).

## v0.6.93-beta.1 — 2026-12-30

### Changed
- Faster loading: the dashboard's first download is about 65% smaller (1.1 MB → 380 KB compressed). Your language, the Winter and Frieren themes' pictures and the 3D library are now files of their own, downloaded only when they are used, and the tabs and cards show while the 3D view is still loading. Pages without Sweet Home load less too. **Manual install:** copy every `sweet-home-….js` file of the release, not only two.
- Lighter in a big home: with devices renamed on the dashboard, the card no longer copies every Home Assistant entity at each change, only when it redraws.

## v0.6.92 — 2026-12-28

### Fixed
- Card editor: a dropdown left on its default showed an empty box. Language now says *Same as Home Assistant*, and the others say theirs too.
- Card editor, Security: picking another camera keeps the sensors and options set for the others in YAML.
- Card editor: fields no longer sit tight against the one above or below them.
- Color codes: the copy button next to each code (and Copy colors) works when Home Assistant is opened over http too. The copy and paste buttons say Copied / Pasted for a moment.
- Energy history in Arabic: the hours and days under the chart are in the same order as its bars.
- Screen time for several TVs: when the time is up, only the TVs being watched are paused, turned off or sent to the home screen (press Update the automation, or copy the Node-RED flow again).

### Changed
- Cameras: the face badge keeps the last face recognised and how long ago (*Sam · 12 min*) instead of going back to *No face*. In the card editor (Tabs & panels → Security), pick the face sensors of Frigate or any other NVR directly, one or several: no template sensor needed.
- A screen time can belong to several TVs, ticked in the card editor.
- The card, its editor and the documentation say "color" everywhere (it was "colour" in many places).

### Added
- **Six new languages**: Spanish, German, Italian, Dutch, Portuguese and Turkish, for the card, its editor, room names and the furniture search. The card follows your Home Assistant language, or pick one in the card editor → Look & access → Language (now a dropdown). If a text reads oddly in your language, please open an issue with a better wording.
- **Fireplace** for the 3D home (card editor → a room → Furniture): a mantelpiece, a wide modern one or a stove, with logs, crystals or stones. Its flames, embers, lamp and the light on the room follow the real one. A tap opens its own card with its controls: flame, colors, embers, light, thermostat, fan, timer and any problem. IntelliFire, Proflame 2, Escea, Flame Connect (Dimplex), Planika and pellet stoves are recognised; a smart plug or a color light works too.
- **Apps used today** (Media card): the TV's apps, the time of each, and how much of the daily limit it is, or of the app's own limit when it has one (a screen time can now be for one app). Read from the TV's history, no sensor needed. The apps that don't count are folded under one **Not counted** button; system screens and broken names are left out. It can be switched off in the card editor (Tabs & panels → Media).
- **Screen time tracker**: the card editor (Tabs & panels → Media → Screen time) makes *Watched today* in Home Assistant with one button, for every app, every app except some, only some, or one app, so it and Apps used today show the same number. Your own sensor can stay, or be replaced by a tracker and picked again at any time.
- **Charging history**: energy and cost of the last charge, this month and this year are worked out by the card, from the charger's energy meter and the price in Home Assistant's Energy settings: no template or utility meter sensors needed. Tap one for every charge, month and year with its energy, cost and price per kWh. *Month starts on day* sets when the car's month begins (card editor: Tabs & panels → Car → Charging).
- Car: the charging power can be given a name on this dashboard.
- **Cameras of any brand**: person, car, motion and number plate work without Frigate too. Each camera's sensors are found on its device (Reolink, UniFi Protect…), and can be picked per camera in the card editor. The last number plate stays on the camera with how long ago.
- Rooms: *People Detected* works without a template sensor. Person counts (Frigate, mmWave targets, people counters) are found in the room's area; or pick any in the card editor (the room → Devices → Add), also on / off person sensors and phones' room sensors (Bermuda, ESPresense).
- **Colors and materials** for doors, gates and garage doors (card editor → Doors & windows) and for cabinets and counters (a room → Furniture): oak, pine, walnut, dark wood, wood planks, painted or metal, and marble, granite or black granite for cabinets and counters, drawn in 3D with their grain.
- The top of a cabinet, a counter or a table can have a material and a color of its own (**Top material**), and a table's legs too. A button by each color puts it back to its default.
- **Wall-mounted table** (Table → Type → On the wall): it comes out of the wall on one wide leg.
- What the card editor makes in Home Assistant (the screen time tracker, limit picker, switches and automation, the Kiosk mode helper) is named right after, with its entity id. Each screen time keeps the list (**Its entities in Home Assistant**): tap one to open and edit it, or copy its id.

### Thanks
Thanks to [@daviorh](https://github.com/daviorh) for the Spanish translation (#304), and to [@sethraymond](https://github.com/sethraymond) for suggesting the fireplace (#306).

## v0.6.92-beta.11 — 2026-12-27

### Changed
- Apps used today: the apps that don't count are folded under one **Not counted** button, and system screens (settings, voice search, notification overlays) and broken names are no longer listed among them.

Includes everything in beta 1 to 10 (the new languages, cameras of any brand, the last face and number plate, charging energy and cost worked out by the card, people detected in a room, apps used today, the screen time tracker, colors and materials for doors, cabinets, counters and tables, the fireplace).

### Thanks
Thanks to [@sethraymond](https://github.com/sethraymond) for suggesting the fireplace (#306), and to [@daviorh](https://github.com/daviorh) for the Spanish translation (#304).

## v0.6.92-beta.10 — 2026-12-27

### Added
- What the card editor makes in Home Assistant (the screen time tracker, limit picker, switches and automation, the Kiosk mode helper) is now named right after, with its entity id. Each screen time keeps the list (**Its entities in Home Assistant**): tap one to open it and edit it, or copy its id. Removing a screen time says what is still in Home Assistant.

Includes everything in beta 1 to 9 (the new languages, cameras of any brand, the last face and number plate, charging energy and cost worked out by the card, people detected in a room, apps used today, the screen time tracker, colors and materials for doors, cabinets, counters and tables, the fireplace).

### Thanks
Thanks to [@sethraymond](https://github.com/sethraymond) for suggesting the fireplace (#306), and to [@daviorh](https://github.com/daviorh) for the Spanish translation (#304).

## v0.6.92-beta.9 — 2026-12-27

### Fixed
- Color codes: the copy button next to each code (and Copy colors) now puts it on the clipboard when Home Assistant is opened over http too.

### Changed
- Color codes: the copy and paste buttons turn green with a check (Copied, Pasted) for a moment. If the browser refuses to copy, the codes are shown to copy by hand.

Includes everything in beta 1 to 8 (the new languages, cameras of any brand, the last face and number plate, charging energy and cost worked out by the card, people detected in a room, apps used today, the screen time tracker, colors and materials for doors, cabinets, counters and tables, the fireplace).

### Thanks
Thanks to [@sethraymond](https://github.com/sethraymond) for suggesting the fireplace (#306), and to [@daviorh](https://github.com/daviorh) for the Spanish translation (#304).

## v0.6.92-beta.8 — 2026-12-27

### Fixed
- Screen time for several TVs: when the time is up, only the TVs being watched are paused, turned off or sent to the home screen (press Update the automation, or copy the Node-RED flow again).

### Changed
- Apps used today no longer counts paused time as watched.
- A screen time can belong to several TVs, ticked in the card editor.

### Added
- Screen time tracker: Watched today and Apps used today now show the same number. The card editor (Tabs & panels → Media → Screen time) makes it in Home Assistant with one button, for every app, every app except some, only some, or one app; the apps can be changed later. Your own sensor can stay, or be replaced by a tracker and picked again at any time.
- Apps used today: apps that don't count toward the limit stay in the list, dimmed, as "Not counted".

Includes everything in beta 1 to 7 (the new languages, cameras of any brand, the last face and number plate, charging energy and cost worked out by the card, people detected in a room, apps used today, colors and materials for doors, cabinets, counters and tables, the fireplace).

### Thanks
Thanks to [@sethraymond](https://github.com/sethraymond) for suggesting the fireplace (#306), and to [@daviorh](https://github.com/daviorh) for the Spanish translation (#304).

## v0.6.92-beta.7 — 2026-12-27

### Changed
- The card, its editor and the documentation say "color" everywhere (it was "colour" in many places).

### Added
- Cabinets and counters can have a material too: oak, pine, walnut, dark wood, wood planks, painted, metal, marble, granite or black granite, drawn in 3D with its grain (card editor → a room → Furniture → tap one → Material).
- The top of a cabinet, a counter or a table can have a material and a color of its own (**Top material**): marble on walnut, for example. A table's legs too.
- **Wall-mounted table** (Table → Type → On the wall): it comes out of the wall on one wide leg, with cut corners and a small upstand along the wall.
- Color codes (furniture, doors, gates and garage doors): a button by each color puts it back to its default.
- **Fireplace** for the 3D home (card editor → a room → Furniture): a mantelpiece, a wide modern one or a stove, with logs, crystals or stones. Its flames follow the settings of the real one (on / off, height, speed, brightness, color, front burner, pilot), and so do the embers, its lamp and the light the fire throws on the room.
- A tap on it opens its own card, with the same fire and its controls: flame, colors, embers, light, thermostat, fan, the time it goes out and any problem. IntelliFire, Proflame 2, Escea, Flame Connect (Dimplex), Planika, and pellet stoves are recognised; a smart plug or a color light works too.

Includes everything in beta 1 to 6 (the new languages, cameras of any brand, the last face and number plate, charging energy and cost worked out by the card, people detected in a room, apps used today, colors and materials for doors).

### Thanks
Thanks to [@sethraymond](https://github.com/sethraymond) for suggesting the fireplace (#306), and to [@daviorh](https://github.com/daviorh) for the Spanish translation (#304).

## v0.6.92-beta.6 — 2026-12-27

### Fixed
- Card editor: fields no longer sit tight against the one above or below them (People in the room, the Jellyfin settings, doors, furniture, the Look & access sections and others): the same space everywhere.

### Added
- Doors, gates and garage doors can have a color (card editor → Doors & windows → tap one → Color). Copy it from one door and paste it onto the others; empty goes back to the default.
- Doors, gates and garage doors can have a material: oak, pine, walnut, dark wood, wood planks, painted or metal, with its grain drawn in 3D (card editor → Doors & windows → tap one → Material). A color tints the material and keeps its grain.

Includes everything in beta 1 to 5 (the new languages, cameras of any brand, the last face and number plate, charging energy and cost worked out by the card, people detected in a room, apps used today).

### Thanks
Thanks to [@daviorh](https://github.com/daviorh) for the Spanish translation (#304).

## v0.6.92-beta.5 — 2026-12-27

### Changed
- Charging history: a long list of charges shows 10 at a time, with *Show 10 more*.

### Added
- Car: the charging power can be given a name on this dashboard (card editor → Tabs & panels → Car → Charging).
- Rooms: *People Detected* works without a template sensor. Person counts (Frigate cameras and zones, mmWave targets, people counters) are found in the room's area; or pick any in the card editor (the room → Devices → Add), also on / off person sensors and phones' room sensors (Bermuda, ESPresense).
- Media: **Apps used today**, a button that lists the TV's apps, the time of each, and how much of the daily limit it is, or of the app's own limit when it has one (a screen time can now be for one app). Read from the TV's history, no sensor needed. It can be switched off in the card editor (Tabs & panels → Media).

Includes everything in beta 1 to 4 (the new languages, cameras of any brand, the last face and number plate, charging energy and cost worked out by the card).

### Thanks
Thanks to [@daviorh](https://github.com/daviorh) for the Spanish translation (#304).

## v0.6.92-beta.4 — 2026-12-27

### Fixed
- Energy history in Arabic: the hours and days under the chart are in the same order as its bars.

### Added
- Charging: energy and cost of the last charge, this month and this year are worked out by the card, from the charger's energy meter (found on its device) and the price in Home Assistant's Energy settings: no template or utility meter sensors needed. Tap one to open the **charging history**: every charge, month and year with its energy, cost and price per kWh. *Month starts on day* sets when the car's month begins (the Energy card's day unless changed). In the card editor: Tabs & panels → Car → Charging.

Includes everything in beta 1 to 3 (the new languages, cameras of any brand, the last face and number plate).

### Thanks
Thanks to [@daviorh](https://github.com/daviorh) for the Spanish translation (#304).

## v0.6.92-beta.3 — 2026-12-27

### Fixed
- Card editor, Security: picking another camera keeps the sensors and options set for the others in YAML.

### Changed
- Cameras: the face badge keeps the last face recognised and how long ago (*Sam · 12 min*) after the sensor goes back to *None*, instead of *No face*. In the card editor (Panels → Security), pick the face sensors of Frigate or any other NVR directly, one or several (the newest face shows), with suggestions of the ones found: no template sensor needed.

### Added
- Cameras: person, car, motion and number plate work with any brand, not only Frigate: each camera's sensors are found on its device (Reolink, UniFi Protect…), and can be picked per camera in the card editor (Tabs & panels → Security). The last number plate stays on the camera with how long ago.

Includes everything in beta 1 and beta 2 (the new languages).

### Thanks
Thanks to [@daviorh](https://github.com/daviorh) for the Spanish translation (#304).

## v0.6.92-beta.2 — 2026-12-26

### Fixed
- Card editor: a dropdown left on its default showed an empty box. Language now says *Same as Home Assistant*, and the others say theirs too (car model, driving side, lock and gate type, doors view, timeline bars, door style, Zigbee integration, first node, Zoom on one room).

## v0.6.92-beta.1 — 2026-12-26

### Added
- Spanish: the whole card and its editor are translated. Spanish room names (*Cocina*, *Baño*, *Dormitorio*, *Cuarto de lavado*…) get their icon and automatic furniture, and the furniture search understands Spanish words.
- German, Italian, Dutch, Portuguese and Turkish, in the same way: the card, its editor, room names and the furniture search. If a text reads oddly in your language, please open an issue with a better wording.
- The card follows your Home Assistant language, or pick one in the card editor → Look & access → Language (now a dropdown).

### Thanks
Thanks to [@daviorh](https://github.com/daviorh) for the Spanish translation (#304).

## v0.6.91 — 2026-12-25

### Fixed
- Card editor, a room's Devices: an appliance found in the area can be removed from the room (✕), and put back from *Also in this area* or with *Back to what the area has*. Before, Appliances could only be switched off for the whole room, in YAML (`appliances: false`), and then disappeared from the editor.

## v0.6.91-beta.1 — 2026-12-25

### Fixed
- Card editor, a room's Devices: an appliance found in the area can be removed from the room (✕), and put back from *Also in this area* or with *Back to what the area has*. Before, Appliances could only be switched off for the whole room, in YAML (`appliances: false`), and then disappeared from the editor.

## v0.6.90 — 2026-12-25

### Fixed
- An appliance's own sensors are no longer taken for the room's: a fridge's thermometer as the room temperature, a freezer's thermostat as an air conditioner, a hood's fan as the room's fan, an oven's lamp among the room's lights. A hood's light stays with the room's lights.
- Renaming is in sync everywhere: a name typed in the card editor (buttons, locks, gates, calendars, irrigation zones, devices…) shows in the pencil's Rename sheet and on every card, and a name given with the pencil shows in the editor's fields. Before, each could keep its own. A device that already had two different names now shows the one given with the pencil.
- A name you give is shown as you typed it: “YT +1 h” no longer turns into “YT +1 H” on some cards.
- Media Server with Jellyfin + JellyHA: an opened show shows its poster instead of a TV icon.
- Card editor, Media Server: a TV name just typed is no longer lost when another Media Server option is changed right after.

### Changed
- Card editor → Furniture: pieces are easier to find. A search box (by name or other words: “fridge”, “couch”, “hob”, in English, French or Arabic) and groups (Furniture, Kitchen & appliances, Bathroom & laundry, Lights & devices, Garden & car, All) replace the one long list, and each room starts on its own group. The settings of the piece you tapped now come right under the plan, and the room's pieces have their own list below.
- *Suggest furniture* gives a kitchen its appliances too: a fridge, a range under a hood, a dishwasher, a kettle and a coffee machine, as far as they fit. Automatic kitchens stay as they are; automatic laundries show a real dryer beside the washing machine.
- Washing machines: a power sensor in kW works, and an energy (kWh) or temperature reading no longer counts as running.
- 3D house: a new look for parking. The car has a shaped body with real windows, wheels, lamps and mirrors, on lighter asphalt in a painted bay with a wheel stop, and outdoor parking on the ground floor has a low kerb around it instead of a glass railing.
- The project page is reorganised: one section for each thing the dashboard offers, new captioned pictures, and the YAML configuration on its own pages under [docs/configuration](https://github.com/mousawm/sweet-home/blob/main/docs/configuration/README.md), with the card editor guide in [docs/editor.md](https://github.com/mousawm/sweet-home/blob/main/docs/editor.md).
- Playing on the TV: the Shows / Movies browser's subtitle and the messages while the app opens are in Arabic and French too.

### Added
- 3D furniture: kitchen and laundry appliances that react to their entities. Refrigerator (four types) and freezer (upright or chest) whose door opens with its door sensor; oven / range and cooktop (glass or gas) that glow; extractor hood with its light and rising steam; dishwasher, dryer, air fryer, coffee machine (espresso or filter) and kettle. Small ones sit on the counter under them by themselves, a dryer on its washing machine.
- Device cards: tap an appliance in 3D, or its row under the new *Appliances* heading in a room, for its own card: what it is doing, the program and time left, temperatures, open doors, warnings, start / pause / stop, options, usage and care, as far as its brand provides them. For Samsung, Bosch / Siemens (Home Connect), LG, Miele, AEG / Electrolux, Whirlpool, Cosori, Midea, Xiaomi, Tuya, Matter and more, from refrigerators to kettles, robot vacuums and air purifiers. An appliance on a smart plug shows its switch and power. To switch it off: `device_cards: false`, or Look & access in the card editor.
- A 3D appliance with nothing linked follows the only device of its kind in the room's area by itself.
- Media Server: choose the app that opens a movie or an episode on the TV. Card editor → Media Server → *Open videos on the TV with*: Jellyfin, Moonfin, or *Choose in the Shows / Movies list*, which adds a Jellyfin / Moonfin switch above the posters. Moonfin (2.5 or newer on Android TV, Google TV or Fire TV) gets the video directly: if it is already open, the video starts with no new PIN; if it asks for its PIN, who's watching or to sign in, answer on the TV and the video starts by itself.

## v0.6.90-beta.3 — 2026-12-25

### Fixed
- Card editor, Media Server: a TV name just typed is no longer lost when another Media Server option is changed right after.

### Changed
- Playing on the TV: the Shows / Movies browser's subtitle and the messages while the app opens are in Arabic and French too.

### Added
- Media Server: choose the app that opens a movie or an episode on the TV. Card editor → Media Server → *Open videos on the TV with*: Jellyfin, Moonfin, or *Choose in the Shows / Movies list*, which adds a Jellyfin / Moonfin switch above the posters. Moonfin (2.5 or newer on Android TV, Google TV or Fire TV) gets the video directly: if it is already open, the video starts with no new PIN; if it asks for its PIN, who's watching or to sign in, answer on the TV and the video starts by itself.

## v0.6.90-beta.2 — 2026-12-24

### Fixed
- An appliance's own sensors are no longer taken for the room's: a fridge's thermometer as the room temperature, a freezer's thermostat as an air conditioner, a hood's fan as the room's fan, an oven's lamp among the room's lights. A hood's light stays with the room's lights.

### Changed
- Card editor → Furniture: pieces are easier to find. A search box (by name or other words: “fridge”, “couch”, “hob”, in English, French or Arabic) and groups (Furniture, Kitchen & appliances, Bathroom & laundry, Lights & devices, Garden & car, All) replace the one long list, and each room starts on its own group. The settings of the piece you tapped now come right under the plan, and the room's pieces have their own list below.
- *Suggest furniture* gives a kitchen its appliances too: a fridge, a range under a hood, a dishwasher, a kettle and a coffee machine, as far as they fit. Automatic kitchens stay as they are; automatic laundries show a real dryer beside the washing machine.
- Washing machines: a power sensor in kW works, and an energy (kWh) or temperature reading no longer counts as running.

### Added
- 3D furniture: kitchen and laundry appliances that react to their entities. Refrigerator (four types) and freezer (upright or chest) whose door opens with its door sensor; oven / range and cooktop (glass or gas) that glow; extractor hood with its light and rising steam; dishwasher, dryer, air fryer, coffee machine (espresso or filter) and kettle. Small ones sit on the counter under them by themselves, a dryer on its washing machine.
- Device cards: tap an appliance in 3D, or its row under the new *Appliances* heading in a room, for its own card: what it is doing, the program and time left, temperatures, open doors, warnings, start / pause / stop, options, usage and care, as far as its brand provides them. For Samsung, Bosch / Siemens (Home Connect), LG, Miele, AEG / Electrolux, Whirlpool, Cosori, Midea, Xiaomi, Tuya, Matter and more, from refrigerators to kettles, robot vacuums and air purifiers. An appliance on a smart plug shows its switch and power. To switch it off: `device_cards: false`, or Look & access in the card editor.
- A 3D appliance with nothing linked follows the only device of its kind in the room's area by itself.

## v0.6.90-beta.1 — 2026-12-23

### Fixed
- Renaming is in sync everywhere: a name typed in the card editor (buttons, locks, gates, calendars, irrigation zones, devices…) shows in the pencil's Rename sheet and on every card, and a name given with the pencil shows in the editor's fields. Before, each could keep its own. A device that already had two different names now shows the one given with the pencil.
- A name you give is shown as you typed it: “YT +1 h” no longer turns into “YT +1 H” on some cards.

### Changed
- 3D house: a new look for parking. The car has a shaped body with real windows, wheels, lamps and mirrors, on lighter asphalt in a painted bay with a wheel stop, and outdoor parking on the ground floor has a low kerb around it instead of a glass railing.
- The project page is reorganised: one section for each thing the dashboard offers, new captioned pictures, and the YAML configuration on its own pages under [docs/configuration](https://github.com/mousawm/sweet-home/blob/main/docs/configuration/README.md), with the card editor guide in [docs/editor.md](https://github.com/mousawm/sweet-home/blob/main/docs/editor.md).

## v0.6.89 — 2026-12-22

### Fixed
- A light shows its own color everywhere, not only in the room panel and the Lights sheet: the Media tab's TV light (row, slider and “Light on”), a light among the Media card's buttons, lights in a room's furniture and device rows, the bulb on the 3D view's room labels (the room's lights that are on, mixed) and a lamp's badge. Lights that report no color stay amber. Winter's light version no longer hides the color of a light's row. In the light look, a button's outline is a shade darker than the light, so a white light's button still looks on.
- In the light look, a white light's row looks on: the row and brightness slider keep the light's color inside a darker outline, and “On” / % and the TV light's “Light on” are darker, in the Media tab, the room panel and the Lights sheet. They were white on white.
- Media tab: the TV light card's title says “TV Light” when no speakers are shown on it (it always said “TV Light & Speakers”), and a card with speakers only no longer shows “Light off”.

### Changed
- Card editor: the *Speakers* picker moved from Media to the *TV light* panel, now called *TV light & speakers*, like the card that shows them. Speakers already picked are kept, and speakers picked there no longer stop the TVs from being found on their own.

### Thanks
Thanks to [@BoiledMouse](https://github.com/BoiledMouse) for the lights that show their own color everywhere (#285), for testing them in the beta, and for reporting that a white light's row and slider were white on white in the light look (#287).

## v0.6.89-beta.3 — 2026-12-22

### Fixed
- Media tab: the TV light card's title says “TV Light” when no speakers are shown on it (it always said “TV Light & Speakers”), and a card with speakers only no longer shows “Light off”.

### Changed
- Card editor: the *Speakers* picker moved from Media to the *TV light* panel, now called *TV light & speakers*, like the card that shows them. Speakers already picked are kept, and speakers picked there no longer stop the TVs from being found on their own.

## v0.6.89-beta.2 — 2026-12-22

### Fixed
- In the light look, a white light's row looks on: the row and brightness slider keep the light's color inside a darker outline, and “On” / % and the TV light's “Light on” are darker, in the Media tab, the room panel and the Lights sheet. They were white on white.

## v0.6.89-beta.1 — 2026-12-22

### Fixed
- A light shows its own color everywhere, not only in the room panel and the Lights sheet: the Media tab's TV light (row, slider and “Light on”), a light among the Media card's buttons, lights in a room's furniture and device rows, the bulb on the 3D view's room labels (the room's lights that are on, mixed) and a lamp's badge. Lights that report no color stay amber. Winter's light version no longer hides the color of a light's row. In the light look, a button's outline is a shade darker than the light, so a white light's button still looks on.

## v0.6.88 — 2026-12-22

### Fixed
- Tab bar: opening a tab whose icon is lit (an AC running, the car charging, something playing) fades straight to the theme's color, in every theme. It flashed grey or white first. Closing a tab no longer flashes either.

### Changed
- Tab bar: the open tab's highlight is one piece that glides to the tab you open, with its outline and glow, while the icons and labels fade to their colors. Before, the outline jumped to the new tab and its fill followed. On a touch screen the tapped icon dips instead of the whole tab flashing brighter.
- Tab bar: a tab that glows because something is on (an AC running, the car charging, something playing) keeps its glow when you open it, in the open tab's color.
- Media, Screen time: the daily limit is set with its picker only. *Daily limit from a sensor or number* (`watch_limit`) is removed from the card, its editor and the time-limit automation; *More options* is now *More pickers*.

## v0.6.88-beta.4 — 2026-12-22

### Changed
- Media, Screen time: the daily limit is set with its picker only. *Daily limit from a sensor or number* (`watch_limit`) is removed from the card, its editor and the time-limit automation; *More options* is now *More pickers*.

## v0.6.88-beta.3 — 2026-12-22

### Changed
- Tab bar: a tab that glows because something is on (an AC running, the car charging, something playing) keeps its glow when you open it, in the open tab's color.

## v0.6.88-beta.2 — 2026-12-22

### Changed
- Tab bar: the open tab's highlight is one piece that glides to the tab you open, with its outline and glow, while the icons and labels fade to their colors. Before, the outline jumped to the new tab and its fill followed. On a touch screen the tapped icon dips instead of the whole tab flashing brighter.

## v0.6.88-beta.1 — 2026-12-22

### Fixed
- Tab bar: opening a tab whose icon is lit (an AC running, the car charging, something playing) fades straight to the theme's color, in every theme. It flashed grey or white first. Closing a tab no longer flashes either.

## v0.6.87 — 2026-12-22

### Changed
- Themes: an open tab whose icon is lit because something is active (an AC running, the car charging, something playing) shows it in the theme's color, like every other open tab. Closed tabs keep their colored glow.

### Added
- Media, card editor: when the screen time is up, the TV can also be blocked on the network with AdGuard Home (app or another device), Pi-hole 6 or a switch: the whole internet, or only YouTube, Netflix and other services or sites. Only that TV is blocked, until time is available again.
- Media, card editor: *Copy for Node-RED* copies the screen time automation as a Node-RED flow, network block included.
- Media, card editor: *On the TV* has a *Nothing* choice, for a network block or a notification only.

## v0.6.87-beta.2 — 2026-12-22

### Fixed
- Themes: an open tab whose icon is lit because something is active (an AC running, the car charging, something playing) shows it in the theme's color, like every other open tab, instead of white.

## v0.6.87-beta.1 — 2026-12-22

### Changed
- Themes: an open tab whose icon glows (an AC running, the car charging, something playing) now shows its icon in white with a soft white glow in every theme, as Carbon does; in a light look it takes the open tab's color.

### Added
- Media, card editor: when the screen time is up, the TV can also be blocked on the network with AdGuard Home (app or another device), Pi-hole 6 or a switch: the whole internet, or only YouTube, Netflix and other services or sites. Only that TV is blocked, until time is available again.
- Media, card editor: *Copy for Node-RED* copies the screen time automation as a Node-RED flow, network block included.
- Media, card editor: *On the TV* has a *Nothing* choice, for a network block or a notification only.

## v0.6.86 — 2026-12-22

### Fixed
- Energy: with several solar sources in Home Assistant's Energy settings (inverters, strings, battery PV inputs), Energy History, today's power chart and the live solar power now add them all up, as Home Assistant's Energy dashboard does. Only the first was read, so a source that reads 0 hid all solar (#261).
- Energy: grid energy from every tariff in Home Assistant's Energy settings (peak / off-peak) is added up; only the first was read.
- Energy: devices Home Assistant marks as inside another (a fridge on a metered kitchen circuit) show under it, indented, and are counted once: the devices no longer add up to more than the home used, and Untracked shows again.
- Rename sheet (pencil while editing): Media lists every TV with its buttons, and Music lists every player, not only the one shown.

### Changed
- Energy, card editor: one switch, *Use Home Assistant's Energy settings*. On (new dashboards): everything comes from Settings → Dashboards → Energy, and the editor lists what it found there. Off (`energy_settings: false`): the card uses only the sensors you pick, grouped by Grid, Solar, Battery, Devices and Gas & water. A dashboard that already names its own sensors and never set the switch keeps using them, and takes everything else from Home Assistant's Energy settings, as before.
- Energy History: a tab row under the date (Summary · Cost · Solar) shows one panel at a time, so the card is much shorter; the chart and devices stay below. On a phone, Custom and Compare show as icons only.
- Energy History: Net Imported shows only the net and its bar (imported and exported are the totals just above it).
- Energy: the Solar Forecast box reads the forecasts linked to the solar sources in Home Assistant's Energy settings (several added up), else the Forecast.Solar sensors as before.
- Energy: a home with no solar shows Grid → Home only: no Solar bubble at 0 W, and no Solar in the power chart's legend, the Power sheet or Energy History.
- Energy: lines hidden on today's power chart (tap Solar, Grid, Exported or Home in its legend) stay hidden on that device after a reload (#261).
- Card editor, Media: reorganised into three folding parts (TVs & speakers, Screen time, Buttons), with one fold per screen time and per button; each fold's line says what is set, and a screen time is added for a TV with one tap.
- Tests run faster: they wait until the card is ready instead of fixed pauses, and run as parallel jobs on GitHub.

### Added
- Media: several TVs. The Media card shows a tab for each TV (room name, a dot and Playing / Paused / Off). It opens on the TV that's playing, otherwise the last one you picked on this device, and tapping a TV in the 3D house that's linked to one of your TVs opens the Media tab on that TV (the 3D-only card still opens the room). The Media tab glows while any TV plays and counts them when it's more than one. Pick the TVs in the card editor under Tabs & panels → Media → TVs; left empty, every TV is found on its own.
- Media, good to know: with no TVs picked, the card now also counts the players linked to TV pieces you placed in the 3D house. If one of them is a box next to your TV (a Shield, an Apple TV…), it gets its own tab; to keep a single TV, pick it under Tabs & panels → Media → TVs.
- Media, several TVs: a screen time and a Media button can belong to one TV (card editor: its TV field, which lists your own TVs). It then shows on that TV's tab only, and the tab gets an orange dot when that TV's screen time is almost out (red when it's up or blocked).
- Card editor, Media → Screen time: **Create for this TV** makes the helpers a screen time needs (a sensor that counts today's watching and a daily limit picker) and fills them in; **Add Block and Force Unblock** makes those two switches. Admins only.
- Card editor, Media → Screen time → **When the time is up**: creates a Home Assistant automation for each TV that goes to the home screen (Android TV, Fire TV, Apple TV, Roku), pauses or turns the TV off, warns before, and sends a notification to the phones you pick.
- Energy: home batteries: a Battery bubble under the flow (power, charging or discharging, charge level), its flow lines, and the battery in today's power chart; Home now counts the battery in or out. `battery_level` picks the charge sensor when it isn't found on the battery's device.
- Energy: costs (with prices set): under Today / Month / Year, and grid cost, export income, net cost and what solar saved in Energy History.
- Energy: Month can start on a day of your choice (card editor → Energy → *Month starts on day*, `month_start_day`), e.g. the 15th for a bill that runs from the 15th to the 15th of next month; Month's energy and cost count from that day, shown under it.
- Energy: `solar_energy` (card editor: Tabs & panels → Energy) picks the solar energy meter, or several, for Energy History and today's power chart, in place of Home Assistant's Energy settings (#261). `solar_power` takes a list of power sensors too (added up).
- Energy History: self-sufficiency and solar used at home gauges, and the low-carbon share with Electricity Maps.
- Energy History: Compare, the previous period as faded bars behind and the change over the same days.
- Energy History: Gas and Water tiles (total, cost, change, daily bars) when set in Home Assistant's Energy settings.
- Card editor, Energy: *Show on the Energy tab*, one switch per part (energy flow, today's power, battery, costs, gauges, Compare, gas & water, low-carbon, solar forecast, devices); a part with no data is greyed with the reason (`show`).

### Thanks
Thanks to [@dorontula](https://github.com/dorontula) for reporting that Energy History missed solar with several sources, for suggesting the solar meter option and the remembered chart lines, and for testing them in the beta (#261).

## v0.6.86-beta.7 — 2026-12-22

### Fixed
- Rename sheet (pencil while editing): Media lists every TV, whichever tab is open, with every tab's buttons; Music lists every player, not only the one shown.
- A TV renamed on the dashboard shows its new name on its Media tab (it kept its room's name).

## v0.6.86-beta.6 — 2026-12-22

### Changed
- Card editor, Media: reorganised into three folding parts (TVs & speakers, Screen time, Buttons), with one fold per screen time and per button; each fold's line says what is set, and a screen time is added for a TV with one tap.
- Card editor, Media: a screen time's and a button's TV is picked from your own TVs only (the ones picked under TVs, else the ones found), with Every TV first; the lists follow as you pick TVs, and the field is hidden with fewer than two TVs.

### Added
- Card editor, Media → Screen time: **Create for this TV** makes the helpers a screen time needs (a sensor that counts today's watching and a daily limit picker) and fills them in; **Add Block and Force Unblock** makes those two switches. Admins only.
- Card editor, Media → Screen time → **When the time is up**: creates a Home Assistant automation for each TV that goes to the home screen (Android TV, Fire TV, Apple TV, Roku), pauses or turns the TV off, warns before, and sends a notification to the phones you pick.

## v0.6.86-beta.5 — 2026-12-21

### Fixed
- Energy History: on tablets and computers, Custom and Compare show their names next to the icon again (icons only on a phone); the Cost and Solar panels have the same room under them as Summary, so the chart no longer sits right against them.

### Changed
- Tests run faster: the browser tests wait until the card is ready instead of fixed pauses, and on GitHub they and the visual tests run as parallel jobs.
- Tests: the curtain and glass door checks wait for the 3D piece to finish moving, so they pass on slower machines too.

### Added
- Media: several TVs. The Media card shows a tab for each TV (room name, a dot and Playing / Paused / Off). It opens on the TV that's playing, otherwise the last one you picked on this device, and tapping a TV in the 3D house that's linked to one of your TVs opens the Media tab on that TV (the 3D-only card still opens the room). The Media tab glows while any TV plays and counts them when it's more than one. Pick the TVs in the card editor under Tabs & panels → Media → TVs; left empty, every TV is found on its own.
- Media, good to know: with no TVs picked, the card now also counts the players linked to TV pieces you placed in the 3D house. If one of them is a box next to your TV (a Shield, an Apple TV…), it gets its own tab; to keep a single TV, pick it under Tabs & panels → Media → TVs.
- Media, several TVs: a screen time and a Media button can belong to one TV (card editor: its TV field). It then shows on that TV's tab only, and the tab gets an orange dot when that TV's screen time is almost out (red when it's up or blocked).

## v0.6.86-beta.4 — 2026-12-21

### Fixed
- Card editor, Energy: *Month starts on day* has a short label, with its explanation under the field (the long label ran over the number).

### Changed
- Energy History: the same layout on phones, tablets and computers: the Summary · Cost · Solar tabs under the date, Custom and Compare as icons, and the Compare line on one line ("36.4 kWh vs 37.4 kWh · Sun, Dec 20"; the full sentence as its tooltip).

## v0.6.86-beta.3 — 2026-12-21

### Fixed
- Card editor, Energy: *Month and Year from Home Assistant's Energy data* is back with *Use Home Assistant's Energy settings* on; turned off, it shows the Month / Year total sensors to pick (they were only reachable with the switch off).
- Energy: the cost shows under Month and Year also when they come from your own total sensors.

### Changed
- Energy History on a phone: a tab row under the date (Summary · Cost · Solar) shows one panel at a time, so the card is much shorter; the chart and devices stay below. Wider cards show everything, as before.
- Energy History: Net Imported shows only the net and its bar (imported and exported are the totals just above it).
- Energy History: on a phone, Custom and Compare show as icons only, so Day, Week, Month and Year keep their full names.
- Energy: a dashboard that names its own sensors (e.g. `grid_power`) and never set the new *Use Home Assistant's Energy settings* switch takes everything else from Home Assistant's Energy settings again (Energy History, solar, battery, costs…), its own sensors used in their place, as before v0.6.86-beta.2. Only what you pick is used only with the switch turned off in the card editor (`energy_settings: false`).

### Added
- Energy: Month can start on a day of your choice (card editor → Energy → *Month starts on day*, `month_start_day`), e.g. the 15th for a bill that runs from the 15th to the 15th of next month; Month's energy and cost count from that day, shown under it.

## v0.6.86-beta.2 — 2026-12-21

### Fixed
- Energy: devices Home Assistant marks as inside another (a fridge on a metered kitchen circuit) show under it, indented, and are counted once: the devices no longer add up to more than the home used, and Untracked shows again.
- Energy: grid energy from every tariff in Home Assistant's Energy settings (peak / off-peak) is added up; only the first was read.

### Changed
- Energy, card editor: one switch, *Use Home Assistant's Energy settings*. On (new dashboards): everything comes from Settings → Dashboards → Energy, and the editor lists what it found there. Off: the card uses only the sensors you pick, grouped by Grid, Solar, Battery, Devices and Gas & water. A dashboard that already names its own sensors starts off, and from now on reads only what it picks (add its grid import / export meters for Energy History). Off with no sensor picked reads Home Assistant's Energy settings again.
- Energy: the Solar Forecast box reads the forecasts linked to the solar sources in Home Assistant's Energy settings (several added up), else the Forecast.Solar sensors as before.

### Added
- Energy: home batteries: a Battery bubble under the flow (power, charging or discharging, charge level), its flow lines, and the battery in today's power chart; Home now counts the battery in or out. `battery_level` picks the charge sensor when it isn't found on the battery's device.
- Energy: costs (with prices set): under Today / Month / Year, and grid cost, export income, net cost and what solar saved in Energy History.
- Energy History: self-sufficiency and solar used at home gauges, and the low-carbon share with Electricity Maps.
- Energy History: Compare, the previous period as faded bars behind and the change over the same days.
- Energy History: Gas and Water tiles (total, cost, change, daily bars) when set in Home Assistant's Energy settings.
- Card editor, Energy: *Show on the Energy tab*, one switch per part (energy flow, today's power, battery, costs, gauges, Compare, gas & water, low-carbon, solar forecast, devices); a part with no data is greyed with the reason (`show`).

## v0.6.86-beta.1 — 2026-12-21

### Fixed
- Energy: with several solar sources in Home Assistant's Energy settings (inverters, strings, battery PV inputs), Energy History, today's power chart and the live solar power now add them all up, as Home Assistant's Energy dashboard does. Only the first was read, so a source that reads 0 hid all solar.

### Changed
- Energy: a home with no solar shows Grid → Home only: no Solar bubble at 0 W, and no Solar in the power chart's legend, the Power sheet or Energy History.
- Energy: lines hidden on today's power chart (tap Solar, Grid, Exported or Home in its legend) stay hidden on that device after a reload.

### Added
- Energy: `solar_energy` (card editor: Tabs & panels → Energy) picks the solar energy meter, or several, for Energy History and today's power chart, in place of Home Assistant's Energy settings.
- Energy: `solar_power` takes a list of power sensors too (added up).

## v0.6.85 — 2026-12-20

### Fixed
- The 3D view's start angle (My view, `my_view`) frames each floor in the middle again. An angle saved or written without a centre (`x` / `z`) looked at one corner of the house on every floor; it now frames the shown floor (as Fill the window does), and 📷 → Save what I see leaves the centre out unless the view was moved off its framing.
- Carbon theme: the Media card's play / pause button is colored again (it was a white icon on a light button).

### Changed
- Energy History, Custom: the dates are picked in a range picker like Home Assistant's Energy one: tap the first and last day on a month with the range drawn across it, then Select; tap the month's name to pick a month or a year quickly. ‹ › move the range by its own length, and the range shows its dates and number of days.
- Energy History: every number now shows its unit (kWh) in small grey text: the totals, imported / exported, the device list and a picked bar's details.
- Card editor: Theme is a dropdown (six themes no longer wrap onto a second row on phones), and its help describes only the theme picked.

### Added
- New theme “Home Assistant” (`theme: home-assistant`): the card takes the look of the Home Assistant theme in use (the default one, the one picked in your profile, or any theme from HACS, a spooky one included), light or dark as that theme is:
  - its colors everywhere, the areas' own colors (Media's chips, the tabs' glows) and status colors included; a tab's signal (an AC running, the car charging, media playing) takes another of the theme's colors, so it never looks like the selected tab;
  - its card corners, borders, shadows, font and dashboard background, also in a full-page (panel) view such as the Sweet Home dashboard;
  - a card-mod theme's `ha-card` rules (lines, borders, background, blur…), `card-mod-card-yaml` included, on the card's own cards;
  - the 3D view's selected room and motion rings in the theme's accent color.
- New Carbon theme (`theme: carbon`): matte graphite cards with raised panels and glowing ring gauges, in a dark and a light version (Card editor: Look & access → Theme).

## v0.6.85-beta.9 — 2026-12-19

### Fixed

- Home Assistant theme: in a panel view (the full-page view the Sweet Home dashboard makes) the cards keep the theme's borders, corners and shadow; Home Assistant takes them off the card filling the page, and the card now reads the theme's own values that Home Assistant keeps for this.

## v0.6.85-beta.8 — 2026-12-19

### Fixed

- Home Assistant theme: a card-mod theme's card lines and borders show on the dashboard too, not only in the card's configuration preview (the card now also reads them from the theme card-mod names, or the theme itself, when the page's copy can't be used).

### Changed

- Energy History, Custom: the range's dates show without a calendar icon beside them (tap them to open the picker).

## v0.6.85-beta.7 — 2026-12-19

### Fixed

- Home Assistant theme: a tab's signal (Climate with an AC running, Car charging, Media playing; the Calendar's counter) no longer takes the theme's accent, so it doesn't look like the selected tab: it takes another of the theme's colors, always clearly different from the accent.
- Home Assistant theme: the card follows a theme picked in your profile as soon as it is picked (it waited for Home Assistant's default theme to change), and a card-mod theme's card rules are read from the theme itself too, including `card-mod-card-yaml`, so its lines and borders reach the cards.

### Changed

- Card editor: Theme is a dropdown (six themes no longer wrap onto a second row on phones), and its help describes only the theme picked.
- Energy History, Custom: the dates are picked in a range picker like Home Assistant's Energy one (a month to tap the first and last day on, the range drawn across it, Cancel / Select; tap the month's name to pick a month or a year quickly); ‹ › move the range by its own length.

## v0.6.85-beta.6 — 2026-12-19

### Fixed

- Home Assistant theme: the areas' own colors (Media's violet chips such as Shows / Movies, the tabs' glows) now use the theme's accent, and every fixed status color (amber, red, green, blue) uses the theme's.

### Changed

- Home Assistant theme: shadows follow the theme everywhere: sheets, the room panel, header chips and toasts take the theme's card shadow, and the shadows inside cards (buttons, rows) go, as on Home Assistant's own cards.
- Home Assistant theme: the card uses the theme's font (Arabic keeps the device's Arabic font).
- Home Assistant theme: status colors fall back to the theme's plain and state colors when it has no warning / success / error / info color.

### Added

- Home Assistant theme: a card-mod theme's `ha-card` rules (background, border, shadow, blur…) apply to the card's own cards too.

## v0.6.85-beta.5 — 2026-12-19

### Added

- New theme “Home Assistant”: the card takes the colors of the Home Assistant theme in use (the default one, or any theme from HACS, a spooky one included), light or dark as that theme is, with its card corners, shadows and dashboard background; the 3D view’s selected room and motion rings take the theme’s accent color.

## v0.6.85-beta.4 — 2026-12-19

### Fixed

- Carbon theme: the Media card's play / pause button is colored again (it was a white icon on a light button).

### Changed

- Energy History: every number now shows its unit (kWh) in small grey text: the totals, imported / exported, the device list and a picked bar's details.

## v0.6.85-beta.3 — 2026-12-18

### Fixed

- The 3D view's start angle (My view, `my_view`) frames each floor in the middle again. An angle saved or written without a centre (`x` / `z`) looked at one corner of the house on every floor, so smaller floors sat off to one side with mostly ground showing. Such an angle now frames the shown floor (as Fill the window does), and 📷 → Save what I see leaves the centre out unless the view was moved off its framing; a view moved on purpose keeps its own centre, as before.

## v0.6.85-beta.2 — 2026-12-18

### Changed

- Carbon theme: every box on every tab is raised (Media's library, coming up and downloads, Calendar, Energy history, Zigbee…), the ring gauges have a raised centre, and a tab with something running only glows, as in the other themes.

## v0.6.85-beta.1 — 2026-12-18

### Added

- New Carbon theme (`theme: carbon`): matte graphite cards with raised panels and glowing ring gauges, in a dark and a light version (Card editor: Look & access → Theme).

## v0.6.84 — 2026-12-17

### Fixed
- Faster on PCs: the dashboard no longer keeps the graphics busy while nothing changes. The background glow stays still on every device (as it drifted, every card's frosted glass was drawn again, many times a second), the "Building your home…" spinner stops once the house shows (it kept spinning unseen), and the 3D card no longer blurs the page behind it in the classic look (the blur changed no pixel, yet was redone for every frame of the 3D view).
- Christmas decorations use much less power: the snow falls in small steps 20 times a second, at the same speed on any page (on a phone's long page it fell much faster); the cards' lights twinkle in steps on PCs too, as on phones; and when only the house's Christmas lights twinkle, the 3D view is drawn 12 times a second instead of 30.
- On a PC, the 3D view's room labels no longer show on top of the open room panel.
- A start view saved for "Only this computer" (📷 → Save what I see) is no longer lost when the browser's cache is cleared: it is kept in your Home Assistant profile too.
- Phones and tablets: a tap's result (a light turned on, a door locked) shows as soon as Home Assistant reports it, instead of up to 0.4 s later.
- Phones and tablets: sliders (brightness, volume) also catch a finger just above or below the bar, and the view mode and 3D view buttons get a finger-sized touch area; they look the same.
- Units beside small numbers (kW, °C, %) are no smaller than 9 px (some were 6.5 px, unreadable).

### Changed
- Media card: a cleaner layout. The player is one line (picture, title, previous / play / next) with a mute button by the volume; the − / + volume buttons are gone. Screen time is one row per person or TV with the time against the limit ("1 h 32 min of 2 h") and a status (time left, Time is up, Blocked, Allowed); a tap opens its sheet with Access (By limit / Block now / Allow anyway, in place of the Block and Force Unblock tiles), its limit pickers and History. Your own buttons are chips under Quick actions.
- The room panel is a little wider on a PC, so more of each row fits.
- Tablets in portrait (600–820 px wide, such as an iPad): the view modes show their names, the 3D view's room labels are full size (humidity and rooms without readings too) and cameras sit two to a row, as on a PC. Phones keep the compact layout.

### Added
- Media card: several screen times, each with its own name and icon (one per TV or child), each with its own row. Card editor: Tabs & panels → Media → Screen time → **Add a screen time**; the first one (picked above) gets a name too.
- Media card, screen time: more pickers besides Daily limit (a weekend limit, a bedtime…), each with its own name and icon, in the screen time's sheet. Card editor: Screen time → **More pickers in this box**.
- Media card, screen time: works with Home Assistant's own helpers. Watched today and the daily limit can be a History Stats sensor (or any duration sensor, in hours, minutes or seconds) or a number helper (minutes), besides H:MM:SS. With no daily limit entity, the limit is read from the Daily limit picker's option ("1 hour", "90 min"). The card editor shows how to make a History Stats sensor that counts the TV's time today.

## v0.6.84-beta.5 — 2026-12-17

### Fixed

- On a PC, the 3D view's room labels no longer show on top of the open room panel.
- A start view saved for "Only this computer" (📷 → Save what I see) is no longer lost when the browser's cache is cleared: it is kept in your Home Assistant profile too.

### Changed

- The room panel is a little wider on a PC, so more of each row fits.

## v0.6.84-beta.4 — 2026-12-17

### Fixed
- Faster on PCs: the dashboard no longer keeps the graphics busy while nothing changes. The background glow stays still on every device (as it drifted, every card's frosted glass was drawn again, many times a second), the "Building your home…" spinner stops once the house shows (it kept spinning unseen), and the 3D card no longer blurs the page behind it in the classic look (the blur changed no pixel, yet was redone for every frame of the 3D view).
- Christmas decorations use much less power: the snow falls in small steps 20 times a second, at the same speed on any page (on a phone's long page it fell much faster); the cards' lights twinkle in steps on PCs too, as on phones; and when only the house's Christmas lights twinkle, the 3D view is drawn 12 times a second instead of 30.
- Phones and tablets: a tap's result (a light turned on, a door locked) shows as soon as Home Assistant reports it, instead of up to 0.4 s later.
- Phones and tablets: sliders (brightness, volume) also catch a finger just above or below the bar, and the view mode and 3D view buttons get a finger-sized touch area; they look the same.
- Units beside small numbers (kW, °C, %) are no smaller than 9 px (some were 6.5 px, unreadable).

### Changed
- Tablets in portrait (600–820 px wide, such as an iPad): the view modes show their names, the 3D view's room labels are full size (humidity and rooms without readings too) and cameras sit two to a row, as on a PC. Phones keep the compact layout.

## v0.6.84-beta.3 — 2026-12-17

### Fixed
- Media server card, Coming up: TV episodes' posters line up with the movies' again (the new Media card's player style leaked onto them).
- Media card, screen time: a limit picker in a person's sheet opens again (its list closed straight away); after picking, the sheet comes back.

## v0.6.84-beta.2 — 2026-12-17

### Fixed
- Media card, screen time: a picker's own name shows as you typed it ("Weekend limit" no longer becomes "Weekend Limit").

### Changed
- Media card: a cleaner layout. The player is one line (picture, title, previous / play / next) with a mute button by the volume; the − / + volume buttons are gone. Screen time is one row per person or TV with the time against the limit ("1 h 32 min of 2 h") and a status (time left, Time is up, Blocked, Allowed); a tap opens its sheet with Access (By limit / Block now / Allow anyway, in place of the Block and Force Unblock tiles), its limit pickers and History. Your own buttons are chips under Quick actions.

### Added
- Media card, screen time: works with Home Assistant's own helpers. Watched today and the daily limit can be a History Stats sensor (or any duration sensor, in hours, minutes or seconds) or a number helper (minutes), besides H:MM:SS. With no daily limit entity, the limit is read from the Daily limit picker's option ("1 hour", "90 min"). The card editor shows how to make a History Stats sensor that counts the TV's time today.

## v0.6.84-beta.1 — 2026-12-17

### Added
- Media card: several screen times, each with its own name and icon (one per TV or child). Card editor: Tabs & panels → Media → Screen time → **Add a screen time**; the first one (picked above) gets a name too. The card shows one Watched today box each.
- Media card, screen time: more pickers in the same box besides Daily limit (a weekend limit, a bedtime…), each with its own name and icon. Card editor: Screen time → **More pickers in this box**.

## v0.6.83 — 2026-12-17

### Fixed
- Card editor, Media → Buttons (and Water → Pumps): a button picked now shows its name / icon row straight away, instead of only after saving and reopening the editor.
- Changing the walls setting in the card editor now redraws the 3D house straight away (no reload needed).
- Media: the screen time Block button and the downloads Speed limit button only show when their switch is set (they showed with nothing set).
- Energy: the grid and solar statistics are only asked for the meters that are set. With no grid export (or solar) meter set, the card no longer asks Home Assistant for a missing statistic, which Home Assistant rejects with an error.
- View only: the car's Climate & comfort pop-up now asks for the PIN before it opens in a locked place, instead of opening and then asking at each control.
- 3D view: light colors are read as sRGB, so they no longer come out washed out (a mid blue looked pale lavender), and a sofa's picked cushion color is drawn as picked.
- 3D view: a ceiling light's lamp, glow and floor pool follow its brightness instead of showing every light that is on at full strength; a light that changes color while on fades to the new color smoothly.
- 3D view: a room whose LED strips or spots are drawn one per light (`light_place`) no longer keeps the view redrawing at full speed while those lights are on; it goes back to its idle frame rate once they have faded in.
- 3D view: a window with its own sill is drawn as part of the outer wall, its frame bar is as long as the window, and a floor-length window has no dark bar along the floor.

### Changed
- Card editor: Tabs & panels is much faster. A panel's settings are built when you open it, so a change (a switch, Card order) no longer rebuilds every closed panel's fields.
- 3D view: softer lighting. A ceiling light is a small glowing bulb with a soft glow, lighting the floor with a soft pool that fades toward the walls; neighbouring lights' colors blend.
- A light that is on shows its row in its own color (room pop-up and Lights sheet) instead of the same amber for every light.
- View only: the older "They can still control" setting is removed automatically when the card editor opens, so only the locked tabs, cards and devices need the PIN.
- Media card: your own buttons sit under the Watched today box.

### Added
- Media card: your own buttons (Tabs & panels → Media → Buttons), each with its own name and icon, and One press or Two presses (tap again to confirm), as for the Water card's pumps. A switch turns on / off and lights up while on; a button is pressed; a script or scene runs.
- Your own cards (`cards`): any Home Assistant card, a custom one too, in the Home tab's side column or on any other tab, in this card's look and theme, with an optional heading, placed with Card order. Card editor: Tabs & panels → each tab → Your own cards. Card order marks the cards that don't show as *Not shown*.
- My view: in edit mode, the 📷 button in the 3D view's header opens the Start view sheet. **Save what I see** keeps the floor plan or 3D, the floor, the angle and zoom for *Only this phone* or *All phones* (tablets, computers); Look → Start on shows it as **My view**.
- 3D view, "Fill the window" (`fit_view`, Look → 3D house): the floor shown fills the window and adapts to its shape; a long, narrow house is turned to lie along the window's long side, in 3D and on the floor plan. Off by default.
- 3D view: ceiling lights glow in their real color, and the room's floor takes their color. Garden light kinds for `light_fx`: `pedestal`, `wall` (lantern) and `uplight`.
- Walls (Look → 3D house): Off / See-through / Cutaway. See-through fades the outer walls facing the camera; Cutaway drops the walls in front of the rooms low and keeps the back walls up.
- Options in Look → 3D house: "Fade crowded room labels" (`label_fade`, off by default) and "Open doors flash red" (`door_flash`, on by default). A room's label can be hidden unless selected (`label: false`).
- Room pop-ups: an optional **All on / All off** button by the Lights heading (`lights_switch: true`), in rooms with two or more lights; it can be hidden room by room in edit mode.
- Windows: each window's own bottom and top of the glass (6th and 7th items of a `windows` entry; card editor: Doors & windows → tap a window). A window that ends lower gets a lintel above it.
- Glass doors: a door's `style` can be `glass` or `sliding`; a lit room's glow shows through them.
- LED strips along one drawn stretch (`strip_runs`), for a strip behind a sofa, under a bench or along a shelf.
- Garden: `path` (patio, paving, stone, gravel, bark, soil, decking or grass), `planter` (raised bed), `bench`, `picnic`, `shed` and `bbq`; `trellis` fences; plant kinds `palm`, `banana`, `fern`, `shrub` and `grass`.
- Stairs can climb the other way (`reverse: true`; card editor: "Climbs the other way").

### Thanks
Thanks to everyone who built this release with us:
- **[BoiledMouse](https://github.com/BoiledMouse)**, for most of the work in it: softer, true-color lighting, Fill the window, garden pieces, plants and lights, glass doors, LED strip runs, window sills, All on / All off, room label fading, reversed stairs, the Energy statistics fix, Your own cards, the faster Tabs & panels editor, and the 3D view settling with per-light strips and spots on.
- **[Tim Volle](https://github.com/crankstyles90-hash)**, for the top of the glass on windows, see-through walls, and the fix that keeps a window with a sill part of the outer wall.

## v0.6.83-beta.10 — 2026-12-17

### Fixed
- Card editor, Media → Buttons (and Water → Pumps): a button picked now shows its name / icon row straight away, instead of only after saving and reopening the editor.
- 3D view: a room whose LED strips or spots are drawn one per light (placed with `light_place`) no longer keeps the view redrawing at full speed for as long as those lights are on; it goes back to its idle frame rate once they have faded in.
- Card editor: Tabs & panels is much faster. A panel's settings are built when you open it, so a change (a switch, Card order) no longer rebuilds every closed panel's fields; Home Assistant's devices are also looked up once per change instead of twice.

### Changed
- Media card: your own buttons now sit under the Watched today box instead of above it.

### Added
- Media card buttons: choose One press or Two presses (tap again to confirm) for each button, as for the Water card's pumps. Turning a switch off is always one tap.

### Thanks
- Thanks to [BoiledMouse](https://github.com/BoiledMouse) for the faster Tabs & panels editor (#241) and the 3D view that settles with per-light strips and spots on (#240).

## v0.6.83-beta.9 — 2026-12-16

### Fixed
- Changing the walls setting in the card editor now redraws the 3D house straight away (no reload needed).
- Media: the screen time Block button and the downloads Speed limit button only show when their switch is set (they showed with nothing set).
- Card editor, Look → Start on: a My view saved for this computer only (📷 → Only this computer) now shows there as My view instead of Automatic; picking another choice forgets it.

### Added
- Media card: your own buttons (Tabs & panels → Media → Buttons), each with its own name and icon. A switch turns on / off and lights up while on; a button is pressed; a script or scene runs.
- Cutaway walls: a new Walls choice in the card editor (Off / See-through / Cutaway). Cutaway drops the walls in front of the rooms low and keeps the back walls up, so you see into every room from any side.

## v0.6.83-beta.8 — 2026-12-16

### Fixed
- Windows: a floor-length window (bottom of the glass 0) has no dark frame bar along the floor; its glass meets the floor.
- My view: the floor plan's own turn, zoom and centre are saved with it. A plan turned (or zoomed) from above and saved opened north up again.

### Changed
- Room pop-ups: All on / All off is a button (with a light bulb icon) instead of a switch.

### Added
- Your own cards (`cards`): any Home Assistant card, a custom one too, in the Home tab's side column or on any other tab (`tab:`), in this card's look and theme (Home Assistant's theme variables point at this card's; their drop-down menus get this card's solid background, so they stay readable), with an optional heading, placed with Card order (`card1`, `card2` …). Card editor: Tabs & panels → each tab → Your own cards, each card with Home Assistant's own card editor. At a glance can be switched off too (`panels.glance: false`).
- Card editor: Card order marks the cards that don't show (switched off, or nothing found) as *Not shown*, and its summary lists only the ones that do. While Tabs & panels is open, the preview in Home Assistant's popup folds its 3D view away, so the cards under it come into sight, and it opens the tab whose cards you just changed.

## v0.6.83-beta.7 — 2026-12-16

### Fixed
- My view: a floor plan turned into an angled view by dragging is saved as that 3D view and angle. It was saved as the floor plan, so after Save what I see the card went back to the plan.
- 3D view: a window with its own sill is drawn as part of the outer wall again. It was taken for a separate wall, so its wall pieces came out thinner than the wall around it.
- 3D view: a window's frame bar (under the glass, and above it with a top) is as long as the window; it stuck out past it onto the wall.

### Added
- Windows: each window can also have its own top, where the glass ends, as a 7th item of its `windows` entry (`[x1, z1, x2, z2, level, sill, top]`, metres above the floor; default: up to the top of the wall). A window that ends lower gets a lintel above it, for small windows in a dormer or under a sloped ceiling. In the card editor: Doors & windows → tap a window → "Top of the glass".
- 3D view: see-through walls (`wall_fade: true`, card editor → Look → 3D house). The outer walls whose outside faces the camera fade, so you look into the rooms from any side, and they come back as you turn the view; seen from above nothing fades. Off by default.

## v0.6.83-beta.6 — 2026-12-16

### Fixed
- Energy: the grid and solar statistics are only asked for the meters that are set. With no grid export (or solar) meter set, the card no longer asks Home Assistant for a missing statistic id on every refresh, which Home Assistant rejects with an error; with no meter set at all, it doesn't ask.
- 3D view: a sofa's cushion color, when one is picked, is drawn as picked. A picked cushion color close to the frame's was lightened like the default one, so an all-orange sofa showed pale seats under orange pillows; only an unpicked cushion color is lightened now.
- 3D view: light colors are read as what they are, sRGB. A light's `rgb_color` was used as linear light, so colors came out washed out and too light (a mid blue looked pale lavender); they are converted now, and the room glow mixes them in linear light.
- 3D view: a ceiling light's lamp, glow and floor pool follow its brightness (15 % at the lowest, full at 100 %) instead of showing every light that is on at full strength, and table lamps and strips dim the same way. All the TV backlight lights of a room are mixed for its TV glow, not only the first one.

### Changed
- A light that is on shows its row in its own color (from its `rgb_color`): the room pop-up's light rows, their icon, level and brightness slider, and the rows of the Lights sheet are tinted in the bulb's color instead of the same amber for every light. Lights that report no color look as before.
- 3D view: with "Fill the window" (`fit_view`) on, the floor plan seen from above is turned like the angled view: a long, narrow house lies along the window's long side (turned a quarter when its long side runs across a wide window, or along a tall one), and the plan is zoomed for that. Off, the plan keeps north up, as before.

### Added
- Room pop-ups: an optional **All on / All off** switch next to the Lights heading (`lights_switch: true`, card editor → Look; off by default), in rooms with two or more lights. With any light on it turns them all off, otherwise all on, in one call. It can be hidden room by room: in edit mode, open the room and tap the eye by the switch (or the room's "All-lights switch" in the card editor).
- Windows: each window can have its own sill, the height where the glass starts, as a 6th item of its `windows` entry (`[x1, z1, x2, z2, level, sill]`, default 0.75 m; 0 makes a floor-length window). In the card editor: Doors & windows → tap a window → "Bottom of the glass".
- Glass doors: a door's `style` can be `glass` (a framed glass door that swings open) or `sliding` (a sliding glass door: two framed panes on two tracks, the one at `to` slides in front of the other while its sensor says open). A lit room's glow shows through them even while they are shut. In the card editor: Doors & windows → tap a door → Type; glass doors are drawn light blue on the plan, and a sliding one has no swing arc.
- LED strips can run along one stretch instead of the room's walls: `strip_runs: {light.x: {from: [x, z], to: [x, z], height}}` on a room draws that strip as a glowing line `height` m up (default 0.9) with its glow on what is behind it and on the floor, for a strip behind a sofa, under a bench or along a shelf. In the card editor: Devices → the strip → Runs along → One stretch drawn on the plan, then drag on the plan (drag an end to change its length, the middle to move it).
- Garden pieces: `path` (a path, paving or patio in a surface: patio tiles, paving slabs, stone, gravel, bark, soil, decking or grass), `planter` (a raised bed: a timber border round a bed of bark, soil or gravel; plants and garden lights put in it sit on top), `bench`, `picnic` (a picnic table), `shed` and `bbq`. An outdoor room's Furniture step in the card editor lists them first, with a tip and a Fences & trellis button. The garden surfaces are room floors too, and a `plant` takes a `color` and a `y`.
- Separate walls: a `trellis` kind (a square lattice between posts with a top rail, 1.8 m high, in its own `color`). The card editor's separate-wall tool lists the walls of the floor as buttons (kind and length), so a thin fence can be picked without hitting it on the plan.
- Plant kinds: a `plant`'s `kind` can be `palm` (a fan palm; `stems` above 1 makes a clump), `banana`, `fern`, `shrub` or `grass` (ornamental grass), besides the potted plant (`pot`, the default). Each is built from a few merged meshes with leaf-shaped textures, so a plant costs two or three draw calls and casts leaf-shaped shadows. In the card editor: the plant's Kind of plant (and Stems for a palm).
- 3D view: "Open doors flash red" can be turned off (`door_flash: false`, Card editor → Look → 3D house). An open door is then shown open without the red pulse, and the 3D view goes back to its idle frame rate once the door has swung open. On by default, as before.

## v0.6.83-beta.5 — 2026-12-16

### Changed
- Start view, made simpler: one **📷 button** in the 3D view's header, shown while the dashboard is being edited, opens the Start view sheet. **Save what I see** keeps what the 3D view shows (floor plan or 3D, the floor, the angle and zoom) for *Only this phone* (the default) or *All phones* (tablets, computers). Look → Start on shows it as **My view**; another choice there forgets it. This replaces the Save 3D angle buttons in the editor and holding the floor plan / 3D / floor buttons; an angle saved with the betas carries on as My view.

## v0.6.83-beta.4 — 2026-12-16

### Added
- Card editor → Look → 3D house → Start on: a **Save 3D angle** button on each row (phones, tablets, computers) saves the 3D angle the preview shows now as that kind of device's start; the ✕ next to it forgets it.

## v0.6.83-beta.3 — 2026-12-16

### Changed
- 3D view, "Fill the window" (`fit_view`): the house now fills more of the window and adapts to its shape: on a tall phone screen a wide house is turned so its long side runs up the screen and seen a little more from above, a long house in a wide window is turned side-on, and with a single floor the space kept for floor buttons is used too.

### Added
- 3D view: a saved start angle for phones, tablets and computers. Turn the 3D view the way you like, long press its 3D button (or the floor plan button) and save the angle on this device only or, for admins, for all phones, tablets or computers; the same sheet picks whether the view opens on the floor plan or in 3D. A saved angle can be cleared in Card editor → Look → 3D house.

## v0.6.83-beta.2 — 2026-12-16

### Changed

- 3D view: fading overlapping room labels is now an option, "Fade crowded room labels" (`label_fade`, Card editor → Look → 3D house), off by default so every label shows as before. A room's own "Label on the 3D view" switch (`label: false`) works as it did.

## v0.6.83-beta.1 — 2026-12-16

### Fixed

- View only: the car's Climate & comfort pop-up now asks for the PIN before it opens in a locked place, instead of opening and then asking at each control.
- 3D view: a light strip or hanging light that changes color while it stays on now fades to the new color smoothly, instead of in jumps at the idle frame rate.

### Changed

- View only: the older "They can still control" setting is removed automatically when the card editor opens (it takes effect when you Save), so only the locked tabs, cards and devices need the PIN.
- 3D view: softer lighting. A ceiling light is a small glowing bulb with a soft glow round it, and lights the floor with a soft pool that fades out toward the walls, instead of a flat disc with a hard-edged halo. Pools add up where they overlap, so the colors of neighbouring lights blend.

### Added

- 3D view: a new "Fill the window" option (`fit_view`, Card editor → Look → 3D house) zooms the angled view so the floor shown fills the window, clear of its buttons, each floor framed on its own; a long, narrow house in a wide window is turned side-on. Off by default, so the view stays as it was.
- Garden light kinds for `light_fx`: `pedestal` (a short post with a glowing head), `wall` (a wall lantern) and `uplight` (a light set in the ground with a soft beam going up). They are placed like ceiling lights (`light_place`, or a free place of their own, even a single one), and are in the card editor's light type list. A lawn or paving lit by colored lights keeps its own color; the lights' pools color it.
- 3D view: ceiling lights glow in their real color. A ceiling light that reports a color (`rgb_color`) tints its lamp and glow in it, the room's floor takes the color of its ceiling and hanging lights (mixed by brightness), and each placed ceiling light casts a soft pool of its color on the floor. Lights with no color keep the usual warm glow.
- Stairs can climb the other way: `reverse: true` (or `from` past `to` along the climb) turns a flight round, its steps, arrow and motion dots included. In the card editor, Turn now steps stairs round all four ways (it only swapped x and z before), there is a "Climbs the other way" switch, and the plan shows a dot at the end the flight climbs to.
- 3D view: a room label that overlaps a more important one (the selected room, motion, lights on, a bigger room; outdoor rooms rank lower) fades back, and comes up again on hover. A room with `label: false` (card editor: the room's "Label on the 3D view" switch) shows its label only while it is selected.

## v0.6.82 — 2026-12-15

### Fixed

- View only: a locked selector (fan speed, source, mode…), the calendar's New event form and the to-do's Add a task field now ask for the PIN before they open, instead of opening and then refusing the choice.
- View only: someone locked out of some devices could control them after opening the card editor and leaving edit mode, until the Home Assistant app was restarted. Edit mode no longer lifts the lock.
- The System tab now shows when only the Online / offline timeline is on (with Needs Attention, Zigbee, Home Lab and Devices off).

### Changed

- View only: "They can still control" is gone. Anything not in a locked tab, card or device list can be controlled. A `view_allow` already in the YAML still works and shows in the editor as an older setting until it is removed.
- The home icon next to the title now takes the colors of the chosen theme (Terracotta, Winter, Frieren) instead of always the Classic indigo-teal.
- Media Server: the Sonarr and Radarr download queues are one row ("1 episode · 2 movies") instead of two; it opens the Download queue with its Shows and Movies tabs.

### Added

- View only: lock whole tabs, whole cards (the 3D house and rooms included) or single devices, and allow single devices even inside a locked tab or card (Card editor → Look → Access). Locked tabs and cards still open and show everything; their controls need the PIN.

## v0.6.82-beta.3 — 2026-12-15

### Added

- View only: lock whole tabs, whole cards (the 3D house and rooms included) or single devices, and allow single devices even inside a locked tab or card (Card editor → Look → Access). Locked tabs and cards still open and show everything; their controls need the PIN.

## v0.6.82-beta.2 — 2026-12-14

### Fixed

- View only: someone locked out of some devices could control them after opening the card editor and leaving edit mode, until the Home Assistant app was restarted. Edit mode no longer lifts the lock.

### Changed

- The home icon next to the title now takes the colors of the chosen theme (Terracotta, Winter, Frieren) instead of always the Classic indigo-teal.
- Media Server: the Sonarr and Radarr download queues are one row ("1 episode · 2 movies") instead of two; it opens the Download queue with its Shows and Movies tabs.

## v0.6.82-beta.1 — 2026-12-14

### Fixed

- The System tab now shows when only the Online / offline timeline is on (with Needs Attention, Zigbee, Home Lab and Devices off).

## v0.6.81 — 2026-12-13

### Fixed

- View only: the Car tab's controls and the water pumps / irrigation zones are now locked too, even when switches, locks or climate are allowed; allow them with the new "Car" and "Water" kinds.
- View only: gates and garage doors (and the gate / door relays) are now locked even when switches, locks or covers are allowed; allow them with the new "Gates and garage doors" kind.
- Frieren theme: the tab counters now follow the Tab counters setting (Bottom corner put them at the top before).
- Winter theme: the section counts in Needs Attention are small again, as meant.
- Winter theme: the frost's glow along the cards' edges fades out smoothly instead of stopping in a straight line.
- Winter theme, light version: the deeper steel-blue frost of the design, with neutral frosted rows, cyan pills and an icy clock.

### Changed

- View only: "Everything else" is split into "Vacuums and mowers", "Calendar and to-do" and "Selectors and numbers"; if you allowed "Everything else", tick the new ones you want too.
- Winter theme, light version: a darker steel-blue sky and less milky frosted glass, so the accent colors (tabs, temperatures, icons) stand out clearly.
- Frieren theme: tab and card badges, Home Lab gauges and tiles, and the Zigbee rings' gold compass now use the owner's artwork.
- Frieren theme: sharper card frames without the small gaps at the edges, framed rows like the artwork, battery % in the battery's color, the gauge labels closer to their rings, the open tab keeps its ring, smaller section counts in Needs Attention, a new night sky behind the dark look and a slimmer gold frame around the tabs.
- Terracotta theme: Needs Attention and Devices use the same card color as the other cards.
- Terracotta theme: a tab with something running (an AC on…) only glows, instead of looking selected.
- Terracotta theme: the pop-ups (details, pickers, the room panel, messages) have the same textured background as the cards.

### Added

- New Frieren theme (`theme: frieren`, or Look & access → Theme): a storybook night sky, gold-framed cards with blue flowers in their corners, serif titles and badge icons, in a dark (navy) and a light (parchment) version.
- New Winter theme (`theme: winter`, or Look & access → Theme): icy frosted glass with frost in the cards' corners, in a dark and a light version.
- New Terracotta theme (`theme: terracotta`, or Look & access → Theme): warm earth colors on textured cards, in a dark and a light version.

## v0.6.81-beta.6 — 2026-12-13

### Fixed

- Frieren theme: the tab counters now follow the Tab counters setting (Bottom corner put them at the top before).

## v0.6.81-beta.5 — 2026-12-13

### Changed

- Winter theme, light version: a darker steel-blue sky and less milky frosted glass, so the accent colors (tabs, temperatures, icons) stand out clearly.

## v0.6.81-beta.4 — 2026-12-12

### Fixed

- Winter theme: the section counts in Needs Attention are small again, as meant.
- Winter theme: the frost's glow along the cards' edges fades out smoothly instead of stopping in a straight line.
- Winter theme, light version: the deeper steel-blue frost of the design, with neutral frosted rows, cyan pills and an icy clock.

### Changed

- Frieren theme: tab and card badges, Home Lab gauges and tiles, and the Zigbee rings' gold compass now use the owner's artwork.
- Frieren theme: sharper card frames without the small gaps at the edges, framed rows like the artwork, battery % in the battery's color, the gauge labels closer to their rings, the open tab keeps its ring, smaller section counts in Needs Attention, a new night sky behind the dark look and a slimmer gold frame around the tabs.

### Added

- New Frieren theme (`theme: frieren`, or Look & access → Theme): a storybook night sky, gold-framed cards with blue flowers in their corners, serif titles and badge icons, in a dark (navy) and a light (parchment) version.

## v0.6.81-beta.3 — 2026-12-12

### Added

- New Winter theme (`theme: winter`, or Look & access → Theme): icy frosted glass with frost in the cards' corners, in a dark and a light version.

## v0.6.81-beta.2 — 2026-12-12

### Changed

- Terracotta theme: Needs Attention and Devices use the same card color as the other cards.
- Terracotta theme: a tab with something running (an AC on…) only glows, instead of looking selected.
- Terracotta theme: the pop-ups (details, pickers, the room panel, messages) have the same textured background as the cards.

## v0.6.81-beta.1 — 2026-12-11

### Added

- New Terracotta theme (`theme: terracotta`, or Look & access → Theme): warm earth colors on textured cards, in a dark and a light version.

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

- The electric car's Charging card moved from the Energy tab to the new Car tab, and now draws your car from the side as the model picked for the Car card (sedan, SUV, hatchback, van, pickup…, in its color).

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
- Car tab: the Charging card now draws your car from the side as the model picked for the Car card (sedan, SUV, hatchback, van, pickup…, in its color), in place of the same estate car for every model.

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

- Card editor, Furniture: a piece's colors are now also shown as hex codes under its color pickers. Type or paste a code (#e2725b), copy one code with a tap, or use Copy colors / Paste colors to give another piece the same colors (each part onto the part of the same name).
- Rooms with two or more ceiling lights, spot groups or LED strips: each one now has its own place in the room (a half, a quarter or the middle; a strip picks its walls), chosen next to the light in the card editor's Entities tab. Places another light of the same kind already has are greyed out, and lights left on Auto spread out on their own, so they never overlap.
- Ceiling lights and spot groups can also go at exact points: pick "Exact spot(s) on the plan" in the Entities tab, then tap the room's plan to put a lamp where it hangs, or add, drag and remove each spot. A point outside the room or too close to another light is refused, with the reason.
- New light type: Hanging light. In 3D it hangs from a ceiling canopy on a cord, with a dome shade, a glowing bulb in the light's color and brightness, a soft cone of light and a pool of light under it. On its own it hangs over the room's table; like a ceiling light it can go in a zone or at an exact point, and it keeps clear of the room's ceiling lights.
- Kiosk mode: the "Only while this is on" helper shows in the Modes card for admins only, so one tap brings Home Assistant's bars back (turn it off with `tile: false`).
- Card editor: Kiosk mode has a "Create a Kiosk mode helper" button that makes an on / off helper (switched on) and picks it, and warns when admins are hidden too, naming the ways back on the Home Assistant app.

## v0.6.77-beta.5 — 2026-12-09

### Fixed

- Needs Attention and the Online / Offline timeline: a Shelly's channels are again listed under the Shelly in one row on newer Home Assistant (which stores them as child devices), not as a row each.

## v0.6.77-beta.4 — 2026-12-09

### Added

- Card editor, Furniture: a piece's colors are now also shown as hex codes under its color pickers. Type or paste a code (#e2725b), copy one code with a tap, or use Copy colors / Paste colors to give another piece the same colors (each part onto the part of the same name).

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
- New light type: Hanging light. In 3D it hangs from a ceiling canopy on a cord, with a dome shade, a glowing bulb in the light's color and brightness, a soft cone of light and a pool of light under it. On its own it hangs over the room's table; like a ceiling light it can go in a zone or at an exact point, and it keeps clear of the room's ceiling lights.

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
- Calendar & To-do options: `mode` keeps the tab to calendars only or to-do lists only (the tab is named and drawn after what it holds), `view` picks the view it opens on, and each calendar and list can get its own color and name. In the card editor they are grouped into a Calendars box and a To-do lists box.
- Tab order (`tab_order`): put the tabs in the order you like, in the card editor under Panels → Tab order.

Thanks to [@MoaClem45](https://github.com/MoaClem45) for suggesting the calendar and for helping to test and debug it (#154).

## v0.6.75-beta.7 — 2026-12-07

### Fixed

- Media Server: the Active torrents tile now counts from qBittorrent's own Active and All lists (refreshed every 30 s), so it matches the Torrents sheet instead of lagging behind Home Assistant's sensor.

### Changed

- Media Server: the Sonarr / Radarr rows under Downloads now sit under their own "Download queue" title, and each row says what is happening (Downloading, Waiting to import, Importing, Queued, Paused, Failed…).
- Editor: the Calendar & To-do options are grouped: what the tab shows first, then a Calendars box (calendars, view, badge, days ahead, names and colors) and a To-do lists box (lists, names and colors).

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
- Calendar & To-do: `mode` keeps the tab to calendars only or to-do lists only (the tab is named and drawn after what it holds), `view` picks the view it opens on, and each calendar and list can get its own color and name in the card editor.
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
- Tab bar: counters sit on the corner of the tab's icon, so tabs no longer change width when one appears. A counter now means something needs attention (doors open, water tank low, alerts). Something running (AC, car charging, TV playing) makes the icon glow in its color instead.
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
- Zigbee mode on the 3D view: your Zigbee devices as dots in their rooms and their links as arcs over the house, colored by link quality; rooms with an offline device turn red, with a weak one amber. Tap a dot for the device.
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
- The full Sweet Home dashboard has a **light look**: `appearance: light`, or `auto` to follow your Home Assistant theme (light or dark). Set it in the card editor under Look → Appearance. Panels, tabs, header and pop-ups turn light, with darker accent colors so text stays readable; the 3D view stays dark. Dark stays the default and looks the same as before.

## v0.6.45 — 2026-11-21

### Fixed

- card-mod: styles added with `card_mod:` are no longer lost when the card is edited (they were removed each time the card redrew itself, until the page was reloaded).

### Added

- Sweet Home 3D follows the dashboard theme, light or dark, like the cards around it. It is drawn inside Home Assistant's card (`ha-card`), so it takes the theme's card background, corners, border and shadow, as well as card-mod theme rules and `card_mod` `ha-card` styles. Its title, buttons and room pop-up use the theme's text colors; the 3D picture stays dark, like a camera image.
- README: a *Styling* section with the card's color variables, the parts to style with card-mod, and examples.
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
