[Sweet Home](../../README.md) › Configuration

# YAML configuration

**You don't need YAML to use Sweet Home.** The [card editor](../editor.md) covers almost every option on these pages. Come here to
look up an option's name, to copy settings between dashboards, or for the few options the editor doesn't have.

| Page | What it covers |
|---|---|
| **Card options** (this page) | Title, header, tabs, the 3D view, names, your own cards |
| [House, rooms and furniture](house.md) | `house`: floor plan, floors, walls, doors, windows, rooms, lights, furniture, garden, your own 3D file |
| [Panels](panels.md) | `panels`: security, climate, energy, water, calendar, car, media, Zigbee, Home Lab, Needs Attention… |
| [Styling](styling.md) | Themes, light and dark, card-mod |
| [Access and kiosk mode](access.md) | View only, PIN, hiding Home Assistant's bars |

## Where to write it

Open the card's editor and choose **Show code editor**, or use the dashboard's **⋮ → Raw configuration editor**. The visual editor
keeps everything you add by hand. The smallest card is:

```yaml
type: custom:sweet-home-card
```

Ready-made examples to copy:

| Example | Shows |
|---|---|
| [minimal.yaml](../../examples/minimal.yaml) | Nothing to set up: the house built from your areas |
| [floorplan.yaml](../../examples/floorplan.yaml) | A drawn floor plan, with rooms linked to areas |
| [floors.yaml](../../examples/floors.yaml) | Two floors, with their names |
| [furniture.yaml](../../examples/furniture.yaml) | Furniture linked to entities |
| [panels.yaml](../../examples/panels.yaml) | Every panel |
| [gltf.yaml](../../examples/gltf.yaml) | Your own 3D file instead of the drawn house |

## Main options

