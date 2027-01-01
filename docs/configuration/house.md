[Sweet Home](../../README.md) › [Configuration](README.md) › House, rooms and furniture

# House, rooms and furniture

- [House](#house): floors, walls, doors, windows
- [Rooms](#rooms): shape, floor, devices, lights
- [Furniture](#furniture): every piece and its options
- [Parking and garden](#parking-and-garden)

The [card editor](../editor.md) draws all of this for you. Everything on this page goes under `house:`.

## House

| Option | Description |
|---|---|
| `rooms` | List of rooms, described below. Leave it out to build the house from your areas (one floor per Home Assistant floor). |
| `levels` | Floor names: `[{level: 0, name: Downstairs}, {level: 1, name: Upstairs}]` (default: the Home Assistant floor names) |
| `doorways` | `auto` puts a doorway in every wall between two rooms. By default walls stay closed until you add `doors` or `openings`. (The house built from your areas always gets doorways.) |
| `areas` | With automatic rooms: only these area ids |
| `auto_furniture` | Add furniture to every room based on its name, in English, Spanish (*Cocina*, *Baño*, *Dormitorio*…), French (*Cuisine*, *Salle de bain*, *Chambre*…), German (*Küche*, *Bad*, *Schlafzimmer*…), Italian (*Cucina*, *Bagno*, *Camera da letto*…), Dutch (*Keuken*, *Badkamer*, *Slaapkamer*…), Portuguese (*Cozinha*, *Banheiro*, *Quarto*…), Turkish (*Mutfak*, *Banyo*, *Yatak Odası*…) or Arabic (*المطبخ*, *الحمام*, *غرفة النوم*…) |
| `wall_height` | In metres (default 1.35, a cut-away dollhouse height) |
| `walls` | Your own wall segments `[x1, z1, x2, z2, type]`, where type is `w` (wall), `win` (window) or `rail` (glass railing). By default, walls are drawn around the rooms. |
| `extra_walls` | Walls that stand on their own, on top of the room walls: `from: [x, z]`, `to: [x, z]`, `type` (`wall`, `half`, `glass`, `fence` or `trellis`; a fence is 1.2 m high unless `height` says otherwise; a trellis is a square lattice between posts with a top rail, 1.8 m high, in `color`), `height` (m), `bow` (bends the wall into an arc: how many metres its middle moves to one side, negative for the other side), `level`. A plain `[x1, z1, x2, z2]` works too. Doors and openings cut them. |
| `openings` | Gaps in the automatic walls `[x1, z1, x2, z2]`, plus the floor as a 5th item when it isn't the ground floor |
| `open_plan` | Pairs of rooms with no wall between them: `[[kitchen, living_room]]` |
| `windows` | Window segments on the automatic outer walls (`[x1, z1, x2, z2, level, sill, top]`). `sill` (optional) is the height of the bottom of the glass in metres, default 0.75; 0 is a floor-length window. `top` (optional) is where the glass ends, default the top of the wall; a lower top leaves a lintel above the window (card editor: Doors & windows → tap the window → Bottom / Top of the glass) |
| `doors` | Doors: `from: [x, z]`, `to: [x, z]`, `entity` (contact sensor: the door swings open while it is open; without one the door stays shut), `side` (1 / −1: which way it swings), `main`, `level`, `gate: true` (a gate leaf instead of a door; `height`, default 1.25 m; `entity` can be a cover too), `garage: true` (a roller garage door that rolls up while its sensor or cover says open), `style`: `glass` (a framed glass door that swings) or `sliding` (a sliding glass door: two glass panes, the one at `to` slides in front of the one at `from` while it is open; card editor: tap the door → Type), `color` (`"#ffffff"`: the leaf, a glass door's frame, a gate's bars or a garage door's curtain; not set: brown wood, a dark frame, a light grey curtain; card editor: tap the door → Color, with the code to copy onto other doors), `material`: `oak`, `pine`, `walnut`, `dark` (dark wood), `planks` (wood planks), `painted` or `metal` (card editor: tap the door → Material); each has its own color, and `color` gives it another while its grain stays. Light from a lit room shows through a glass door even while it is shut. A door cuts its own gap in the wall; one placed up to 0.4 m off a wall is moved onto it. |
| `door_info` | Names and timeout sensors for doors in the room popup (`entity`, `name`, `timeout`) |
| `lock_badges` | Small 3D badges for locks: `lock`, `x`, `z`, `y`, `axis`, `level`, `name` (shown above the badge; default the lock's name), `label: false` (no name). Tap the name for the lock's details; while the dashboard is edited, its pencil renames the badge (this dashboard only). |
| `furniture` | Furniture anywhere in the house (the same pieces as in rooms) |
| `type: gltf`, `url`, `scale`, `rotation`, `offset`, `mesh_rooms` | Use your own 3D file instead of the drawn walls. See [examples/gltf.yaml](../../examples/gltf.yaml). |

Coordinates are in metres. **x** runs to the east (right) and **z** to the south (down the screen). The plan is
shifted so that it starts at 0.

## Rooms

Each item of `house.rooms`:

```yaml
- area: bedroom               # devices in this area are found automatically
  name: Main Bedroom          # default: the area name
  rects: [[0, 5, 5, 9]]       # one or more [x1, z1, x2, z2] (two that touch make an L, with no wall between them)
  # or an outline, for slanted and curved walls: the corners in order. A third number bends the wall that starts
  # at that corner into an arc (metres its middle bows out of the room; negative: into the room).
  # points: [[0, 5], [5, 5], [5, 9], [1.2, 9], [0, 7.8, 0.7]]   # a cut corner and a curved wall
  # points: [[0, 7, 2], [4, 7, 2]]                              # two bent corners make a round room
  icon: mdi:bed
  floor: carpet               # wood, tile, marble, carpet, stone, grass, asphalt (parking), and for gardens patio,
                              # slabs, gravel, bark, soil, decking
  outdoor: false
  walls: false                # no walls or railing of its own (a garden, a lawn, a yard); its neighbours keep theirs
  garage: building            # a garage with walls and a car in it; `open`: a parking space outside, with no walls
  level: 1                    # the floor (default 0, the ground floor)
  stairs: true                # a flight of stairs, set by the floors: up from the lowest floor, down from the top
                              # one, both ways in between (one up, one down into a stairwell). Or: both, up, down;
                              # false: none. Rooms named "Stairs" get them on their own. With one floor (a flat in a
                              # building) they go both ways. The flight going down shows only through its hole in the
                              # floor, so nothing hangs below the house. Or their shape: { mode, shape: u, turn: left,
                              # rail: glass, open: true } (see `stairs` under Furniture)
  furniture: [...]            # or `false` for none
  # overrides for what was discovered:
  lights: [light.bedroom]
  temperature: sensor.bedroom_temperature
  humidity: sensor.bedroom_humidity
  motion: [binary_sensor.bedroom_motion]
  count: sensor.bedroom_person_count     # "People Detected" in the room's panel: one sensor or a list, no template sensor
                                         # needed. A count (Frigate's person count of a camera or zone, an mmWave
                                         # sensor's target count, a people counter), an on / off person or presence
                                         # sensor (shows Detected / None), or a phone's room sensor (Bermuda, ESPresense:
                                         # its state is the room's name). Not set: the counts found in the area;
                                         # `false` hides it. Counts of the same room are not added up (the highest one
                                         # shows); phones are. Card editor: the room → Devices → Add
  climate: climate.bedroom_ac
  media: media_player.bedroom_tv
  plugs: [switch.bedside_plug]
  exclude_appliances: [Mi Kettle]        # appliances of the area left out of this room's panel, by device name or ID
  appliances: false                      # no Appliances in this room's panel (see Device cards below)
  entities: [cover.bedroom_blinds, script.good_night]   # anything else, under "Other"
                                         # (a cover that can be set to a position gets a slider and a stop button)
                                         # (default: blinds, plain switches, valves… found in the area)
  light_fx: {light.bedroom_led: strip}   # center, pendant (hanging light: over the room's table unless placed),
                                         # spots, strip or tv (tv: glows around the room's TV piece); garden lights:
                                         # pedestal (a short post), wall (a wall lantern) or uplight (set in the ground,
                                         # a beam going up), placed like ceiling lights with light_place
                                         # (a ceiling light that reports a color, rgb_color, glows in it, and the
                                         # floor takes the color of the ceiling and hanging lights; others keep
                                         # the warm glow)
  light_names: {light.bedroom_led: LED Strip}
  names: {script.good_night: Bedtime}    # names for this card only: they replace the entity's name everywhere on
                                         # the dashboard (renaming in the card editor or the popup writes these)
  color_lights: [light.bedroom_led]      # show color swatches
  simple_lights: [light.tv_backlight]    # on/off only
  strip_sides: nes                       # walls that have the LED strip (an outline room: all of its walls)
  strip_mode: walls                      # stop the strip where a wall is missing (doors, openings); default: full side
  strip_runs: {light.bench_led: {from: [1, 4.6], to: [4, 4.6], height: 0.5}}
                                         # a strip along one stretch instead of the walls (behind a sofa, under a bench,
                                         # along a shelf), `height` m up (default 0.9). Card editor: Devices → the strip
                                         # → Runs along → One stretch drawn on the plan, then drag on the plan
  light_place: {light.spots_a: w, light.ceiling: [2, 3], light.spots_b: [[4, 1], [5, 1]]}
                                         # where a light goes: c (middle / whole room / all walls), n, s, e, w (a half;
                                         # a strip: that wall), nw, ne, sw, se (a quarter; a strip: those two walls), or
                                         # exact points in metres: [x, z] for a ceiling light, [[x, z], …] for each spot
                                         # (card editor: "Exact spot(s) on the plan", then tap the plan). Two lights of a
                                         # kind never share a place; one with none gets a free place on its own
  ac: {x: 0.2, z: 6, dx: 1, dz: 0}       # where the AC unit hangs and which way it blows
  anchor: [2.5, 7]                       # label position
  label: false                           # no label on the 3D view (it shows only while the room is selected;
                                         # card editor: room → Label on the 3D view). Labels that overlap a more
                                         # important one (selected, motion, lit, bigger room) fade back on their own
  lights_switch: false                   # with the top-level lights_switch on: no All on / All off button in this
                                         # room's pop-up (or, in edit mode, the eye by Lights in the room)
```

## Furniture

Each piece has a `type` plus a position. `x`, `z` give the centre; `from` and `to` give the corners. Colors are `#hex`.

Any piece can be linked to entities with `entity` (or `entities` for several), plus an optional `name`. A linked
piece can be tapped in the 3D view: its room opens with the piece and its entities at the top. It also gets a small
badge, which shows the entity's icon while it is on or while its room is open. `badge: false` hides the badge.

```yaml
furniture:
  - { type: bed, x: 3, z: 7.8, head: s, entities: [light.bedside_left, light.bedside_right] }
  - { type: lamp, x: 1.6, z: 8.5, entity: light.reading_lamp }
  - { type: fan, x: 3, z: 6.8, entity: fan.bedroom }
  - { type: marker, name: Window sensor, x: 0.3, z: 6, entity: binary_sensor.bedroom_window }
  - { type: box, name: Coffee corner, x: 9.4, z: 1.4, w: 0.8, d: 0.6, h: 0.9, entity: switch.coffee_machine }
```

| type | Options |
|---|---|
| `box` | `x z w d h y color material top_material top roughness metalness opacity emissive`: a cabinet; `material`: `oak`, `pine`, `walnut`, `dark`, `planks`, `painted`, `metal`, `marble`, `granite` or `black_granite` (its color is the material's until you give one); `top_material` / `top`: a top of another material / color |
| `block` | `from to h y color material top_material top`: a counter; materials as for `box`, for example `material: walnut` with `top_material: marble` |
| `rug` | `x z w d color` |
| `table` | `x z w d h top leg top_material material style facing`: `style: wall` is a table fixed to the wall, on one wide leg, with cut corners; it comes out of the wall towards `facing`; `top` and `leg` are colors; `top_material` and `material` (the legs) as for `box` |
| `chair` | `x z face (n/s/e/w) color seat` |
| `sofa` | `from to back (n/s/e/w) color cushion pillow arms (both/start/end/none)` |
| `bed` | `x z width length head (n/s/e/w) frame duvet headboard pillow house_headboard left right threshold`: `left` and `right` are bed sensors, one for each side as you see the bed from its foot: a sleeper shows under the duvet while one is on, see [Who is in bed](#who-is-in-bed) |
| `nightstand` | `x z w d h facing (n/s/e/w: where the drawers look) drawers (1-4) lamp (false hides it) color top handle shade entity plug power charging_w`: a bedside table with a table lamp that glows with its light. With `plug` (a phone charger's smart plug), a phone lies on top while it charges: while the plug draws more than `charging_w` (1.5 W) on `power`. `power` is found from the plug's own device when left out; with no power sensor, plug on means charging. Automatic bedrooms get one each side of the bed. |
| `plant` | `x z size kind y color stems`: `kind` is `pot` (a potted plant, the default), `palm` (a fan palm; `stems` above 1 makes a clump), `banana`, `fern`, `shrub` or `grass` (ornamental grass); `color` tints the leaves; `y` lifts it, and a plant in a raised bed (no `y`) sits on the bed's fill |
| `cylinder`, `ball` | `x z radius h y color` |
| `tv` | `x z w h y facing color entity`: the screen flickers while the player plays; `color`: its frame |
| `charger` | `x z y plug power charging_w color phone_color`: a charging pad; the phone on it shows (and glows) only while it charges, as for `nightstand` |
| `stairs` | `from to axis (x/z) reverse mode (up/down/split) steps motion`: a flight climbs along +x or +z (`axis`); `reverse: true` (or `from` past `to` along the climb) turns it round to climb toward -x or -z. In the card editor, Turn steps it round all four ways. `shape`: `straight` (default), `l`, `u` or `spiral`; for these, `turn` is `right` (default) or `left` as you go up, `rail` is `metal` (default), `glass` or `none`, and `open: true` leaves the steps open below |
| `lamp` | `x z h size color shade entity`: the shade glows in the light's color and brightness |
| `fan` | `x z y radius color blade entity`: a ceiling fan whose blades turn at the fan's speed |
| `marker` | `x z y color entity`: a device with no furniture (a sensor, a plug): a dot that lights up while it is on |
| `blinds` | `from to y h color shade entity`: a blind along a window that rolls down with the cover's position. It covers the window's glass unless you set `y` (its bottom edge) or `h` (its height) |
| `curtain` | `from to y h side inset color rod entity`: curtains on a rod over a window, whose pleated panels slide to the sides as the cover opens (they follow its position). `side`: `both` (two panels, default), `start` or `end` (one panel); `y`: the rod's height above the floor (default: the top of its window; at most the wall height); `h`: the length from the rod down (default: to the floor); `inset`: how far into the room it hangs from the line it is drawn on (default: 5 cm in front of the wall). In the card editor, curtains (and blinds) placed near a window fit it by themselves |
| `vacuum` | `x z color entity`: a dock and a robot that drives around the room while it cleans and goes back after. It follows the real robot when its integration tells where it is: see [Robot vacuums](#robot-vacuums) |
| `car` | `x z facing (n/e/s/w: where its front points) color length width entity parked_state`: a car in a painted bay. With a sensor it is there only while it is parked, and drives in / off when that changes: a binary sensor that is on, a tracker or person at `home`, or a state like `parked` (`parked_state` sets the exact state; in the card editor once a sensor is linked). |
| `ac` | `x z style (wall/cassette/floor) facing (n/e/s/w: where it blows) color y entity`: an AC unit that glows and blows air in its mode's color while its climate entity runs. With no entity it uses its room's. A room with an `ac` piece has no automatic unit; in the editor a wall unit turns to blow away from the wall it is put against. |
| `toilet` | `x z w d facing color seat` |
| `sink` | `x z w d h facing color top entity`: a vanity with a basin, tap and mirror; the mirror glows while its light is on |
| `shower` | `x z w d facing entity`: a tray with glass; steam rises while a switch / water heater is on, or a humidity sensor is above 70 % |
| `bathtub` | `x z w d facing water (false: empty)` |
| `washer` | `x z w d h facing entity`: a front-loader whose drum turns while it runs (a power sensor above 5 W, minutes left, or a running / on state) |
| `fridge` | `x z w d h facing style color entity`: `style` is `bottom` (freezer below, the default), `top` (freezer on top), `side` (side by side) or `single` (one door). Its door opens while a linked door sensor is on |
| `freezer` | `x z w d h facing style color entity`: `style` is `upright` (default) or `chest`; its door or lid opens with a door sensor, as for `fridge` |
| `oven` | `x z w d h y facing style hob color entity`: a `range` (an oven with a hob on top, the default) or a `built-in` oven; the window and hob glow while it runs. A range in a counter takes the counter's height |
| `cooktop` | `x z w d y facing hob color entity`: `hob` is `induction` (glass, the default) or `gas`; the zones or flames light up while it runs |
| `hood` | `x z w d y facing style color entity`: an extractor hood, `chimney` (default) or `slim`: steam rises to it while its fan or switch is on, and its light glows (with its `light` entity, when one is linked) |
| `dishwasher` | `x z w d h facing color entity`: its display and a spot on the floor light up while it runs |
| `dryer` | `x z w d h y facing color entity`: its drum turns while it runs; put over a washing machine, it stands on it |
| `airfryer` | `x z w d h y facing color entity`: its display glows while it runs |
| `coffee` | `x z w d h y facing style color entity`: an `espresso` machine (default) or a filter coffee maker (`drip`); steam while it runs |
| `kettle` | `x z h y color entity`: a lit ring and steam while it heats |
| `fireplace` | `x z w d h y facing style fuel color top lit entity`: `style` is `mantel` (a mantelpiece, the default; `top` is its shelf's color), `linear` (wide and modern, on the wall) or `stove`; `fuel` is `logs`, `crystals` or `stones`. Its flames and the light they throw follow its device's settings, see [Fireplaces](#fireplaces). `lit: true`: burns all the time, for a real fire with nothing to link |
| `towel` | `x z w y facing color entity`: a towel warmer whose rails glow warm while it is on |
| `radiator` | `x z w d h facing color entity`: warms from white to coral as its valve opens (a valve position, or a thermostat that heats) |
| `thermostat` | `x z y facing color entity`: a round thermostat on the wall with the target on its face and a ring in the color of what it does |
| `speaker` | `x z w d h y facing style color entity`: `style` is `tower` (floor-standing, the default) or `smart` (a small one, for a table); its cones and sound rings move with the volume while it plays |
| `purifier` | `x z w d h color entity`: its ring shows the air in green, amber or red, and air rises from it while it runs |
| `humidifier`, `dehumidifier` | `x z w d h y color entity` (a dehumidifier has a `facing`): mist, or drops, while it runs, and the water in its tank |
| `extractor` | `x z y facing style color entity`: an extractor fan in the `wall` (default) or the `ceiling`; draws the air (and the steam) in while it runs, and blows it out on the other side: outside, for a fan in an outside wall (its vent shows there), or above, for one in the ceiling |
| `ventilation` | `x z w d h y facing color entity`: a heat recovery unit; its two fans and the air through it move at its speed |
| `pedestal`, `wallfan` | `x z h y facing color entity`: a fan on a stand or on the wall; its blades turn at its speed and its head swings while it oscillates |
| `desk` | `x z w d h facing monitor color entity`: a standing desk whose top is at its real height (a height sensor, a number or a cover). What stands on it goes up and down with it; `monitor: false`: no screen. `h`: its height with nothing linked |
| `pc`, `minipc` | `x z w d h y facing color entity`: lit while it is on; a PC's fans turn faster with its load. A PC in the room lights the desk's screen |
| `printer` | `x z w d h y facing color entity`: a 3D printer whose print grows with its progress |
| `aquarium` | `x z w d h y facing color entity`: lit in its light's color, with fish, and bubbles while its pump runs; the fish come up when they are fed |
| `tree` | `x z size color trunk` |
| `hedge` | `from to h color` |
| `pool` | `from to color` |
| `sprinkler` | `x z radius color entity`: sprays water in 3D while its valve or switch is on |
| `path` | `from to` (or `x z w d`) `surface h`: a path, paving or a patio, a thin slab of its `surface`: `patio`, `slabs`, `stone`, `gravel`, `bark`, `soil`, `decking` or `grass` |
| `planter` | `from to` (or `x z w d`) `h edge fill color`: a raised bed, a timber border (`color`, `edge` thick) round a bed of `fill` (a surface, default bark), `h` high (0.45 m). Plants and garden lights in it sit on top |
| `bench` | `from to` (or `x z w d`) `h back (n/s/e/w/none) back_h color`: a built-in timber bench with slats, its back on the `back` side |
| `picnic` | `from to` (or `x z w d`) `color`: a picnic table with a bench along each long side |
| `shed` | `from to` (or `x z w d`) `h facing (n/s/e/w: the door's side) color roof door`: a timber garden shed with an overhanging roof |
| `bbq` | `x z color`: a kettle barbecue on a stand |
| all types | `entity` / `entities`, `name`, `badge` |

`facing` is the side a piece's front looks to; `w` and `d` are its size along x and z. In the editor, a toilet, sink, washer…
placed near a wall sits flat against it and turns to face into the room. Automatic bathrooms get a toilet, a sink and a
bathtub (or a shower when the room is small); laundries get a washing machine and a dryer.

An appliance **runs** while a linked plug or switch is on, a power sensor reads above 5 W (or 0.005 kW; not while the plug it is linked to first is off), a sensor counts
minutes left, or a status sensor says so (`running`, `Run`, `heating`, `brewing`…). Other readings (°C, %, kWh) show in its popup and change
nothing in 3D. A cooktop, air fryer, coffee machine or kettle with no `y` sits on the counter, table or low appliance under it.

```yaml
furniture:
  - { type: block, x: 2, z: 0.4, w: 3.6, d: 0.6, h: 0.9 }
  - { type: oven, x: 2, z: 0.4, facing: s, hob: gas, entity: sensor.oven_operation_state }
  - { type: hood, x: 2, z: 0.35, facing: s, entities: [fan.hood, light.hood] }
  - { type: dishwasher, x: 1.3, z: 0.4, facing: s, entity: sensor.dishwasher_power }
  - { type: kettle, x: 0.5, z: 0.4, entity: switch.kettle }
  - { type: fridge, x: 4.2, z: 0.45, facing: s, style: side, w: 0.9, entities: [binary_sensor.fridge_door, sensor.fridge_temperature] }
```

### Fireplaces

Link any one entity of the fireplace (its switch, its thermostat…): the card follows its whole device. With nothing linked, it
follows the only fireplace found in the room's area. In 3D and on its card:

| Setting in Home Assistant | What you see |
| --- | --- |
| on / off (a switch, a flame sensor, a stove's status, a thermostat that heats) | the fire is lit or out; a stove lighting up burns low |
| flame height, level or power (a number or a list) | the height of the flames, and how far their light reaches |
| flame color (a list, or a color light) | the color of the flames and of the light on the room; two colors burn side by side, *multi* goes round |
| flame speed, flame brightness | how fast they move and flicker, how bright they are |
| front burner | the front row of flames |
| ember / fuel bed (a light, a color, a level) | the glow under the flames; with none of its own, it glows with them |
| the light (overhead light, downlight, lights) | the lamp in its top, with its color and brightness |
| pilot light | a small blue flame while the fire is out |

A tap opens its own card: the same fire, then on / off, flame height, speed, brightness and color, front burner, pilot, embers, light,
thermostat, fan, the time it goes out, problems, and whatever else its integration gives. Lighting it (or its thermostat) asks for a
second tap; putting it out takes one.

Recognised by themselves: IntelliFire (also Quadra-Fire, Monessen, Vermont Castings), Proflame 2, Escea, Flame Connect (Dimplex, Faber),
Planika, and pellet and wood stoves (Palazzetti, Fumis, Ecoforest, Hase). Others are recognised by a flame setting (height, level, speed,
color), or by their name when they can heat. A smart plug, or a color light put in a fireplace, works too: link it to the piece.

```yaml
furniture:
  - { type: fireplace, x: 2, z: 0.3, facing: s, entity: switch.living_room_fireplace_flame }
  - { type: fireplace, x: 5, z: 0.2, facing: s, style: linear, fuel: crystals, entity: light.fireplace_flame }
  - { type: fireplace, x: 8, z: 0.3, facing: s, style: stove, color: '#7f1d1d', lit: true }
```

### Heating, air, fans, speakers, computers

These pieces follow their device in 3D, and a tap opens its card. Link any one entity of the device: the card reads the rest. With nothing linked,
a thermostat or a radiator takes the room's thermostat and a speaker the room's player; the others follow the only device of their kind in the room's area.

| Piece | Link | On its card |
| --- | --- | --- |
| Thermostat | its climate entity | a dial to drag (or − and +), heat below / cool above for a two-temperature mode, the mode, preset and fan, and the radiators of the room |
| Radiator | its valve (climate or a number), its valve position, or a plug | how far the valve is open, the target, the battery |
| Speaker | its media player | play, pause, next, volume, source |
| Air purifier, humidifier, dehumidifier | its fan or humidifier | speed or target humidity, mode, the air, the tank and the filter |
| Extractor, ventilation unit | its fan (or a plug) | speed, mode; the temperatures outside and coming in, CO₂, the filter |
| Pedestal and wall fan | its fan (or a plug) | speed, mode, swing |
| Standing desk | its height number, sensor or cover | Sit, Stand, its presets and the height |
| PC, mini PC | what says it is on (a switch, a connectivity sensor, a tracker) | processor, graphics, memory, disk, temperature; Wake, Sleep, Restart, Shut down (the last two ask for a second tap) |
| 3D printer | its progress or status | progress, time left, layer, temperatures, light, Pause, Resume and Stop (Stop asks for a second tap) |
| Aquarium | its light | light and color, pump, heater, water readings, Feed |

A device whose integration gives little still works: a fan on a smart plug turns while the plug is on, whatever power it draws, and a piece shows only what there is.

### Who is in bed

Give a bed its sensors: `left` and `right`, as you look at it from its foot, or link one sensor for the whole bed. A binary sensor counts while it is on;
a number (a pressure mat) while it is above `threshold` (0). A sleeper shows on that side, and the bed's card says since when.

```yaml
furniture:
  - { type: bed, x: 3, z: 1.2, width: 1.8, head: n, left: binary_sensor.bed_left, right: sensor.bed_right_pressure, threshold: 20 }
  - { type: radiator, x: 1.5, z: 3.9, w: 1.4, facing: n, entity: climate.bedroom_trv }
  - { type: desk, x: 4.5, z: 0.5, w: 1.6, facing: s, entity: number.desk_height }
  - { type: stairs, from: [6, 0], to: [8, 3], axis: z, shape: u, turn: left, rail: glass }
```

### Device cards

An appliance has its own card: tap it in 3D, or its row under **Appliances** in the room's panel. The card is filled from what
the brand's integration gives Home Assistant, so it differs from one appliance to the next:

- what it is doing, the program and phase, the time left, when it is done and how far it is;
- open doors and anything that needs attention (salt, rinse aid, an empty water tank, a filter to change, a fault);
- temperatures, with − and + where they can be set (each compartment of a fridge);
- the program, Start, Pause and Stop (Start and Stop ask for a second tap; Pause and Resume act at once), and its options;
- energy, water, counters and care, then every other detail.

Refrigerators, freezers, wine coolers, dishwashers, washing machines, dryers, ovens, microwaves, cooktops, hoods, air fryers,
multicookers, coffee machines, kettles, robot vacuums, air purifiers, humidifiers, dehumidifiers and [fireplaces](#fireplaces) are recognised (and [the pieces above](#heating-air-fans-speakers-computers)). Known by
their integration: Samsung SmartThings, Home Connect (Bosch, Siemens, Neff, Gaggenau), LG ThinQ, Miele, Electrolux / AEG,
Whirlpool, VeSync (Cosori), Midea, Liebherr, La Marzocco, Tuya and Matter, and from HACS GE Home and Haier hOn. Others (Xiaomi, Dreo…) are read from the
names and readings of their entities. [Every device and its brands](../../README.md#devices-and-brands). Which buttons there are depends on the integration and on the appliance: many only start from a
distance once *remote start* is switched on at the appliance.

- An appliance piece with no entity follows the only device of its kind in the room's area. With none or several, link it yourself:
  any one entity of the device is enough for its card.
- Two ovens or two baskets in one appliance: the card's state, program, time left and buttons are those of the busy one; each one's
  temperature is listed, and the rest of the other one is under the details.
- An appliance on a smart plug shows the plug's switch, power and energy: link the piece to the plug.
- An appliance's own thermometer, thermostat, fan, door and lamp are no longer taken for the room's (a hood's light still is). To
  have one there, add it to the room yourself.
- To take one out of a room's panel, use its ✕ in the card editor (the room's **Devices**), or list it in the room's
  `exclude_appliances` (device name or ID). A furniture piece with no entity no longer follows it; an appliance that a piece is
  linked to keeps its row. `appliances: false` in a room hides all its Appliances rows. `device_cards: false` at the top level (card editor: **Look & access**)
  switches the cards off: a tap opens the room as before.

### Move furniture in 3D

While the dashboard is in edit mode, admins get a **move** button on the 3D view. Turn it on and drag pieces across the floor.
While the card editor is open, each move goes through it (with undo). Otherwise it is saved straight into the
dashboard. Pieces from the automatic set can be moved once their room has its own furniture (card editor → Furniture).

### Icons

Switches, fans, plugs, modes, scripts and phone buttons get an icon that suits their name (a fan, a water heater,
a guest mode…), in English or Arabic; a fan's icon turns while it is on. `smart_icons: false` (Look & access → *Automatic icons*
off) uses the icons set in Home Assistant instead. An icon you set in the card always wins.


### Robot vacuums

- **Where it is.** With a map entity that has `vacuum_position` and `rooms` (as the vacuum map integrations give), the robot moves to
  its real spot. The map is lined up with your house by itself, from three or more rooms with the same name on both. With fewer, or with
  only a *current room* sensor, it drives around the room it is in. With neither, it cleans the room it is placed in, as before. A map
  or room entity on another device: add it to the piece's `entities`, after the vacuum.
- **Clean this room.** A room's pop-up has this button when a vacuum on its floor supports Home Assistant's *Clean area* action
  (`vacuum.clean_area`; match your areas to the vacuum's rooms in the vacuum's own settings in Home Assistant first). A second tap sends it.

## Parking and garden

- **Parking**: a room named Garage, Parking, Carport or Driveway gets an asphalt floor (or pick *Parking (asphalt)*
  as its floor). Outdoors on the ground floor it has a low kerb around it instead of a railing; `walls: false` leaves the kerb out. Add a **Car** in the card editor (Furniture), pick its color, and link the sensor that says the car
  is home: an occupancy or presence binary sensor from a camera, a `device_tracker` of the car, or a template sensor.
- **Garden**: draw a room for it, tick *Outdoor* and pick the *Grass* floor (rooms named Garden or Yard do this on
  their own). Add trees, hedges, a pool, plants and **sprinklers** in the card editor, and paths and patios (*Path /
  paving*, with its surface), raised beds, a bench, a picnic table, a shed and a BBQ: an outdoor room's Furniture step lists
  them first. Fences and trellis fences are separate walls (Shape → Draw with: Separate walls). Link each sprinkler to its
  irrigation valve or switch: it sprays water in 3D while the valve is open. The valves, their schedule and the water
  tank are on the **Water & Garden** tab (Tabs & panels → Irrigation and Water in the card editor).
