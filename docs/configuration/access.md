[Sweet Home](../../README.md) › [Configuration](README.md) › Access and kiosk mode

# Access and kiosk mode

- [View only](#view-only): let people look without controlling
- [Hidden tabs and cards](#hidden-tabs-and-cards): a simpler dashboard for some people
- [Kiosk mode](#kiosk-mode): hide Home Assistant's own bars on a wall tablet

## View only

Let family members, guests or a wall tablet see everything while only some controls work. Choose who with `view_only`, then
lock whole tabs, whole cards or single devices. Locked tabs and cards still open and show everything; their controls need the
PIN (or, without one, just say "View only"). Set it up in the card editor: Look & access → Access.

```yaml
view_only: non_admins                    # or a list of people
view_lock_tabs: [security, climate]
view_lock_cards: [mserver]
view_lock_entities: [switch.water_heater]
view_allow_entities: [light.hallway]     # works even inside a locked tab or card
view_pin: "2468"
```

| Option | Description |
|---|---|
| `view_only` | Who can look but not control: `non_admins` (everyone who is not an admin) or a list of people (their Home Assistant user names or ids). Card editor: Look & access → View only. A "View only" chip shows in the header; a long press shows the device's details without its controls. Admins always control everything (unless named in the list); editing the dashboard does not lift the lock. |
| `view_lock_tabs` | Tabs where nothing can be controlled without the PIN, e.g. `[security, energy]` |
| `view_lock_cards` | Cards where nothing can be controlled without the PIN: the names of [`card_order`](README.md#header-and-tab-bar), `stage` for the 3D house and its rooms, and `playback` for the cameras' recordings (Playback and the door clips; the live view stays). With no PIN set, locked recordings are not shown at all |
| `view_lock_entities` | Single devices locked on every tab and card |
| `view_allow_entities` | Devices they can always control, even in a locked tab or card |
| `view_pin` | A PIN (digits) that unlocks everything else: touching a control they may not use shows a PIN pad. Once the PIN is right, the controls stay unlocked until nobody has touched the card for `view_pin_seconds` (default 30), and the PIN pad closes by itself after `view_pin_close_seconds` (default 15) without a key. Five wrong PINs in a row wait 30 s. Without a PIN, such controls just say "View only". **Not a password:** the dashboard's settings (with the PIN) can be read by any signed-in user, and Home Assistant still lets them control their devices from its app or other dashboards (it has no per-device permissions). |
| `view_allow` | **Older setting**, still read from YAML; the card editor removes it when it opens. Use the locks above instead. What they can still control, by kind: `lights`, `switches`, `climate`, `media`, `covers`, `locks`, `alarm`, `scenes`, `buttons`, `playback` (the cameras' recordings), `gates` (the Security tab's gates and garage doors, the gate relay, the cameras' door relays), `car` (everything on the Car tab), `water` (the water pumps and irrigation zones), `vacuums` (vacuums and lawn mowers), `calendar` (calendar events and to-do items), `selectors` (drop-down lists, numbers, text and date helpers), `other` (everything else), `system` (restart, updates, reboots, Zigbee scan). Gates, car and water need their own kind: allowing `switches`, `locks`, `covers` or `climate` does not unlock them. |

**Which rule wins**, the most specific first: `view_allow_entities`, then `view_lock_entities`, then `view_lock_cards`, then
`view_lock_tabs`. Anything no rule names can be controlled.

## Hidden tabs and cards

`hide_tabs` leaves tabs out for everyone who is not an admin, or for named people (user name or id). Their own list replaces the
one for everyone. Home always shows. Card editor: Look & access → Access → Hide tabs and cards from.

```yaml
hide_tabs:
  non_admins: [energy, system]
  Kids: [energy, system, car, security]
```

`hide_cards` hides single cards the same way, by the names of [`card_order`](README.md#header-and-tab-bar), or `playback` for the cameras'
recordings. A tab with no card left is hidden too. The 3D house always shows.

```yaml
hide_cards:
  non_admins: [cams, ehist, lab]
```

A plain list (`hide_tabs: [energy, system]`) is for everyone who is not an admin. This tidies the dashboard; it locks nothing. To
stop people from controlling devices here, use [View only](#view-only).

## Kiosk mode

`kiosk` hides Home Assistant's own top bar (the header) and/or its sidebar, so a wall tablet shows the card alone.
No plugin is needed. Each person gets `none`, `header`, `sidebar` or `both`:

```yaml
kiosk:
  admins: none          # admins (default: none, they see everything)
  others: both          # everyone who is not an admin (default: both)
  users:                # people with their own setting (user name or id); beats admins / others
    Kitchen tablet: both
    Guest: header
  devices: [tablet]     # only on these: phone, tablet, pc (default: all)
  entity: input_boolean.kiosk   # only while this is on (default: always)
  tile: true            # show the entity in the Modes card, for admins (default: true; input_boolean / switch)
```

Short forms: `kiosk: true` (everyone, both bars), `kiosk: non_admins` (everyone but the admins, both bars),
`kiosk: header` / `kiosk: sidebar` (everyone, that bar).

What decides, first rule first:

| Situation | Bars |
|---|---|
| The dashboard is being edited, or the card editor is open | Always shown |
| The address ends with `?disable_km` (or `?kiosk=off`) | Shown, for that page load: the way back for an admin |
| The [kiosk-mode](https://github.com/NemesisRE/kiosk-mode) plugin is installed **and** the dashboard's raw configuration has a `kiosk_mode:` block | The plugin's block decides; the card hides nothing itself (the raw YAML wins over the card's settings) |
| The title of the 3D view was held (half a second) | Shown for a minute: admins at once, anyone else after the View only PIN (`view_pin`); with no PIN, not at all |
| The address has `?kiosk`, `?hide_header` or `?hide_sidebar` | Hidden as asked, for everyone (even with no `kiosk` setting) |
| `entity` is set and off, or the device is not in `devices` | Shown |
| The person is in `users` | Their own setting |
| Admin / everyone else | `admins` / `others` |

The card editor (Look & access → Kiosk mode) says whether the kiosk-mode plugin is installed and who decides. People given
different settings in YAML are kept as written; the editor then shows the rest of the fields only.
Kiosk mode applies on the views that show the card: open another view or dashboard and the bars come back.

In the Home Assistant app on a phone, the card then reaches up behind the phone's status bar: its icons (clock, Wi-Fi,
battery) turn dark or white to suit the card's theme, and Home Assistant's own colors are back when you leave the view.

**Don't lock yourself out.** When `entity` is an `input_boolean` or a `switch`, admins get it as a **Kiosk mode** tile in
the Modes card on the Home tab: one tap brings the bars back, the next hides them again. Nobody else sees the tile,
so it is no way out for them (`tile: false` removes it). In the card editor, **Create a Kiosk mode helper** makes
that `input_boolean` (switched on, so nothing changes until you turn it off) and picks it. When admins are hidden
too, the editor warns that on the Home Assistant app there is no address bar for `?disable_km`, and names the ways back.