| Option | Description |
|---|---|
| `title` | Name in the 3D view header (default `My Home`) |
| `house` | The 3D model: see [House, rooms and furniture](house.md) |
| `panels` | What each tab shows: see [Panels](panels.md). `panels.<name>: false` hides one (`panels.glance: false` hides At a glance). |
| `language` | Language of the card, such as `de` or `ar` (default: your Home Assistant language). Translated: German (`de`), Spanish (`es`), French (`fr`), Italian (`it`), Dutch (`nl`), Portuguese (`pt`), Turkish (`tr`) and Arabic (`ar`, laid out right to left); other languages fall back to English. Card editor: Look & access → Language. |
| `weather` | Weather entity for the header chip and weather sheet (default: the first one) |
| `persons` | Person entities shown as avatars. Long press opens the phone panel when the person has a Companion app tracker. |
| `people` | Each person's phone panel (long press their picture): `{person.x: {name, tracker, battery, charging, location, ringer, wifi, entities, buttons}}`. With none of `tracker`, `battery`, `charging`, `location`, `ringer`, `wifi` given they are all found on the person's phone (Companion app); once you give one, only the ones you give show; `entities` adds rows, `buttons` adds buttons (ring the phone, scripts…): `entity_id` or `{entity, name, icon}`. Without a name, a button shows its own name without "button" and the phone's name; without an icon, one is picked from what it does (ring → bell, location → target, flashlight, lock…). While the dashboard is edited, the pencil on the phone panel renames its rows and buttons for this dashboard. Set it up in the card editor: Tabs & panels → People. |
| `devices` | Phones and tablets with battery and charging state (default: every Companion app battery sensor) |
| `modes` | Mode buttons on the Home tab, under At a glance (`entity_id` or `{entity, name, icon}`): switches, helpers, lights and automations light up while on; scenes, scripts and buttons run with one tap. Pick them in the card editor: Tabs & panels → Modes. |
| `names` | Names for this dashboard only, for any entity: `{sensor.ev_power: Car charging}`, or for a device with none that stands for it, such as a fridge (its device id, written by the room's rename sheet). The switch or state that stands for an appliance also names its row, its card and its device. They replace the entity's name on every panel of the card (Home Assistant is not changed). Room names (`names` inside a room) work the same way. A name written on a panel's row (`{entity, name}`) counts as the entity's name everywhere too; when both are given, `names` wins. Renaming with the pencil or in the card editor keeps the one name here. |
| `cards` | Your own cards: a list of Home Assistant card configs (any card, a custom card too, e.g. `- type: tile` / `entity: light.kitchen`). They show in the Home tab's side column, under the other cards, or on another tab with `- tab: media` / `card: {…}` (any tab: `home`, `calendar`, `security`, `climate`, `energy`, `car`, `water`, `media`, `system`; a tab with nothing else on it shows for them), in this card's look: their own background and border are cleared, and Home Assistant's theme variables (text, divider, primary and status colors, card heading font) point at this card's theme, so a custom card that uses them follows it (a custom card can also draw its heading's icon like this card's with `--sh-heading-icon-color`, `-background`, `-border`, `-padding`, `-radius` and `-size`). `- title: Plants` / `icon: mdi:sprout` / `card: {…}` adds a heading drawn in this card's theme; `card_order` places them as `card1`, `card2` …. `panels.cards: false` hides them. View only doesn't reach inside them: they control what they control, as on a dashboard. Card editor: Tabs & panels → each tab → Your own cards (each with Home Assistant's own card editor, its heading and the tab it is shown on) |

## Look

| Option | Description |
|---|---|
| `appearance` | The full card's look: `dark` (default), `light`, or `auto` (light or dark with your Home Assistant theme). The 3D view stays dark in both. Card editor: Look & access → Appearance. Sweet Home 3D always follows the theme. |
| `theme` | The full card's style: `classic` (default, glass cards), `terracotta` (warm earth colors on textured cards, each tab in its own color), `winter` (icy frosted glass, frost in the cards' corners), `frieren` (a painted night sky, gold-framed cards with blue flowers, parchment in the light version), `carbon` (matte graphite cards with raised panels and glowing ring gauges), all in dark and light (`appearance` picks which), or `home-assistant` (the colors of the Home Assistant theme in use, light or dark as that theme is; `appearance` is not used). Card editor: Look & access → Theme. |
| `christmas` | Christmas decorations: `season` (the default: only from 1 December to 6 January), `true` (always) or `false` (off). A pine garland with baubles in the header's corner, fairy lights along the header and a Santa hat on the last person's photo, snow on the chips; pine, holly, snow and warm fairy lights on every card, a swag with a bow on each tab's main card, snow and sprigs along the top of popups, a wreath round the open tab's icon, a gold frame round the 3D view and falling snow; on the 3D house, string lights along the outside walls, and a decorated tree in the living room (else the largest room); no snow inside the 3D view. The first time they show on a device, admins see a tip on how to turn them off. Card editor: Look & access → Christmas decorations. |

More in [Styling](styling.md).

## Header and tab bar

| Option | Description |
|---|---|
| `start_tab` | The tab shown first: `home` / `calendar` / `security` / `climate` / `energy` / `car` / `water` / `media` / `system` |
| `tab_order` | The order of the tabs, e.g. `[home, calendar, security]` (named tabs first, the rest after them as usual). Card editor: Tabs & panels → ↑ / ↓ on each tab. |
| `tab_labels` | The tab bar: `auto` (default: icons and labels; icons only when the card is 760 px wide or less), `always` (labels everywhere; the bar scrolls if they don't fit), `icons` (icons only, everywhere), `stacked` (on phones, a small label under each icon). A red counter on a tab's icon means something needs attention (doors open, water tank low, alerts); a glowing icon means something is running (AC, car charging, TV playing). Card editor: Look & access → Tab bar labels. |
| `tab_badge` | Where a tab's counter sits on its icon: `top` (default, top corner) or `bottom` (bottom corner). Card editor: Look & access → Tab counters. |
| `header_chips` | The chips at the top of the card, any of `weather`, `alarm`, `doors`, `locks`, `lights`, `temperature`, `power`, `people` (default: all). A chip is also hidden with its panel switched off: alarm, doors and locks with Security, temperature with Climate, power with Energy. Card editor: Look & access → Header chips |
| `card_order` | The order of the cards on each tab, e.g. `system: [zigbee, alerts, devices]` (named cards first, the rest after them as usual). Tabs and cards: `home` (`glance`, `agenda`, `modes`), your own cards (`card1`, `card2` …) on the tab they are on, `calendar` (`calendar`, `todo`), `security` (`security`, `cams`), `energy` (`energy`, `ehist`), `car` (`vehicle`, `car`, `cartrip`), `water` (`water`, `irrigation`), `media` (`media`, `music`, `mserver`, `tvlight`), `system` (`alerts`, `devlog`, `zigbee`, `zblist`, `zbmap`, `lab`, `devices`). Card editor: Tabs & panels → the tab's Card order |

## 3D view

| Option | Description |
|---|---|
| `view_modes` | The 3D view's mode buttons, any of `lights`, `climate`, `presence`, `zigbee` (default: all; Zigbee shows only with Zigbee devices in rooms). It opens on the first one; with only one, no buttons. Card editor: Look & access → Modes on the 3D view |
| `view_buttons` | The buttons above the 3D view, any of `top` (top view), `3d` (3D view), `rotate` (auto-rotate), `replay` ([Replay the day](#replay-the-day)); default: all, `[]`: none. Card editor: Look & access → 3D house → Buttons above the 3D view |
| `default_view` | where the 3D view starts, per kind of device: `{phone: top, tablet: top, pc: 3d}` (`top` = floor plan from above, `3d` = angled view; not set: 3D on a computer, the floor plan on phones and tablets) |
| `default_floor` | the floor shown first, per kind of device: `{phone: 0, tablet: 1, pc: 0}` (the floor's level; not set: the ground floor) |
| `my_view` | **My view**, per kind of device: `{phone: {view: 3d, floor: 0, angle: {…}}, …}`. Saved from the card (see [My view](#my-view)), not typed; Look → Start on shows it as *My view*, and picking another choice there forgets it |
| `fit_view` | `true`: the angled 3D view zooms so the floor shown fills the window, clear of its buttons, each floor framed on its own; the house is turned (and, in a tall window, seen more from above) so its long side runs along the window's long side, and the floor plan from above is turned the same way. Default off: the whole plan, north up, as before. Card editor: Look → 3D house |
| `graphics` | How the 3D view is drawn. Not set (Auto): full quality, lowered step by step on a device that can't keep up (that device remembers it for two weeks). `saver`: Battery saver, for wall tablets and old phones (see [Battery saver](#battery-saver)). A device that draws without edge smoothing keeps its resolution, so edges stay clean. `high`: always full quality. For some kinds of device only: `{tablet: saver}` (`phone`, `tablet`, `pc`). Card editor: Look & access → 3D house → Graphics |
| `wall_fade` | `cutaway`: cutaway walls. The walls in front of the rooms drop to a low stub (with their dark top) and the back walls stay up, like a dollhouse; they follow the camera as you turn the view (doors stay as they are). `true`: see-through walls. The outer walls whose outside faces the camera fade, so you look into the rooms from any side; they come back as you turn the view. Seen from above nothing fades. Default off. Card editor: Look → 3D house |
| `label_fade` | `true`: on a crowded plan, a room label that overlaps a more important one (the selected room, motion, lights on, a bigger room; outdoor rooms rank lower) fades back; hovering it brings it up. Default off: every label as it is. Card editor: Look → 3D house |
| `door_flash` | `false`: an open door (its sensor says open) is shown open without pulsing red. Default `true`. Card editor: Look → 3D house → Open doors flash red |
| `phone_badges` | Phones (card 820 px wide or less): a room with no temperature shows its label only while one of these is on: `lights`, `motion`, `climate` (AC on), `doors` (open), `unlocked`, `charging` (phone charger), `plugs` (plug in use), `locked` (all locks locked); or `always` for every room. Default: all but `locked` and `always`. A room with a temperature, or the selected room, always shows its label. Card editor: Look & access → Phones: show the label… |
| `room_backdrop` | Phones: the 3D view behind an open room is dimmed and blurred, and a tap outside the room closes it (default). `false`: no blur, and a tap on another room switches to it. Card editor: Look |
| `lights_switch` | `true`: an **All on / All off** button next to Lights in the room pop-up of each room with 2 or more lights (one call for all of the room's lights; View only still applies). Off by default. To hide it in one room: on the dashboard, tap Edit, open the room and tap the eye by the button (it writes the room's `lights_switch: false`, or `lights_switch_hide: [room id]` for a room found from an area). Card editor: Look. |
| `device_cards` | `false`: a tap on an appliance opens its room, as before, instead of its own card (see [Device cards](house.md#device-cards)). On by default. Card editor: Look & access |
| `room_graphs` | `false`: no small 24-hour graphs of the rooms' temperature and humidity (in a room's pop-up, and on the Climate tab). On by default. Card editor: Look & access → 3D house |
| `hint` | `false` hides the "tap a room" tip shown on first use |
| `smart_icons` | `false`: use the icons set in Home Assistant instead of the automatic ones (see [Icons](house.md#icons)). Card editor: Look & access → Automatic icons. |

### Battery saver

`graphics: saver` (or `{tablet: saver}`) saves power in two ways:

- **It rests.** 10 seconds after your last touch on the card, the 3D view stops drawing and animations stand still, even with an AC or a
  fan on. A change in the home (a light, a door, a blind) wakes it for a few seconds, so what you see stays right. A touch brings
  everything back. Alarms and warnings keep blinking.
- **A simpler picture.** No shadows and no blur, fewer pixels, at most 30 frames a second.

*Auto-rotate* in the 3D view keeps it drawing: leave it off to save power. On a wall tablet the screen itself uses the most: also let it dim or
turn off when nobody is near (Fully Kiosk Browser's motion detection, or the Home Assistant app's settings).

### Replay the day

The 🕘 button in the 3D view's header plays today so far in a minute: lights, doors, motion, temperatures and ACs, from
Home Assistant's history. Drag the slider to a moment. Tap the time in the bar to play another day, several, or part of one:
tap the first day, then the last (up to 31 days; one tap: that day), when it starts and ends (on a single day, an end before the
start is on the next day), then Play. Today, Yesterday and Last 24 hours fill in the days and times for you. Up to a day plays in a minute, each further day adds
20 seconds, up to 5 minutes. It goes back as far as your recorder keeps history: 10 days, unless you set `purge_keep_days`. Only the 3D view goes back in time: the rest of the card, and every
control, stays live. The house moves up and shrinks to stay clear of the bar, at
the angle and zoom you chose, and goes back when you close it. ✕ (or 3 minutes untouched) returns to now. To hide
the button, leave `replay` out of `view_buttons`. Devices your recorder leaves out show as they are now.

### My view

To make the 3D view open the way you like: tap **Edit** on the dashboard, set the 3D view up (floor plan or
3D, the floor, the angle and zoom; zoomed onto one room, it opens on that room), then tap the 📷 button in its header and
**Save what I see**. *Only this phone* (the default; kept by that browser, and it wins) or, for admins, *All phones* (or
tablets, computers: `my_view`). **Back to automatic** in the same sheet forgets it.

## Sweet Home 3D card only

| Option | Description |
|---|---|
| `room` | Sweet Home 3D only: zoom on one room, by its area, id or name (its floor buttons are hidden) |
| `height` | Sweet Home 3D only: the height of the 3D view in pixels (default `420`; in a Sections view the card's size is used) |

More about this card in [Only the 3D view](../editor.md#only-the-3d-view-sweet-home-3d).

## Safety alerts

While a smoke, gas, carbon monoxide or water leak sensor warns, a banner shows on every tab. Tap it to open the room; ✕ hides it
until the sensor clears. The room's label turns red in the 3D view, and Needs Attention lists the alert first.

The sensors are found by their device class (`smoke`, `gas`, `carbon_monoxide`, `moisture`). Hidden and diagnostic entities, rain
and plant sensors, and groups of sensors already listed are left out. Card editor: Look & access → Safety alerts, which names the
sensors it watches.

```yaml
safety:
  entities: [binary_sensor.boiler_room_float]   # sensors to add
  exclude: [binary_sensor.humidifier_tank]      # sensors to leave out
```

| Option | Description |
|---|---|
| `safety` | `false` turns the alerts off (default: on) |
| `safety.entities` | More sensors to watch: they warn while they are `on` |
| `safety.exclude` | Sensors to leave out |

The banner shows only while the dashboard is open: it doesn't replace your detectors or a Home Assistant automation that notifies
your phone. To see what it looks like, set one of the sensors to `on` in Developer Tools → States.

## Access

`view_only`, `view_pin`, `kiosk` and the rest have [their own page](access.md).
