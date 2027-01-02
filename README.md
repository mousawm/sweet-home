<div align="center">

<img src="docs/brand/icon.png" alt="Sweet Home icon" width="104">

# Sweet Home

**Your whole home on one Home Assistant dashboard, built around an interactive 3D model of it.**

[![Latest release](https://img.shields.io/github/v/release/mousawm/sweet-home?label=release&color=2dd4bf)](https://github.com/mousawm/sweet-home/releases)
[![Home Assistant 2024.8 or newer](https://img.shields.io/badge/Home%20Assistant-2024.8%2B-41bdf5)](https://www.home-assistant.io/)
[![Listed in the Marketplace (HACS)](https://img.shields.io/badge/Marketplace-HACS%20default-8b5cf6)](https://hacs.xyz/)
[![License: MIT](https://img.shields.io/badge/license-MIT-64748b)](LICENSE)

**[▶ Try the live demo](https://mousawm.github.io/sweet-home/)** in your browser: a made-up home, nothing to install.

[What you get](#what-you-get) · [Devices and brands](#devices-and-brands) · [Install](#install) · [Gallery of themes](#themes-and-looks) · [Card editor](docs/editor.md) · [YAML configuration](docs/configuration/README.md) · [Changelog](CHANGELOG.md)

[![Open your Home Assistant instance and open Sweet Home in the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=mousawm&repository=sweet-home&category=plugin)

</div>

<p align="center">
<img src="docs/screenshots/home.webp" alt="The Home tab: the 3D house on the left, At a glance and Today and tomorrow on the right" width="100%">
<br><b>The Home tab</b>
<br><sub>Your house in 3D, with everything that matters right now beside it.</sub>
</p>

- **It builds itself.** Your Home Assistant areas become rooms, and each tab fills with the devices it finds.
- **No YAML needed.** Draw your floor plan and choose what shows in a visual editor.
- **It only shows what you have.** No car, no solar, no pool pump? Those tabs stay out of the way.
- **It fits every screen.** Phone, tablet or wall panel, dark or light, in nine languages.

---

## What you get

| Section | What it does for you |
|---|---|
| [**3D house**](#3d-house) | See lights, temperatures, motion, doors and Zigbee on a live model. Tap a room to control it. |
| [**Home**](#home) | The state of the house at a glance, today's events and one-tap modes. |
| [**Devices and brands**](#devices-and-brands) | The appliances, heating, air and other devices it shows, and the brands each one works with. |
| [**Calendar & To-do**](#calendar-and-to-do) | Family calendars, bin days and shopping lists in one place. |
| [**Security**](#security) | Alarm, locks, gates, live cameras, their Frigate recordings, and who opened each door. |
| [**Climate**](#climate) | Every room's temperature and every AC on one page. |
| [**Energy**](#energy) | Live power flow, history, costs, solar, battery, gas and water. |
| [**Car**](#car) | Your own car model with its battery, tyres, doors, charging and comfort. |
| [**Water & Garden**](#water-and-garden) | Tank level, pumps, watering zones and their schedule. |
| [**Media**](#media) | TVs, screen time, music and your media server. |
| [**System**](#system) | What needs attention, what went offline, your Zigbee network and home lab. |
| [**Themes and looks**](#themes-and-looks) | Six styles, each dark or light, plus Christmas decorations. |
| [**Family, guests and wall tablets**](#family-guests-and-wall-tablets) | View only, PIN, hidden tabs and cards, and kiosk mode. |
| [**Phones and languages**](#phones-and-languages) | A layout made for phones, and full right-to-left Arabic. |
| [**Sweet Home 3D card**](#sweet-home-3d-card) | Only the 3D house, for a dashboard you already have. |
| [**Card editor**](#card-editor) | Draw the house, place furniture and set up every tab. |

---

## 3D house

A model of your home that shows what is happening in it. Doors swing open with their sensors, lights glow in their own color and
brightness, ACs blow air, the robot vacuum drives around, and the car leaves its bay when it leaves home.

**Four ways to look at it**

<table>
<tr>
<td width="50%" align="center"><img src="docs/screenshots/view-lights.webp" alt="The 3D house in the Lights view"><br><b>Lights</b><br><sub>Which lights are on, in their real color and brightness.</sub></td>
<td width="50%" align="center"><img src="docs/screenshots/view-climate.webp" alt="The 3D house in the Climate view, each floor colored by its temperature"><br><b>Climate</b><br><sub>Each floor colored by its temperature, cool to warm.</sub></td>
</tr>
<tr>
<td width="50%" align="center"><img src="docs/screenshots/view-presence.webp" alt="The 3D house in the Presence view"><br><b>Presence</b><br><sub>Where someone is moving, and which rooms are quiet.</sub></td>
<td width="50%" align="center"><img src="docs/screenshots/view-zigbee.webp" alt="The 3D house in the Zigbee view, with devices as dots, links as arcs and a room with an offline device in red"><br><b>Zigbee</b><br><sub>Devices and their links; a room with an offline device turns red.</sub></td>
</tr>
</table>

**Tap a room to control it**

<p align="center">
<img src="docs/screenshots/room.webp" alt="The living room open beside the 3D house, with its AC, light, lock, blinds and vacuum" width="100%">
<br><b>Room controls</b>
<br><sub>The view flies to the room and opens its climate, lights, locks, blinds and devices.</sub>
</p>

**Make it look like your home**

<table>
<tr>
<td width="50%" align="center"><img src="docs/screenshots/cutaway.webp" alt="The 3D house with its front walls lowered to show the rooms"><br><b>Cutaway walls</b><br><sub>The walls in front drop as you turn the house, so no room is hidden.</sub></td>
<td width="50%" align="center"><img src="docs/screenshots/bathroom-3d.webp" alt="A bathroom in 3D with a glowing mirror, a steaming shower and a washing machine"><br><b>Furniture that reacts</b><br><sub>Steam from the shower, a turning drum, a glowing mirror.</sub></td>
</tr>
</table>

- **Rooms of any shape**, on several floors: L-shapes, curves, slanted walls, open-plan spaces and stairs.
- **Doors and windows**: hinged, sliding and glass doors, gates, and garage doors that roll up.
- **Garage and parking**: a garage building or an open driveway with its bay, kerb and your car.
- **Garden**: grass, trees, hedges, a pool, paths, planters, a shed, a barbecue, and sprinklers that spray while they run.
- **Replay the day**: play today, or the days and times you pick, or drag to a moment.
- **Your own view**: open on the angle, floor and zoom you like, different on each device.
- **Your own model**: load a `.glb` file instead of the drawn house.

[Set up the house →](docs/configuration/house.md)

## Home

- **At a glance**: one tile each for security, climate, power, water, car, cameras, TV, to-do and home lab. Tap one to open its tab.
- **Today & tomorrow**: the next events and the to-do items that are due.
- **Modes**: guests, holiday, good night. Any switch, helper, scene or script, one tap away.
- **People**: long press someone's picture for their phone's battery, location and ringer, with buttons such as *ring the phone*.
- **Your own cards**: add any Home Assistant card, to any tab. It takes this dashboard's look.

## Calendar and To-do

<p align="center">
<img src="docs/screenshots/calendar.webp" alt="The Calendar and To-do tab: a month with colored events beside a shopping list" width="100%">
<br><b>Calendar & To-do</b>
<br><sub>The family's month on one side, the lists to tick off on the other.</sub>
</p>

- **Month, week and day** views, with a color for each calendar. Add events, and delete them where the calendar allows it.
- **Bin days** take the color of the bin, and the evening before says *Put out tonight*.
- **To-do lists** with due dates, late items first. Tick, add or clear with a tap.
- **A header badge** shows what's on today or tomorrow, on every tab.

[Calendar options →](docs/configuration/panels.md#calendar-and-to-do)

## Security

<p align="center">
<img src="docs/screenshots/security.webp" alt="The Security tab: alarm modes, locks, garage door and gate, the doors' last 24 hours, and three cameras with a Live and Playback switch" width="100%">
<br><b>Security</b>
<br><sub>Alarm, locks and gates next to your live cameras. An open gate stands out in red.</sub>
</p>

- **Smoke, gas, carbon monoxide and water leak alerts**: a banner on every tab, and the room turns red in the 3D view.
- **Alarm** with its own PIN keypad.
- **Locks, gates, garage doors, barriers and shutters**, with a second tap to confirm.
- **Live cameras**, with person, car, motion, face and number plate detection where your cameras offer it.

<table>
<tr>
<td width="50%" align="center" valign="top"><img src="docs/screenshots/doors-timeline.webp" alt="The Doors timeline: a strip per door with a mark for every opening"><br><b>Doors: the last 24 hours</b><br><sub>A mark for every opening. Tap one to see when, and for how long.</sub></td>
<td width="50%" align="center" valign="top"><img src="docs/screenshots/doors-list.webp" alt="The same doors with details, grouped under Open now and Last hour"><br><b>Show details</b><br><sub>What's open now comes first, with the count for each door.</sub></td>
</tr>
</table>

### Camera recordings

Play back what your [Frigate](https://frigate.video/) cameras recorded, without leaving the dashboard.
**[▶ Try it in the live demo](https://mousawm.github.io/sweet-home/?show=playback)**

<p align="center">
<img src="docs/screenshots/recordings-player.webp" alt="The recordings player: the driveway camera, play and speed buttons, a timeline with a line each for people, cars and animals, and the day's events beside it" width="100%">
<br><b>The player</b>
<br><sub>One camera, any day, with everything it saw beside it.</sub>
</p>

<table>
<tr>
<td width="62%" align="center" valign="top"><img src="docs/screenshots/recordings.webp" alt="The Cameras card in Playback: three cameras at the same moment above one time bar with colored marks"><br><b>Every camera at the same moment</b><br><sub>Switch from Live to Playback. One time bar moves them all.</sub></td>
<td width="38%" align="center" valign="top"><img src="docs/screenshots/door-clips.webp" alt="The list of door openings, with a clip beside each opening of the front door"><br><b>See who opened the door</b><br><sub>Each opening has its clip from the camera that sees the door.</sub></td>
</tr>
</table>

- **Drag the time bar** and the picture follows your finger. Marks show people, cars and animals.
- **Play** at up to 8× speed, step 10 seconds, or jump to the event before or after. On a phone, full screen turns on its side.
- **The day's events**, filtered by people, cars, animals, zone or kept. A green dot marks the ones you haven't seen.
- **Keep** an event in Frigate, save its clip or take a photo.
- **Private when you want it**: lock the recordings behind a PIN, or hide them from some people.

[Recording options →](docs/configuration/panels.md#camera-recordings-frigate) · [Security options →](docs/configuration/panels.md#security)

## Climate

<p align="center">
<img src="docs/screenshots/climate.webp" alt="The Climate tab: room temperatures and four AC cards" width="100%">
<br><b>Climate</b>
<br><sub>Room temperatures on top, then one card per AC with its target, mode and fan.</sub>
</p>

Comfort colors follow °C or °F, and the tab shows how many ACs are running.

[Climate options →](docs/configuration/panels.md#climate)

## Energy

<p align="center">
<img src="docs/screenshots/energy.webp" alt="The Energy tab: live power flow and today's chart beside Energy History with its chart, gas, water and devices" width="100%">
<br><b>Energy</b>
<br><sub>Where the power goes right now, and where it went today, this month or this year.</sub>
</p>

- **Reads Home Assistant's Energy settings**, so there is nothing to enter twice. Or pick your own sensors.
- **Live flow** between solar, battery, grid and home, down to your biggest devices.
- **History** by day, week, month, year or your own dates, compared with the period before.
- **Costs**: what you paid, what you earned from export and what solar saved. The month can start on your billing day.
- **Battery**: charge level, charging and discharging, and its place in today's chart.
- **Self-sufficiency and low-carbon** share, **solar forecast**, and **gas and water** use.

[Energy options →](docs/configuration/panels.md#energy)

## Car

<table>
<tr>
<td width="64%" align="center" valign="top"><img src="docs/screenshots/car.webp" alt="The Car tab: the car from above with tyre pressures, its battery and buttons, beside Charging and Since last charge"><br><b>Your car</b><br><sub>Doors, tyres, battery and range drawn on your own model. A low tyre turns amber.</sub></td>
<td width="36%" align="center" valign="top"><img src="docs/screenshots/car-comfort.webp" alt="Climate and comfort: the cabin from above with the driver's seat glowing as it heats"><br><b>Climate & comfort</b><br><sub>Warm the cabin and the seats before you leave.</sub></td>
</tr>
</table>

- **About 75 models** from 26 brands, in your color: electric, hybrid, petrol or diesel.
- **Buttons the car has**: lock, A/C, flash, horn, windows, boot, frunk, charge port and find car.
- **Charging**: start and stop, charge limit, current, time left, and the cost of this charge, month and year.
- **Since last charge**: distance, battery used, kWh per 100 km and the real range of a full battery.
- **Health**: 12 V battery, next service and software updates.

[Car options →](docs/configuration/panels.md#car)

## Water and Garden

<p align="center">
<img src="docs/screenshots/water.webp" alt="The Water and Garden tab: tank level, two pumps, flow and valve, and two watering zones with their schedule" width="100%">
<br><b>Water & Garden</b>
<br><sub>The tank, its pumps and today's watering, side by side.</sub>
</p>

- **Tank**: its level and trend, with the time left until it is empty or full.
- **Pumps**: live power, or how long each has been running.
- **Watering zones**: start one by hand, and see the schedule and the next run.

[Water options →](docs/configuration/panels.md#water) · [Irrigation options →](docs/configuration/panels.md#irrigation)

## Media

<p align="center">
<img src="docs/screenshots/media.webp" alt="The Media tab: a TV with screen time limits, the Music card and the TV light" width="100%">
<br><b>Media</b>
<br><sub>Every TV, the music and the light behind the screen.</sub>
</p>

- **Several TVs**: a tab for each, with volume, playback and your own buttons.
- **Music**: Music Assistant, Spotify, Sonos, Cast, HomePod and more, with cover art, seek, volume and the player's own library.
- **TV light and speakers**: the backlight's brightness and effects, and each speaker's volume.

### Screen time

See how long a TV, an app or a child has watched today, against a daily limit.

- **When the time is up**, the TV can go to its home screen, pause or turn off, with a warning a few minutes before.
- **Block the network too**: the whole internet or only YouTube or Netflix, through AdGuard Home, Pi-hole or a router switch.
- **Set up in the editor**: it creates the Home Assistant automation for you, or copies it as a Node-RED flow.

### Media server

<p align="center">
<img src="docs/screenshots/media-server.webp" alt="The Media Server card: now watching, the library, coming up, downloads and storage" width="420">
<br><b>Media server</b>
<br><sub>What's playing, what's coming up and what's downloading, on one card.</sub>
</p>

Brings Jellyfin, Plex, Sonarr, Radarr and qBittorrent together. With Jellyfin, tap a movie or an episode and it plays on your TV.

[Media options →](docs/configuration/panels.md#media) · [Media server options →](docs/configuration/panels.md#media-server)

## System

<p align="center">
<img src="docs/screenshots/attention.webp" alt="Needs Attention: an offline Zigbee relay, a weak Zigbee sensor, a software update and a low battery" width="100%">
<br><b>Needs Attention</b>
<br><sub>Only what needs you: offline devices, low batteries, weak signals, repairs and updates.</sub>
</p>

<table>
<tr>
<td width="50%" align="center" valign="top"><img src="docs/screenshots/timeline.webp" alt="The Online and Offline timeline with its stability ranking" width="380"><br><b>Online / Offline timeline</b><br><sub>When each device dropped off, when it came back, and which are least stable.</sub></td>
<td width="50%" align="center" valign="top"><img src="docs/screenshots/homelab.webp" alt="The Home Lab card: CPU, memory, disk and swap gauges above a list of servers" width="380"><br><b>Home Lab</b><br><sub>Your Proxmox nodes, containers and virtual machines.</sub></td>
</tr>
</table>

- **Updates** install from the card, with their release notes and progress.
- **Devices**: battery and location of your phones, tablets and watches.
- **Home Assistant Repairs**: entities this dashboard uses that were removed or disabled are listed under Settings → System → Repairs (needs [Spook](https://github.com/frenck/spook)).

### Zigbee

<p align="center">
<img src="docs/screenshots/zigbee-map.webp" alt="The Zigbee network map: the coordinator in the middle, routers around it and each device named" width="70%">
<br><b>Zigbee network map</b>
<br><sub>Each link colored by its quality. Tap a device to follow its way to the coordinator.</sub>
</p>

Works with Zigbee2MQTT and ZHA, with nothing to set up: a summary, a list with problems first, the network map, and the
[Zigbee view](#3d-house) of the 3D house.

[System options →](docs/configuration/panels.md#needs-attention) · [Zigbee options →](docs/configuration/panels.md#zigbee)

## Themes and looks

Six styles: the classic glass look at the top of this page, the four below, and **Home Assistant**, which takes the colors of
the theme you already use. Each comes dark or light, or follows Home Assistant.

<table>
<tr>
<td width="50%" align="center"><img src="docs/screenshots/theme-light.webp" alt="The Home tab in the classic light look"><br><b>Classic, light</b><br><sub>Bright, airy cards for a sunlit room.</sub></td>
<td width="50%" align="center"><img src="docs/screenshots/theme-terracotta.webp" alt="The Home tab in the Terracotta theme"><br><b>Terracotta</b><br><sub>Warm earth colors on textured cards.</sub></td>
</tr>
<tr>
<td width="50%" align="center"><img src="docs/screenshots/theme-winter.webp" alt="The Home tab in the Winter theme"><br><b>Winter</b><br><sub>Frosted glass under a snowy night sky.</sub></td>
<td width="50%" align="center"><img src="docs/screenshots/theme-frieren.webp" alt="The Home tab in the Frieren theme"><br><b>Frieren</b><br><sub>A storybook sky, gold frames and serif titles.</sub></td>
</tr>
<tr>
<td width="50%" align="center"><img src="docs/screenshots/theme-carbon.webp" alt="The Home tab in the Carbon theme"><br><b>Carbon</b><br><sub>Matte graphite, calm and quiet on a wall panel.</sub></td>
<td width="50%" align="center"><img src="docs/screenshots/theme-christmas.webp" alt="The Home tab with Christmas decorations"><br><b>Christmas</b><br><sub>Garlands, snow and fairy lights on any style, from 1 December to 6 January.</sub></td>
</tr>
</table>

### Styling

Change single colors or parts with card-mod, or let the card follow your Home Assistant theme.
[Themes and styling →](docs/configuration/styling.md)

## Family, guests and wall tablets

- **View only**: choose who can look without controlling. Lock whole tabs, single cards or single devices, and leave the rest free.
- **PIN**: unlocks the controls for a moment, then locks them again.
- **Hidden tabs and cards**: a simpler dashboard for the people you pick, without the tabs and cards they don't need.

### Kiosk mode

Hide Home Assistant's top bar and sidebar so a wall tablet shows only your home. Set it per person and per kind of device, with
no extra plugin.

> [!NOTE]
> View only and its PIN keep everyday taps in check. They are not a security boundary: use Home Assistant's own user permissions for that.

[Access and kiosk options →](docs/configuration/access.md)

## Phones and languages

<p align="center">
<img src="docs/screenshots/phones.webp" alt="Six phone screens: Home, Calendar, Energy, Car, Media, and Home in Arabic" width="100%">
<br><b>On a phone</b>
<br><sub>Home, calendar, energy, car and media, and the same home in Arabic, right to left.</sub>
</p>

- **Made for one hand**: swipe between tabs, pull sheets down to close them, and feel each tap.
- **Easy on the battery**: the 3D view sleeps when nothing moves.
- **English, German, Spanish, French, Italian, Dutch, Portuguese, Turkish and Arabic**: it follows your Home Assistant language.

### Gestures

| Gesture | What it does |
|---|---|
| Tap | The button's action: switch, open or select |
| Long press | Details of the device |
| Double tap | Details of its second entity, such as a switch's power sensor |
| Swipe sideways | The next or previous tab |
| Drag, pinch or scroll on the 3D view | Turn, move and zoom the house |

[All gestures, and renaming and reordering in edit mode →](docs/editor.md#gestures)

## Sweet Home 3D card

Already have a dashboard you like? Add only the 3D house to it, for the whole home, one floor or one room.

<table>
<tr>
<td width="50%" align="center"><img src="docs/screenshots/sweet-home-3d.webp" alt="The Sweet Home 3D card beside other cards on a dashboard"><br><b>Among your own cards</b><br><sub>The 3D house takes its place like any other card.</sub></td>
<td width="50%" align="center"><img src="docs/screenshots/sweet-home-3d-room.webp" alt="A room's controls in a pop-up over the dashboard"><br><b>Tap a room</b><br><sub>Its controls open in a pop-up over the dashboard.</sub></td>
</tr>
</table>

[How to add it →](docs/editor.md#only-the-3d-view-sweet-home-3d)

## Card editor

<p align="center">
<img src="docs/screenshots/editor-plan.webp" alt="The floor plan in the card editor, with rooms, doors, windows and furniture" width="70%">
<br><b>Draw your floor plan</b>
<br><sub>Drag rooms, doors, windows and furniture into place. Every change can be undone.</sub>
</p>

1. **Rooms**: draw them on a grid or go area by area with the guide, then add devices, furniture, doors and windows.
2. **Tabs & panels**: turn tabs and cards on or off, reorder them and pick their devices. Each panel says what it found.
3. **Look & access**: theme, header, 3D view, language, View only and kiosk mode.

[Guide to the card editor →](docs/editor.md)

---

## Works with

Everything here is optional. The dashboard uses what your Home Assistant already has.

| Area | Integrations |
|---|---|
| Energy | Home Assistant Energy settings, Forecast.Solar, Electricity Maps (CO2 Signal) |
| Calendars and lists | Local Calendar, Google, CalDAV (iCloud, Nextcloud) and any `calendar` or `todo` entity |
| Cameras | Any Home Assistant camera, with extra detail and recordings (Playback, door clips) from Frigate |
| Zigbee | Zigbee2MQTT, ZHA |
| Music | Music Assistant, Spotify, Sonos, Cast, HomePod, Squeezebox, Bluesound, Linkplay, Yamaha, Denon / HEOS |
| Media server | Jellyfin, JellyHA, Plex, Sonarr, Radarr, qBittorrent |
| Screen time | AdGuard Home, Pi-hole 6, Node-RED |
| System | Proxmox VE, Device Pulse, Cloudflare tunnels, Spook, the Home Assistant Companion app |

### Devices and brands

Every device in the card editor's furniture list, the brands it works with, and what its card shows. Link one entity of the device to
the piece (or let it follow the only one of its kind in the room) and the card reads the rest.

- **Built in**: comes with Home Assistant. The appliances, air, heating, fireplace, printer and computer rows were checked against the integrations'
  code and test data in Home Assistant 2026.12.4, not with every brand's real device.
- **HACS**: a community integration you install yourself. † means it is read from the names of its entities only, and its current version was not checked.
- What you see depends on what your model reports, and many appliances only start from a distance once *remote start* is on.
- **Any other brand** still works when its entities have clear names, and any plain device works on a **smart plug** that measures power.

**Please help test these devices.** Open your device's card, compare it with the device itself, and [send us a short report](https://github.com/mousawm/sweet-home/issues/new?title=Device%20report%3A%20&body=Device%3A%20%0ABrand%20and%20model%3A%20%0AIntegration%20%28built%20in%20or%20HACS%29%3A%20%0AWhat%20is%20right%3A%20%0AWhat%20is%20wrong%20or%20missing%3A%20%0AScreenshot%20%28optional%29%3A%20): what is right, what isn't, and its
brand, model and integration. Reports that everything works help too.

#### Kitchen

| Device | Built in | HACS | On its card |
|---|---|---|---|
| Fridge, freezer | Samsung (SmartThings), LG ThinQ, Home Connect¹, Miele, Liebherr, Electrolux², Whirlpool³, Midea⁴, Matter | LG SmartThinQ, GE Home | Each compartment's temperature (set it where allowed), doors, fast cooling, alarms |
| Oven | Home Connect¹, Samsung, LG, Miele, Electrolux² (also double), Whirlpool³ (also double), Midea⁴, Sauter (Overkiz), Matter | LG SmartThinQ, GE Home (also double) | State, program, temperature and target of each oven, time left, Start / Stop, door |
| Cooktop | Home Connect¹, Samsung, LG, Miele, Electrolux², Matter | GE Home | On or off, power levels where given |
| Hood | Home Connect¹, Samsung, LG, Miele, Electrolux², Midea⁴, Fjäråskupan, Novy, Matter | LG SmartThinQ, GE Home | Fan and speed, light, filter |
| Dishwasher | Home Connect¹, Samsung, LG, Miele, Electrolux², Midea⁴, Matter | LG SmartThinQ, GE Home, Haier hOn⁵ | Program, phase, time left, Start / Stop, door, salt and rinse aid |
| Air fryer | Cosori (VeSync), also with two baskets | Dreo ChefMaker | State, time left, temperature, Pause / Stop |
| Coffee machine | Home Connect¹, Miele, La Marzocco | – | State, drink or boiler temperatures, water tank, cups |
| Kettle | Tuya / Smart Life | Xiaomi Miot† | Heating or not, temperature, target |

#### Laundry and cleaning

| Device | Built in | HACS | On its card |
|---|---|---|---|
| Washing machine | Samsung, LG, Home Connect¹, Miele, Electrolux², Whirlpool³, Midea⁴, Matter | LG SmartThinQ, GE Home, Haier hOn⁵ | Program, phase, time left, Start / Pause / Stop, door, energy and water |
| Dryer | Samsung, LG, Home Connect¹, Miele, Electrolux², Whirlpool³, Midea⁴, Matter | LG SmartThinQ, GE Home, Haier hOn⁵ | The same |
| Robot vacuum | Roborock, iRobot Roomba, Ecovacs, Xiaomi, Shark, Samsung, LG, Miele, Electrolux, TP-Link Tapo, SwitchBot, ROMY, Neato, Tuya, Matter, MQTT (Valetudo) | Dyson | State, battery, Start / Pause / Dock, parts to change |

#### Heating, cooling and air

| Device | Built in | HACS | On its card |
|---|---|---|---|
| Air conditioner, thermostat | Any `climate` entity (about 150 integrations): Daikin, Mitsubishi (MELCloud), LG, Samsung, Gree, Midea, Fujitsu, Hisense, Toshiba (Midea), Sensibo, Nest, ecobee, Honeywell, tado, Netatmo, Tuya, Zigbee, Z-Wave, Matter | Any `climate` entity | Target and current temperature, mode, preset, fan |
| Radiator, towel warmer | Any thermostatic valve: tado, Netatmo, Bosch Smart Home, Homematic IP, FRITZ!, Eurotronic, eQ-3, Shelly, Tuya, Zigbee, Z-Wave, Matter; or a smart plug | Any `climate` entity | How far the valve is open, target, battery |
| Ceiling, pedestal or wall fan | Any `fan` entity: Dyson (infrared), Xiaomi, Levoit (VeSync), Big Ass Fans, Bond, Modern Forms, Lutron, SwitchBot, Tuya, Zigbee, Z-Wave, Matter; or a smart plug | Dreo, Dyson | Speed, mode, swing |
| Air purifier | Levoit (VeSync), Xiaomi, Samsung, LG, Electrolux, Midea⁴, Rabbit Air, SwitchBot, IKEA, Tuya, Matter | Philips, Dyson, Dreo, LG SmartThinQ | Air quality, speed, mode, filter |
| Humidifier | Levoit (VeSync), Xiaomi, SwitchBot, LG, Midea⁴, Tuya, AprilAire, ecobee, Honeywell, Z-Wave | Dreo, Dyson, Philips | Target and current humidity, mist level, water tank |
| Dehumidifier | Midea⁴, Electrolux / Frigidaire, LG, Tuya, AprilAire, Honeywell, Z-Wave | Dreo, LG SmartThinQ, GE Home | Target and current humidity, speed, tank full |
| Extractor fan | Any `fan` entity, or a switch | Any `fan` entity | Speed, humidity |
| Ventilation unit | Zehnder ComfoAir, Vallox, Viessmann ViCare, Flexit, Duco, Renson, Salda Smarty, Helty, IntelliClima, Prana, Compit, Flow-it (AriaQ), Netatmo, aerosmart | Any `fan` entity | Speed, mode, outside and supply air, CO₂, filter |
| Fireplace, stove | IntelliFire (Quadra-Fire, Monessen, Vermont Castings), Escea, Palazzetti (Jøtul, Godin, Invicta…), Fumis (Austroflamm, HAAS+SOHN, HETA…), Ecoforest, Hase iQ | Proflame 2†, Flame Connect (Dimplex, Faber)† | Flame on or off, height, color, heat, fan, pellets |

#### Living room, desk and garden

| Device | Built in | HACS | On its card |
|---|---|---|---|
| Lamp | Any `light` or switch: Philips Hue, IKEA, LIFX, WiZ, Shelly, Govee, Tuya, Zigbee, Z-Wave, Matter… | Any `light` entity | On or off, brightness, color |
| TV | Any `media_player` (113 integrations): LG webOS, Samsung, Sony Bravia, Philips, Panasonic, VIZIO, Xiaomi, Roku, Apple TV, Android TV / Fire TV, Google Cast | Any `media_player` | Power, source, volume, what is playing |
| Speaker | Any `media_player`: Sonos, Google Cast, HomePod (Apple TV), Alexa, Bose, Bang & Olufsen, Bluesound, Denon HEOS, Yamaha MusicCast, LinkPlay / WiiM, Music Assistant | Any `media_player` | Play, pause, next, volume, source |
| Blinds, curtains | Any `cover`: Somfy (Overkiz), IKEA, Motionblinds, Hunter Douglas / Luxaflex, Velux, Lutron, SwitchBot, Shelly, Tuya, Zigbee, Z-Wave, Matter | Any `cover` entity | Open, stop, close, position |
| Standing desk | IKEA Idasen / LINAK, Tuya | – | Height, Sit and Stand, presets |
| PC, mini PC, server | System Bridge, System monitor, Glances, Synology, QNAP, Proxmox VE, Portainer, Ping, Wake on LAN | – | On or off, processor, memory, disk, temperature, Wake, Restart, Shut down |
| 3D printer | PrusaLink, OctoPrint, Dremel | Moonraker (Klipper), Bambu Lab† | Progress, time left, temperatures, layer, Pause / Stop |
| Aquarium | EHEIM Digital; or a smart light and plugs | – | Light, pump, heater, water temperature, Feed |
| Bed | SleepIQ, Withings; or any occupancy or pressure sensor | – | Who is in bed, on each side |
| Phone charger | Any smart plug that measures power | Any smart plug | Charging or not |
| Sprinkler | Any `valve` or `switch`: Hunter Hydrawise, Rachio, Rain Bird, RainMachine, Gardena, Melnor, Shelly, Tuya, Zigbee | Any `valve` or `switch` | Watering or not |
| Car | Any car integration: Tesla (Fleet, Teslemetry, Tessie), Volvo, Renault, Škoda, Subaru, Mazda, Nissan Leaf | Any car integration | [The Car tab](docs/configuration/panels.md): battery, range, charging, doors, climate |

¹ Bosch, Siemens, Neff, Gaggenau, Thermador, Balay, Constructa, Pitsos, Profilo. ² Electrolux, AEG, Frigidaire. ³ Whirlpool, Maytag, KitchenAid, Consul,
Bauknecht. ⁴ Midea, Comfee, Toshiba, Carrier, Inventor, Pro Breeze and others. ⁵ Haier, Candy, Hoover.

Not yet possible: Tuya's built-in integration has no fridges, washing machines or air fryers, and gives a coffee maker's settings but not whether it is brewing.

---

## Install

You need Home Assistant 2024.8 or newer.

### Marketplace (recommended)

The **Marketplace** is the new name of HACS. Sweet Home is in its default store, so there is no custom repository to add.

1. Open **Marketplace** in Home Assistant and search for **Sweet Home**, or use this button:

   [![Open your Home Assistant instance and open Sweet Home in the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=mousawm&repository=sweet-home&category=plugin)
2. Download it, then reload the browser.
3. Go to **Settings → Dashboards → Add dashboard**, and under **Community dashboards** pick **Sweet Home**.
4. Give it a name and an icon. Your home is in the sidebar, built from your areas.

To change it, open the dashboard, tap the **pencil**, choose **Take control** and edit the card.
The [card editor guide](docs/editor.md) takes it from there.

<details>
<summary><b>Manual install</b></summary>
<br>

Download every `sweet-home-….js` file from the [latest release](https://github.com/mousawm/sweet-home/releases/latest) and put them
all in `/config/www/`. Then add only `/local/sweet-home-card.js` as a **JavaScript module** under Settings → Dashboards → ⋮ →
Resources. The card loads the others by itself, each only when it is needed: `three` (the 3D view), `editor`, `lang-…` (your
language) and `theme-…` (a theme's pictures).

</details>

<details>
<summary><b>It isn't listed, or the card doesn't load</b></summary>
<br>

- Reload the browser after installing (in the phone app: ⋮ → Reload resources).
- The Marketplace adds the dashboard resource for you. If it didn't, add `/local/community/sweet-home/sweet-home-card.js` as a
  **JavaScript module** under Settings → Dashboards → ⋮ → Resources.

</details>

<details>
<summary><b>I added it earlier as a custom repository</b></summary>
<br>

It keeps working and keeps getting updates. If you like, remove the entry under **Marketplace → ⋮ → Custom repositories**: Sweet Home
stays installed.

</details>

<details>
<summary><b>Try beta versions</b></summary>
<br>

Turn on *Show beta versions* for Sweet Home in the Marketplace. What each beta brings is in the [changelog](CHANGELOG.md).

</details>

---

## Configuration

Almost everything is set in the card editor. The YAML reference has its own pages:

| Page | What's in it |
|---|---|
| [Card editor guide](docs/editor.md) | Adding the dashboard, drawing the house, setting up the tabs |
| [Card options](docs/configuration/README.md) | Title, header, tabs, the 3D view, names, your own cards |
| [House, rooms and furniture](docs/configuration/house.md) | Floor plan, walls, doors, windows, furniture, garden |
| [Panels](docs/configuration/panels.md) | Every tab and card, and how each finds its devices |
| [Styling](docs/configuration/styling.md) | Themes, light and dark, card-mod |
| [Access and kiosk mode](docs/configuration/access.md) | View only, PIN, hidden tabs and cards, hiding Home Assistant's bars |
| [Examples](examples) | Ready-made configurations to copy |

## Help and ideas

Found a bug, or missing something? [Open an issue](https://github.com/mousawm/sweet-home/issues). A screenshot and your version number
help a lot.

## Development

```bash
npm install
npm run build      # → dist/: sweet-home-card.js, and the files it loads when needed (three.js, the editor, languages, themes)
npm run check      # build + module evaluation test
npm test           # check + model tests + browser tests (npx playwright install chromium once)
python3 -m http.server 8799   # then open http://127.0.0.1:8799/test/?config=demo
```

`npm run demo` builds the online demo (a bigger made-up home, with working controls) into `site/`. `.github/workflows/demo.yml` publishes it to
[mousawm.github.io/sweet-home](https://mousawm.github.io/sweet-home/) on each merge to `main` (needs Settings → Pages → Source: GitHub Actions).

The test page uses a made-up home and records service calls instead of sending them. Add `&editor=1` to open the card editor next to
the card, with a simple stand-in for Home Assistant's form fields.

## License

[MIT](LICENSE)
