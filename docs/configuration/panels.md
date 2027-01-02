[Sweet Home](../../README.md) › [Configuration](README.md) › Panels

# Panels

Each panel shows only when Home Assistant has something for it. `panels.<name>: false` hides one. Everything on this page goes under
`panels:`, and all of it can be set in the card editor under **Tabs & panels**.

| Tab | Panels |
|---|---|
| Calendar & To-do | [calendar](#calendar-and-to-do) |
| Security | [security](#security) |
| Climate | [climate](#climate) |
| Energy | [energy](#energy) |
| Car | [car](#car) |
| Water & Garden | [water](#water) · [irrigation](#irrigation) |
| Media | [media](#media) · [music](#music) · [media_server](#media-server) · [tv_light](#tv-light-and-speakers) |
| System | [attention](#needs-attention) · [timeline](#online--offline-timeline) · [zigbee](#zigbee) · [homelab](#home-lab) · [devices](#devices) · [Home Assistant Repairs](#home-assistant-repairs) |

## How panels find their devices

Panels with several fields (Security, Media, Irrigation, Energy's live power, and each person's phone panel) follow one rule: leave every field empty and they are found on their own; pick one and only what you pick shows, the empty fields stay empty.

See [examples/panels.yaml](../../examples/panels.yaml) for every panel.

**Found from.** In the card editor, Energy, Media Server and Home Lab start with a list of the integrations they read,
each marked *found* (with how many entities) or *not found* (with what to install). A found one has a switch that
hides its part of the card; it is stored only when off, as `<integration>: false` under that panel (the keys are
listed below).

## Calendar and to-do

`panels.calendar`

Card editor → Tabs & panels → Calendar & To-do.

Your `calendar.*` entities (bin collection, a family
calendar…) and `todo.*` lists on their own **Calendar & To-do** tab. The tab shows once you pick at least one calendar
or list, and is named after what it holds: *Calendar & To-do*, *Calendar* or *To-do*.
- `mode`: `both` (default), `calendar` (calendars only) or `todo` (to-do lists only)
- `entities`: the calendars (`entity_id` or `{entity, name, color, icon}`; `color` is the color of its events and
  its chip, set per calendar in the card editor)
- `todo`: the to-do lists (`entity_id` or `{entity, name, color}`)
- `view`: the view the calendar opens on: `month` (default), `week` or `day`
- `badge`: which events light up the header badge: `tomorrow` (handy for putting the bin out the evening before),
  `today`, `both` (default) or `off`. When nothing is due the badge shows the next event. It opens the tab.
- `days`: how far ahead the header badge and the Next up tile look, today included (1–31; default 7)
- `home`: the **Today & tomorrow** card on the Home tab, under At a glance (default `true`; `false` puts a Next up
  tile in At a glance instead)

**Calendar**: Month (a tap on a day lists its events under the month; on a phone the days show colored dots), Week
and Day (an hour grid, events side by side when they overlap, a line at the time now), with ‹ › and Today. Each
calendar has a chip to show or hide its events (remembered on that device). Tap an event for its details (tap its
place to open it in your maps app), and to delete it where Home Assistant can (Local Calendar and Google can; CalDAV, such as iCloud or Nextcloud, can't: delete
those in the calendar's own app). **+** adds an event to a calendar that takes new events (Local Calendar, CalDAV,
Google…). The week starts on the day set in your Home Assistant profile.

**To-do**: a list's open items (late ones first, then by due date), ticked off with one tap; add an item (with a due
date, and a time, where the list takes them), delete one (a second tap on its bin icon confirms); the done ones folded under
*Done*, with *Clear done*.

Outside the tab: the header badge, the **Today & tomorrow** card on the Home tab (today's and tomorrow's events, and
the to-do items due by tomorrow, late ones under Today; its title opens the tab, its arrow folds the list away), a **To-do** tile in At a glance, and a counter on the tab
while something is on today.

Each event is colored by its calendar's color, or by a color word in its name (*Yellow bin*, *Poubelle jaune*,
*Gelber Sack*), or by what a bin collection takes (paper, garden waste, glass, plastic). A bin due tomorrow says
*Put out tonight*.

```yaml
panels:
  calendar:
    entities: [calendar.bin_collection, {entity: calendar.family, color: '#f472b6'}]
    todo: [todo.shopping_list]
    view: month
    badge: tomorrow
```

## Security

`panels.security`

`alarm`, `locks`, `entrances`, `doors`, `doors_view`, `doors_timeline`, `cameras` (`entity`, `person`, `car`, `motion`, `face`, `plate`), `gate` (`relay`, `sensor`; an older way to add one entrance), `face` (one or more sensors whose state is the recognised name, from Frigate or any other NVR, e.g. one per camera; no template sensor needed. The newest face any of them saw stays as a badge on the Cameras card with how long ago, *Sam · 12 min*, also after the sensor goes back to *None*; *No face* when there was none in Home Assistant's last 7 days of history. Without it, the cameras' own face sensors are used; Frigate's `sensor.<camera>_last_recognized_face` is found by itself)
- `cameras`: `entity_id` or `{entity, name, person, car, motion, face, plate, door, relay}`. Each camera's person, car, motion, face and number plate sensors are found by themselves, by the camera's name (Frigate's `binary_sensor.<camera>_person_occupancy`…) or on its device (Reolink, UniFi Protect and other brands), so no template sensor is needed. For one that is not found, or to use another, pick the camera and its sensors in the card editor under Tabs & panels → Security; `false` (e.g. `motion: false`) hides one. The last plate read in the last 7 days stays on the camera with how long ago: `{entity: camera.street, plate: sensor.street_last_recognized_plate}`.
- `locks`: `entity_id` or `{entity, name, kind, icon}`. A lock shows a padlock (green locked, red unlocked, amber locking or jammed). To show what it locks instead, with a small padlock for the state, set `kind`: `door`, `sliding`, `gate`, `garage`, `window`, `safe`, `car`, `locker`, or an `icon`. A lock's name, kind and icon are set in the card editor under Tabs & panels → Security.
- `doors`: door sensors (`binary_sensor` with the door or garage door class; not given: all of them). `doors_view`: `both` (default), `timeline` or `list`; `doors_timeline`: `fill` (default) or `aligned`; `doors_hours`: `6`, `12`, `18` or `24` (default); see [Doors](#doors-the-last-24-hours).
- `entrances`: gates, garage doors, barriers and shutters next to the locks (pick them in the card editor under Tabs & panels → Security). A `cover` opens, closes, or stops while moving; a relay (`switch`, `button`, `script`) is pulsed, with an optional `sensor` that says whether it is open (without one it shows as closed). The sensor can be a door / contact sensor (on = open), a cover or lock, or a text sensor such as a camera's Frigate state classification (`open`, `closed`, `opening`…; words of your own with `open_states` / `closed_states`, which the card editor asks for once a text sensor is picked). `sensor_2` (or a list) is a backup used when the first gives no clear reading. In the card editor, Tabs & panels → Security shows two sensor pickers per gate, with suggestions: `{entity: switch.gate_relay, sensor: binary_sensor.gate, name: Main Gate, kind: gate}` (`kind`: `gate`, `garage`, `barrier`, `shutter`, `door`, for the icon; the name and kind are set there too). Every tap needs a second tap to confirm. Not given: every garage door and gate cover is shown.

### Doors: the last 24 hours

The Doors block on the Security tab shows each door's day at a glance. A strip per door marks every time it opened in
the last 24 hours (red while it is open now), with how long ago it last opened, and a summary on top: how many are open
now, how many openings, the busiest door, and openings at night (midnight to 5 am); tap one of these for the list of
those openings, newest first, with how long each stayed open. Each bar runs from the door's name to its time, oldest
on the left (or, with `doors_timeline: aligned`, every bar on one scale with -24 h / -12 h / now under them); tap it
to see the opening nearest your tap, when it was and how long it stayed open ("14:32 · 4 min"). **Show details**
opens each row a little further: how many times the door opened today and when it last opened (or since when it is
open), grouped under *Open now*, *Last hour* and *Earlier*. **Show less** folds it back. The doors come from your door sensors and from gates with an open / closed sensor.

<img src="../screenshots/doors-animation.webp" alt="Show details opens each door's row: a second line, the row cards and the group titles appear" width="380">

The times come from Home Assistant's history (read every 5 minutes); a door that opens or closes shows at once. Choose
what it shows with `doors_view` (card editor: Tabs & panels → Security → *Doors view*): `both` (default: the timeline, with
Show details), `timeline` or `list`; the bars with `doors_timeline` (*Timeline bars*): `fill` (default) or
`aligned`; and how far back the timeline goes with `doors_hours` (*Timeline span*): `6`, `12`, `18` or `24` (default)
hours. The counts and the list of openings follow the same span.

### Camera recordings (Frigate)

With [Frigate](https://docs.frigate.video/integrations/home-assistant/) and its Home Assistant integration, the cameras'
recordings play inside the card. Nothing to set up: it shows once one of your cameras is Frigate's (or another
integration's picture of a camera with the same name in Frigate) and records.

- **Live / Playback** on the Cameras card (icons only on a phone, beside the last recognised face). In Playback every
  camera shows the same moment, and one bar under them moves them all: play and pause, the event before or after, the day
  and time to jump to, and the last 24 hours with marks for people (amber), vehicles (blue) and animals (green). A tap near
  a mark starts 3 seconds before it. Time that no camera recorded is skipped. Tap a camera to open it in the player. Left paused
  for 3 minutes, or when you leave the tab, the card goes back to Live.
- **Door clips**: each row in the list of openings (tap the openings in the Doors block) has the clip of that opening,
  from 8 seconds before it until the door closed (2 minutes at most). *All cameras at this time* shows the same moment on
  every camera.
- **The player** opens for both. Under the picture: speed (1×, 2×, 4×, 8×), the event before or after, 10 seconds back or
  forward, play, and full screen (on a phone held upright the picture lies on its side to fill the screen; a button turns it back); the sound is off until you turn it on. Its timeline has a line each for people, cars and
  animals: drag over it, or show 1, 6 or 24 hours at a time; the bar below is the whole day. The arrows and the date go to
  another day (at midnight it plays on into the next one by itself), and the camera's name (buttons on a wide screen) to another camera at the same moment.
  - **Dragging a time bar** (this one, the whole day's, or the one under all the cameras) moves the picture with your finger,
    as in Frigate: its small previews show until you let go, then the full recording plays. Frigate makes a preview when an
    hour is over, so in the current hour the recording itself follows, a little slower. It needs Frigate's Home Assistant
    integration 5.14 or newer; with an older one, every hour works like the current one.
  - *Keep* asks Frigate never to delete the event shown, *Save clip* downloads it as a video (with no event there: 30
    seconds around that moment), and *Photo* saves the picture shown.
  - **Events** (beside the picture on a wide screen, in a tab on a phone): what the camera saw that day, with its picture,
    zone and score. Filter by people, cars, animals, zone or *Kept* (the number beside Events follows); the star keeps one; a dot is one nobody has looked at
    in Frigate yet (it goes once the event has played, here and in Frigate), and *Mark seen* marks the day's as reviewed there. The dots need a Frigate and integration with review
    items (Frigate 0.14 or newer).

```yaml
panels:
  security:
    playback: both                       # both (default), switch (only Live / Playback), doors (only the door clips) or false
    door_cameras:                        # only for a door whose camera isn't found by itself
      binary_sensor.terrace_door: camera.garden
      binary_sensor.shed_door: false     # no clip for this one
```

A door's camera is the one that names it as its `door`, else the one whose name shares a word with the door's, else the only
camera in its area. In the card editor: Tabs & panels → Security → *Camera recordings* and *Door cameras*. Who may
watch them: [View only](access.md#view-only) can lock the recordings with `view_lock_cards: [playback]`.

## Climate

`panels.climate`

`entities`

## Energy

`panels.energy`

One switch decides where the data comes from (card editor: Tabs & panels → Energy → *Use Home Assistant's Energy settings*, `energy_settings`):
- **On** (new dashboards): everything comes from **Settings → Dashboards → Energy**: grid (every tariff), solar (every source, added up), home batteries, prices, devices (with *included in* another device), gas, water and the solar forecasts linked to the solar sources. The editor lists what it found there; to change sources, prices or devices, go to Home Assistant's Energy settings.
- **Off**: the card uses **only** the sensors picked in the card, nothing from Home Assistant's Energy settings: `grid_power`, `grid_import`, `grid_export` (energy meters, kWh), `price` (a sensor or a number, per kWh), `solar_power`, `solar_energy` (one or a list, added up), `battery_power` (+ discharging, − charging), `battery_energy_in`, `battery_energy_out`, `devices` (energy meters: `entity_id` or `{entity, name, icon, color, included_in}`), `consumers` (power sensors), `gas_meter`, `water_meter`. In the editor they are grouped by Grid, Solar, Battery, Devices and Gas & water.
- Not set: **on**. A card that names its own sensors (any of the keys above) without setting the switch takes everything from Home Assistant's Energy settings except those sensors, which are used in their place (the editor lists them under the switch). Switched off with no sensor picked, it reads Home Assistant's Energy settings, and the editor shows it on again (hiding the Energy tab is its own switch).
- In both modes (Home Assistant's Energy settings can't hold them): `current` (a current sensor, A, shown next to Home: *Home · 2.2 A*; tapping Home opens it), `exclude` (meters to leave out, e.g. a charger that is not behind the house meter), `battery_level` (the battery's charge, %; empty: a battery sensor on the battery's device is found), `stored_sensor` (shown as **Stored** next to Today / Month / Year), `extra` (more rows for the energy card, `entity_id` or `{entity, name, icon}`), `devices` (names and colors for the history chart)
- **Today's power chart** (and its *Peak*) is drawn from the power sensors (W or kW) in Home Assistant's Energy settings, or the ones picked in the card: their 5-minute averages. The grid sensor counts + for import and − for export, a battery's + for discharging and − for charging. Grid, solar and battery each need a power sensor on every one of their sources; otherwise that part is drawn from its energy meters (kWh). When Home Assistant was off, what the energy meters counted meanwhile is spread evenly over that time, so it does not show as a peak. The totals and costs always come from the energy meters
- `energy_dashboard_totals` (on by default): Today, Month and Year come from the statistics of the energy meters in Home Assistant's Energy settings (the same as Energy History), so nothing is missed when Home Assistant restarts. `false`: your own `month_sensor` and `year_sensor` (e.g. utility meter helpers) instead of Month and Year; Today always comes from the statistics
- `month_start_day` (1–31, default 1): the day Month counts from, e.g. `15` for a bill that runs from the 15th to the 15th of the next month (the card shows *from 15 Dec* under it); a shorter month starts on its last day. Its cost follows the same days. With your own `month_sensor`, the sensor's own value shows and only the cost follows this day
- `show`: what the Energy tab shows, one switch each (all on; stored only when off, e.g. `show: {cost: false}`): `flow` (the energy flow), `chart` (today's power), `battery`, `cost`, `gauges` (self-sufficiency), `compare` (Energy History's Compare button), `gas_water`, `low_carbon`, `forecast`, `devices`, `device_cost` (the cost under each device in the devices list; needs `cost` and `devices`). A part with no data does not show (the editor greys its switch, with the reason). `solar_forecast: false` (older) is the same as `show: {forecast: false}`
- **Battery**: a Battery bubble under the flow (power, charging or discharging, charge level with a bar), Solar → Battery, Grid → Battery and Battery → Home lines, and the battery in today's power chart (above zero: what the home used; below zero: into the battery, then exported). Home = grid + solar + battery out − battery in. Several batteries are added up
- **Costs** (with prices set): the cost under Today / Month / Year, and in Energy History the grid cost, export income, net cost and what solar saved (solar used at home × the import price), in Home Assistant's currency
- **Gauges** in Energy History (with solar or a battery): self-sufficiency (the share of use not from the grid) and solar used at home (the share not exported); **Low-carbon** with the Electricity Maps (CO2 Signal) integration
- Energy History shows a tab row under the date (on every screen size), *Summary* (the totals and Net Imported) · *Cost* · *Solar* (the gauges), one panel at a time; the chart and devices stay below. A tab shows only when its part has data
- **Compare** (Energy History): the period before drawn as faded bars behind, and the change in use over the same days (hours) as the period so far
- **Gas & water**: tiles in Energy History with the period's total, cost, change vs the period before, litres a day (water) and small bars
- With a cost, each device shows what it cost in the period: its share of the grid cost, by its use (solar used at home cost nothing). They add
  up to the bill
- A home with no solar shows the Energy card as Grid → Home only: no Solar bubble, legend item or history box
- **Solar Forecast** box: the forecasts linked to the solar sources in Home Assistant's Energy settings (several added up), else the Forecast.Solar sensors found on their own

## Car

`panels.car`

The **Car** tab; card editor → Tabs & panels → Car.

Pick the car's `device` (or just its battery sensor) and the
rest is found on that device: lock, location, odometer, range, inside and outside temperature, PM2.5, tyre pressures,
doors, boot, frunk, windows, sunroof, charge port and cable, Sentry, flash / horn buttons, climate, seat heating and
cooling, steering wheel and battery heating, defrost. Any of them can be set by hand (same names as in the card
editor). With no `device`, a car is found on its own (a device with an odometer or range, and a lock or a location;
`auto: false` turns that off). The tab shows three cards and a popup. Each card has its own switch in the card editor
(Tabs & panels → Car: a box per card with the fields only it uses), stored only when off: `vehicle_card: false`,
`charging_card: false`, `trip_card: false`; with all three off the Car tab goes:
- **Car**: brand and body type, location and last update, chips (outside temperature, PM2.5, sunroof, car on / off,
  Sentry), a top-down picture of your car with the tyre pressures at its corners (amber when one is low) and a lock in
  the middle, open doors / boot / windows drawn on it, a segmented battery bar with the range, and buttons for Unlock,
  A/C, Flash, Find car, windows, boot, frunk, charge port and horn (the ones the car has; opening and unlocking ask for
  a second tap). Under the battery: a **fuel** bar for a plug-in hybrid (`fuel`, `fuel_range`; a petrol or diesel car
  shows the fuel bar alone), and health chips: the **12V battery** (`battery_12v`), the next **service** (`service`: a
  date, a distance or days; amber when it is close) and the **software** (`software`, an `update` entity: tap it to
  see the release notes and install).
- **Climate & comfort** (a popup: tap the car's **A/C** button or its cabin temperature): the cabin seen from above with the seats glowing as they heat or cool, the climate target
  (− / +), A/C, fresh air, steering wheel and battery heating, defrost, and each seat (tap to step off → low → high).
- **Charging**: your car from the side (the same model, body style and color as the Car card), charging power, time left, battery and range, **Start / Stop charging** (`charge_switch`, or
  `charge_start` / `charge_stop` buttons), sliders for the **charge limit** (`charge_limit`) and the **charging current**
  (`charge_current`), and this charge / month / year with their cost
  (`charging`, `power`, `battery`, `range`, `status`, `time`, `energy_per_charge`, `cost_per_charge`, `energy_month`,
  `cost_month`, `energy_year`, `cost_year`).
  The energy and cost are **worked out by the card**, with no template or utility meter sensors:
  - `energy_meter`: the charger's energy meter (kWh, one that only counts up). Not set: found on the device of the charger's switch
    or power sensor, else the one Home Assistant's Energy settings link to that power sensor; with none, the charging power's
    average is used.
  - `price`: a price sensor or a number, per kWh. Not set: the price picked for the Energy card, else the one in Home Assistant's
    Energy settings. Each hour's energy is counted at that hour's price (a price sensor without statistics: at its price now),
    also when solar covered it.
  - `month_start_day` (1–31): the day the car's month starts. Not set: the Energy card's.
  - **Tap one of the three numbers** for the charging history: the last 60 charges (10 at a time), the last 12 months and the years since the meter was
    added, with energy, cost and price per kWh, a chart, and the meter they are read from. Charges of about the last 9 days are timed to 5 minutes, older ones to the hour.
  - A sensor of your own (`energy_per_charge`, `cost_per_charge`, `energy_month`…) shows its own number on the card in place of the
    worked-out one; it is listed in the history too.
- **Since last charge**: from the last 30 days of history: the level it was charged to, the battery used, the distance
  driven, kWh per 100 km and the range a full battery gives at that rate (`capacity`: the battery's usable kWh).
- `model`: the car drawn (about 75 models: BYD, Tesla, Hyundai, Kia, Toyota, Nissan, Volkswagen, Geely, Zeekr, Deepal,
  MG, XPeng, NIO, Polestar, BMW, Mercedes-Benz, Audi, Porsche, Lucid, Rivian, Ford, Chevrolet, Renault, Škoda, Volvo,
  Lexus, plus a generic SUV, crossover, hatchback, sedan, estate, coupé, van and pickup), e.g. `model: byd_atto_3`.
  Not set: guessed from the car's device (its make and model). Pick it from the list in the card editor.
- `color` (`#hex`; not set: the model's usual color), `name`, `image` / `cabin_image` (your own picture instead of the
  drawing, seen from above with the front at the top), `drive` (`left` / `right`; not set: from your country),
  `charge_port_side` (`left` / `right`).

## Water

`panels.water`

`tank`, `quality`, `temperature`, `pumps` (entity IDs, or `entity`, `name`, `power`, `timer`, `show`,
`presses`; the power sensor is found on the pump's device when not given), `entities` (anything else on the Water
card: valves, flow, pressure…). While a pump runs its tile shows `show: power` (default), `time` (a live timer of how
long it has been on) or `both`. `presses: 1` turns it on with one tap; the default is two (tap again to confirm).
Turning it off is always one tap. Both are set per pump in the card editor under Tabs & panels → Water.
`trend_hours`: how much tank history the trend pill (rate and “empty in / full in”) uses: 2, 6 (default), 12 or 24.

## Irrigation

`panels.irrigation`

`zones` (the valves: `valve`, `switch` or `input_boolean` entities, or `{entity, name, duration}`, where `duration` is a number entity in seconds shown in minutes; pick them, and each zone's name and watering time, in the card editor under Tabs & panels → Irrigation; not given: every `valve` entity), `interval`, `weekday`, `tomorrow`, `next`, `notification`, `time`. A zone starts and stops with a second tap (a valve opens / closes, a switch turns on / off).

## Media

`panels.media`

- `player`: the TV, or several TVs (a list of `media_player` entities, or `{entity, name}` items). With more than one,
  the Media card gets a tab per TV, named after the room its TV piece stands in (else its area; `name` sets your own).
  It opens on the TV that's playing, otherwise the one last picked on this device; tapping a TV in the 3D house that's
  linked to one of them opens the Media tab on it. The Media tab glows while any TV plays and shows how many when it's more than one. Not set: every
  `media_player` Home Assistant calls a TV, plus the players linked to the TV pieces you placed. Card editor: Tabs &
  panels → Media → TVs.
- With several TVs, a screen time (`tv`, or `watch_tv` for the first one) and a button (`tv`) can belong to one TV: they
  show on its tab only (none set: on every tab), and the tab gets an orange dot when its screen time is almost out (red:
  time is up or blocked). Card editor: the TV field on each screen time and each button (it lists
  only the card's own TVs).
- `buttons` (optional): your own buttons on the Media card, `entity_id` or `{entity, name, icon}`. A switch, input_boolean, light or fan turns on / off and lights up while on; a button or input_button is pressed; a script or scene runs. Pick them in the card editor under Tabs & panels → Media, then give each one its name and icon there.

### Screen time

How long a TV, an app or a child has watched today, against a daily limit you pick.

- `watch_timer` (watched today), `limit_select` (the daily limit picker), `block_switch`, `unblock_switch` (Force Unblock). Pick them in the card editor under Tabs & panels → Media. `app` is for a limit of one app (see Apps used today). `watch_timer` can be H:MM:SS, a duration sensor (hours, minutes) or a number helper in minutes. Several (a child, an app or a TV each): `screen_time`, a list of `{name, icon, app, tv, watch_timer, limit_select, limit_selects, block_switch, unblock_switch, count, count_apps, tracker}` (`tv`: one TV or a list); `limit_selects` adds more pickers to the same box, such as a weekend limit or a bedtime. The single one above takes `watch_name`, `watch_icon`, `watch_app`, `watch_tv`, `watch_count`, `watch_count_apps` and `watch_tracker`
- No helpers yet? In the card editor (Tabs & panels → Media → Screen time, admins only), **Create for this TV** makes a
  tracker (below) and a daily limit picker for that TV and fills them in, and **Add Block and Force Unblock** makes
  those two on / off helpers. **When the time is up** then creates a Home Assistant automation for that screen time: go to
  the home screen (Android TV, Fire TV, Apple TV and Roku), pause or turn off, a warning some minutes before, and a
  notification to the phones you pick. It acts again if the TV is used after the time is up; Block acts at once, and Force
  Unblock lasts until midnight. Edit or delete it under Settings → Automations.
- **What counts as watched**: every app, every app except some (`count: except`), or only some (`count: only`), with the apps in
  `count_apps`. Paused time, the home screen and the screensaver never count.
- **The tracker** counts by that choice, so *Watched today*, *Apps used today*, the limit and the automation all go by one number.
  It is two helpers in Home Assistant (Settings → Devices & services → Helpers): an on / off helper that is on while an app that
  counts is on screen (`tracker`), and a History stats sensor of its time today (`watch_timer`).
  - For one app (`app`, e.g. a YouTube limit), the tracker counts that app alone: it gets its own row, and when its time is up
    only that app is acted on, not the others.
  - Changed the TVs or the apps? Press **Update the tracker**: the new choice counts from then on, not for the hours before.
  - A sensor of your own (Node-RED, an automation…) goes on working as *Watched today*. **Use a tracker instead** replaces it on the
    card only: the sensor stays in Home Assistant, and picking it again goes back to it. To compare the two for a day, add a second
    screen time for the same TV.
  - It counts from the moment it is made, so its first day is not complete.
  - An automation or a Node-RED flow made for the old sensor keeps following that sensor: create or copy it again.
- **Its entities in Home Assistant** lists what a screen time uses (the tracker, its sensor, the limit picker, the switches, the
  automation), by name and entity id: tap one to open it, then its gear to rename, change or delete it. What was just made is also
  named under its button. Removing a screen time does not delete them: the editor then says which are still there.
- **Also block on the network** (same place): while the time is up or Block is on, that TV alone loses the whole internet, or
  only the services you pick (YouTube, Netflix…) and the sites you type. The block is lifted when time is available again.
  - With **AdGuard Home** (as a Home Assistant app or on another device), **Pi-hole 6**, or **a switch** already in Home
    Assistant that blocks the TV (a router's, UniFi's…). Type the server's address and the TV's IP address; both are filled
    in when Home Assistant knows them. AdGuard Home as an app needs no address and no password.
  - For the Home Assistant automation, AdGuard Home and Pi-hole need one step, once: the editor copies a `rest_command:`
    block for `configuration.yaml` and the login lines for `secrets.yaml`; restart, then **Test the connection**. The
    password is never typed in the card.
  - The TV must use AdGuard Home / Pi-hole as its DNS server and keep its IP address. A TV or app with its own DNS (or a VPN)
    gets around it, and a video already playing can go on for a few minutes: keep Pause or the home screen on as well.
  - Only what the card added is ever removed: rules under a `! Sweet Home:` line in AdGuard Home's custom filtering rules; in
    Pi-hole, one deny regex and a group, both named `sweet_home_screen_time_…`.
- **Copy for Node-RED** copies the same thing as a flow (Node-RED: Menu → Import). It needs the Home Assistant nodes
  (`node-red-contrib-home-assistant-websocket`): choose your server in the three Home Assistant nodes, type the AdGuard Home /
  Pi-hole login in the flow's own Environment variables, and deploy. Nothing goes into `configuration.yaml`. Use the flow or
  the automation, not both.

```yaml
panels:
  media:
    player: [media_player.living_room_tv, media_player.bedroom_tv]
    screen_time:
      - name: Kids
        tv: media_player.bedroom_tv
        watch_timer: sensor.kids_tv_today
        limit_select: input_select.kids_daily_limit
        block_switch: input_boolean.kids_block
        unblock_switch: input_boolean.kids_force_unblock
        count: except                      # optional: every app counts, except these
        count_apps: [Spotify]
      - app: YouTube                       # a limit of its own for one app
        limit_select: input_select.youtube_daily_limit
```

### Apps used today

A button on the Media card. It opens the apps used today on the TV shown, how long each was on screen, and a percentage:

- of the app's **own limit**, when a screen time has that app (`app`, or the same name): the time counts on every TV that
  screen time covers;
- else of the TV's **daily limit** (its screen time's picker);
- else, with no limit picked, of today's time on the TV.

The times come from the TV's history in Home Assistant, since midnight: no sensor or template is needed, but the TV must be
recorded, and its integration must say which app is open (Android TV, Google TV, Fire TV, Apple TV, Roku, webOS…). The home screen,
screensavers and paused time are left out. With a tracker (see Screen time), the total is the tracker's own number. The apps that
don't count are folded under **Not counted**: tap it to see them. System screens (settings, voice search, notification overlays) and
names the TV reports broken are left out, unless they count toward the limit; a "watched today" sensor of your own counts by its own rules, so it can differ. A TV that names no app shows its time as
"Other".

- `apps`: `false` hides the button. Card editor: Tabs & panels → Media → Apps used today.
- `app_names`: names of your own for apps. Some TVs give only an app's package name, so *FX File Explorer* (`nextapp.fx`) shows as
  "Nextapp". In the card editor, **App names** (same place) lists the apps seen on your TVs in the last 3 days with their package
  names: type a name, and it shows in the popup, in a screen time's **Which apps** and in **Limit for one app only**. Limits and the
  tracker are not touched by a new name: in YAML, `app` and `count_apps` go on using the name the TV gives.

  ```yaml
  panels:
    media:
      app_names:
        Nextapp: FX File Explorer
  ```
- A limit for one app: add a screen time, choose the app in "Limit for one app only" and its daily limit picker. It needs no
  `watch_timer`; with one, it also gets its own row on the card, and its own sensor is what counts. A limit without a
  `watch_timer` is shown, not enforced: nothing is blocked when it is reached.

## Music

`panels.music`

The **Music** card on the Media tab; card editor → Tabs & panels → Music.

`players`, the `media_player` entities to
show. Not set: your Music Assistant players (and Spotify), else the speakers found from Sonos, Cast, HomePod, Squeezebox,
Bluesound, Linkplay, Yamaha, Denon / HEOS and similar integrations (not TVs). One chip per player, then the cover art,
title, artist and album, a progress bar to seek, previous / play / next, shuffle, repeat, volume and mute, source and
sound mode, power, and **Browse library** to pick something to play from the player's own media library.

## Media server

`panels.media_server`

Found from the Jellyfin, Plex, Sonarr, Radarr and qBittorrent integrations. Tap a movie or an episode
in the Shows / Movies browser and it plays on your TV, with no setup: the card finds a TV whose source list has
Jellyfin (Android TV, Google TV and Fire TV over the Android TV integration first, then Android TV Remote, webOS,
Tizen, Roku …), opens the Jellyfin app there (over ADB it restarts the app, which avoids a crash of the Jellyfin
Android TV app), waits for the app's session and sends it the video. If the TV asks who's watching, pick a user
there and it starts. If Home Assistant doesn't see the app after 15 s, the sheet says so and offers **Reconnect**
(reloads the Jellyfin integration; admins only).
Optional, in the card editor under Tabs & panels → Media Server, stored as `jellyfin_tv`: `app_player` (the TV to open
Jellyfin on), `session` (the name of the TV's Jellyfin app, when several TVs run Jellyfin), `name` (shown as
"play on …"), `source` / `package` (when the app has another name or package), `quick_connect` (the TV's Jellyfin
signs in with Quick Connect: after opening Jellyfin on the TV, the sheet asks you to sign in there and sends the video
when you tap **I've signed in · Play**).
`app` (in `jellyfin_tv`): the app the videos open in on the TV: `jellyfin` (default), `moonfin`, or `ask` (a Jellyfin /
Moonfin switch at the top of the Shows / Movies browser, remembered on each device). Card editor: *Open videos on the TV with*.
With [Moonfin](https://github.com/Moonfin-Client/Moonfin-Core) 2.5 or newer on Android TV, Google TV or Fire TV, the card
sends the video to the app as a `moonfin://play` link, over the Android TV integration (ADB, recommended) or Android TV Remote:
- Moonfin is not restarted, so when it is already open and signed in the video starts with no PIN.
- If it shows its PIN, "who's watching" or sign-in screen, answer on the TV: it keeps the video for 5 minutes and starts it
  once you are in. The sheet says so meanwhile, with **Send again** if the time ran out. The card never asks for or stores the PIN.
- `app_player` is optional with one Android TV. `package` is only for Moonfin Beta next to Moonfin (`org.moonfin.androidtv.beta`).

On other TVs (webOS, Tizen …) Moonfin is opened as a source and the video goes to its session, as with Jellyfin.

```yaml
panels:
  media_server:
    jellyfin_tv:
      app: moonfin
      app_player: media_player.shield
```

`integration`: `jellyfin` (the official Jellyfin integration for everything) or `hybrid` (**Jellyfin + JellyHA**:
Now Watching, the client count and the Shows / Movies library come from
[JellyHA](https://github.com/zupancicmarko/JellyHA), and a tapped movie or episode is played on the TV through the
official Jellyfin integration, so both have to be installed). Not set: `jellyfin` when the official integration is
installed, else `hybrid`. Pick it in the card editor under Tabs & panels → Media Server.
Several Sonarr, Radarr or qBittorrent servers (one Home Assistant integration entry each) are all used: their counts and speeds add up, their queues and calendars are combined.
`jellyfin: false`, `sonarr: false`, `radarr: false`, `qbittorrent: false` (the **Found from** switches): leave that
integration out. Jellyfin off hides Now Watching (Shows and Movies then show only their counts); Sonarr off hides
Shows, Wanted and its Coming Up items; Radarr off hides Movies and its Coming Up items; qBittorrent off hides Downloads.
A section also hides by itself when its integration isn't installed.
**Plex** (the official Plex integration) is found by itself too: what's playing on your Plex apps shows under Now
Watching (next to Jellyfin's, each row tagged with its server when you have both), and with no Sonarr / Radarr the
Shows and Movies counts come from Plex's library sensors in a home without Jellyfin (turn those sensors on in Home
Assistant; they are off by default). With both servers, Shows / Movies open Jellyfin's library and the client count
reads "N Jellyfin clients". Playing from the Shows / Movies browser stays Jellyfin-only. `plex: false` leaves Plex out.
`library_count`: what the Shows and Movies tiles count: `total` (default: everything in Sonarr / Radarr), `library` (only what is in
  Jellyfin, JellyHA or Plex) or `both` ("in library / total"). Card editor: *Shows and Movies count*.
`clients_sensor`: the sensor for the "N clients" count next to Now Watching. Not set: `sensor.jellyfin_active_clients`
with Jellyfin, `sensor.jellyha_active_sessions` with Jellyfin + JellyHA. Pick it in the card editor under Tabs & panels → Media Server.

## TV light and speakers

`panels.tv_light`

The **TV Light & Speakers** card on the Media tab.

`light` (the TV backlight), `selects` (its mode / effect selectors: `select` or `input_select`, as IDs or `{entity, name, icon}`) and `speakers` (`media_player` entities, each with its state and volume; `speakers` under `media`, where they were before, still works). Pick them in the card editor under Tabs & panels → TV light & speakers; switching the panel off hides its card

## Needs Attention

`panels.attention`

- `battery_threshold`, `wifi_threshold`, `tunnels`
- `unavailable_domains` (default: `light`, `switch`, `lock`, `climate`, `cover`, `fan`), `unavailable_integrations`: which unavailable entities are listed (card editor: Tabs & panels → Needs Attention)
- `exclude_devices` (device IDs or names), `exclude_entities`, `battery_exclude_devices` (only left out of low
  batteries), `battery_exclude` (battery sensors left out of low batteries)
- While the dashboard is edited, admins can hide a device straight from its row (the eye button, tap twice). It is added to these
  lists; the card editor (Tabs & panels → Needs Attention) shows them and puts a device back.
- An update being installed shows its progress ("Updating to 2026.12.0", a bar and its percentage, or a moving bar
  when Home Assistant reports no percentage).

## Online / Offline timeline

`panels.timeline`

System tab → Online / Offline; card editor: Tabs & panels → Online / offline timeline.

When each device
dropped off the network and when it came back, from Home Assistant's history. Tap an event to follow that device.
- `hours`: `6`, `12`, `24` (default), `48`, `72` or `168`. `layout`: `split` (default: offline on one side of the
  line, back online on the other, on every screen), `auto` (two sides, one column on a phone-sized card) or `list`. `show`: `both` (default), `offline`
  or `online`. `max_events` (default 40). `fold_events`: show only this many, then a *Show N more* button for
  the rest (default `0`: all of them).
- `min_offline` (seconds, default 30): shorter drops are left out. `ignore_windows`: e.g. `03:00-03:30` (nightly
  reboots; a drop that is over by the end of the window is left out).
- Which devices: the ones Needs Attention watches, or `devices` (only these); `exclude_devices`; `integrations`
  (every device of these, `integrations_only: true` for only them); `zigbee` and `tunnels` (Cloudflare) are in unless
  set to `false`.
- `device_pulse` (on unless `false`): with the [Device Pulse](https://github.com/studiobts/home-assistant-device-pulse)
  integration installed, each device it pings is watched through its ping sensor, which alone decides: offline while
  its pings fail, even before the device's other entities turn unavailable.
- `ranking`: the stability ranking (drops, time offline, % up and a strip of the window with each outage in red where
  it happened): `collapsed` (default, under the timeline, the top `ranking_rows`), `below`, `above`, `tabs`, `only`
  or `off`; `ranking_sort`: `drops` (default) or `downtime`; `ranking_rows`: devices shown before *Show all* (default 3
  when folded, `collapsed` / `above`; `0`: every one), in every layout. Following a device shows its own strip.

## Zigbee

`panels.zigbee`

System tab.

Your Zigbee network from **Zigbee2MQTT** or **ZHA**, found on its own from Home Assistant's
devices. A **Summary** (online devices, routers, healthy devices, the coordinator, the weakest link, the quietest device
and the lowest battery), a **Device list** with problems first, and a sheet with every device (filters: problems,
routers, battery; by area; sorted by problems, silence, signal or name; each device's kind, power, link quality, last
seen, model and IEEE address). Needs Attention gets **Zigbee Offline** and **Weak Zigbee** sections; offline Zigbee
devices are then no longer listed again under Unavailable. Options (card editor: Tabs & panels → Zigbee):
- `source`: `z2m` or `zha` (not set: whichever Home Assistant has); `base_topic` (Zigbee2MQTT, default `zigbee2mqtt`)
- `views`: what shows on the System tab, any of `summary`, `list`, `map` (default: all)
- **Network map** (`map`, also a tab in the Zigbee sheet): the coordinator in the middle, routers around it, end
  devices outside, each link colored by its link quality (offline links dashed). Tap a device for its way to the
  coordinator with the link quality of each hop, and what is wrong with it. **By area** puts the devices in one box
  per Home Assistant area; **All links** off shows only each device's link to its parent. **Scan network** asks
  Zigbee2MQTT for a new map (it takes a minute or two and keeps the mesh busy, so it only runs when you tap it; the
  last one is kept in the browser). ZHA's map comes from its own neighbour tables. Devices whose router is offline
  show under Zigbee Offline as *Router offline*. The map needs an admin account (it comes from Zigbee2MQTT over MQTT
  or from ZHA).
- `alerts`: any of `offline`, `weak` (default: both); `lqi_min`: weak below this link quality (default 60)
- `auto_scan` (on by default): opening the map scans the network when the last map is 10 minutes old or more, at most every 10 minutes (admins). The map's *Names* button shows every device's name, spread so none sits on another.
- **Zigbee mode on the 3D view** (a button next to Lights, Climate and Presence): each Zigbee device is a dot in the
  room of its Home Assistant area (routers bigger, the coordinator in the room most of its direct devices are in),
  each device's link to its router an arc over the walls colored by its link quality, and rooms with an offline
  device turn red (amber: a weak one). Offline and weak devices are named; tap a dot for the device. Devices with no
  area are left out (the legend counts them).
- Offline is what Zigbee2MQTT or ZHA says (their own availability), so the card matches Home Assistant. With
  Zigbee2MQTT's availability switched off, a device is offline after 25 h without a word.
- For admins, the card also listens to Zigbee2MQTT over MQTT (router or end device, coordinator and channel, link
  quality as devices report it, bridge online / offline) or reads ZHA's own device list. Everyone else sees what the
  entities show: turn on Zigbee2MQTT's *Last seen* setting and the devices' link quality entities to get those.

## Home Lab

`panels.homelab`

Found from the Proxmox VE custom integration. With several Proxmox nodes, the card shows one chip per node to switch its gauges; `node` sets the one shown first (default: the first; card editor: Tabs & panels → Home Lab). Options (all in the card editor under Tabs & panels → Home Lab):
- `cpu`, `memory`, `disk`, `swap`, `temperature`, `containers`, `vms`, `updates`: your own sensors in place of the
  node's (empty: found from the Proxmox node). With no Proxmox node, picking them still gives a Home Lab card
- `auto_guests` (on by default): every container and VM is listed (the `pinned` ones first, the rest behind
  **Show more**). Off: only the `pinned` servers are listed
- `pinned`: servers (Proxmox guest keys, e.g. `lxc_jellyfin_102`, or `{key, name, icon}`), `order`
To arrange the servers, edit the dashboard and drag a server by its grip (it replaces the icon while editing); the
order is saved as `order` (Proxmox ids). **Reset the order** under the list goes back to the automatic order.

## Devices

`panels.devices`

System tab.

`entities`: battery level sensors to show, as `entity_id` or `{battery, name, icon, charging, charging_state, tracker}`. Pick them in the card editor: Tabs & panels → Devices, where each one also takes its own name, icon, charging sensor and tracker. For each one the device's name, a matching icon (phone, tablet, watch, laptop, lock…), its charging sensor and where it is (Home / Away / zone) are found on the same device. Not set: every phone, tablet and watch with the Home Assistant Companion app.

## Home Assistant Repairs

Always on, nothing to set.

The entities the card's config names (rooms, doors, panels…) that
are broken show in **Settings → System → Repairs**, like Spook's own dashboard check: one issue per dashboard and kind
("Unknown entities used in: Home", "Disabled entities used in: Home"), listing each
entity with the room or tab that uses it ("did you mean …?" for an unknown one), with links to the dashboard and to edit it.
Unknown (removed or renamed) and disabled entities are listed at once. Unavailable entities are not raised as repairs:
Needs Attention lists them. An issue clears by itself once its entities are back or no longer in the card, and an entity
Spook's own check already lists is not listed again. Needs [Spook](https://github.com/frenck/spook) (HACS): a dashboard
card cannot raise a repair itself, so the card calls Spook's `repairs.create` / `repairs.remove`. It runs while a
dashboard with the card is open by an admin; the issues are not kept across a Home Assistant restart (they come back once
the card runs again). Each dashboard keeps its own issues. The card editor (Look & access → Advanced → Home Assistant Repairs) lists what is
reported now.
