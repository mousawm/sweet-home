[Sweet Home](../README.md) › Setup and card editor

# Setup and card editor

Everything here is done with taps and drags, with no YAML.

- [Add the dashboard](#from-add-dashboard-recommended)
- [Edit it](#edit-it)
- [Use it as a card](#as-a-card-on-any-dashboard)
- [Only the 3D view](#only-the-3d-view-sweet-home-3d)
- [Gestures](#gestures)

## From "Add dashboard" (recommended)

Once Sweet Home is installed, it is listed with the other community dashboards:

1. Go to **Settings → Dashboards → Add dashboard**.
2. Under **Community dashboards**, pick **Sweet Home**. Its description reads *"Your home as an interactive 3D model, with
   tabs for security, climate, energy, media and more. Built from your areas."*
3. Give the dashboard a name and an icon, then open it from the sidebar.

The dashboard builds itself from your Home Assistant **areas**. Each area becomes a room with its lights, sensors, doors
and climate devices. The tabs show what Home Assistant has for them: alarm, locks, cameras, energy, media and so on.
It shows the whole house full screen.

Not listed? Reload the browser after installing (on the phone app: ⋮ → Reload resources), and check that you have
version 0.1.1 or newer.

## Edit it

The dashboard is generated for you until you take control of it:

1. Open the dashboard and click the **pencil** (or **⋮ → Edit dashboard**) at the top right.
2. Choose **Take control**. The dashboard becomes a normal one with a single Sweet Home card.
3. Click **Edit** at the left end of the bar under the card. The ⋮ at its right end only has move, copy and delete.
4. The Sweet Home editor opens with three steps:
   1. **Rooms**: a floor plan with four modes. A setup guide walks you through them the first time; once you have
      rooms it shrinks to one line (how many of its 4 steps are done, the next one and its button, and **Guide** to open
      the whole list). One toolbar row holds the floors (with how many rooms each has, and **+ Floor**), Undo, Redo and
      the grid size. Each room is a card that shows its status under its name (shape, devices, furniture, or what needs
      a look in amber, such as *No shape yet* or *1 thing to check*); tap one to select it.
      **Room by room** (in the setup guide, or on the **Add room** card) goes through your Home Assistant
      areas one at a time. For each, pick a shape (rectangle, L, T, U, cut corner, bay, curved, round), a size (a
      starting size comes from the room's name) and where it goes (right of / below / left of / above a room already
      on the map; a dashed preview shows the spot). **Add to the map** or **Skip**; **Add a room that isn't an area**
      for anything else; **Finish** whenever you like.
      - **Shape**: add rooms (or all your areas at once), link them to areas, and draw them by dragging on a grid. Drag
        a rectangle to move it and its corner dots to resize it. Draw more than one rectangle for an L-shaped room.
        Under the plan, the selected room's panel shows its name, area, floor and size, with **Duplicate** and
        **Delete** (it asks first; Undo brings it back). It holds every setting of the room: **Draw with**
        (room shape, draw walls, separate walls), the ready-made shapes, the Home Assistant area, name and icon, the
        **Floor surface** as swatches (automatic, wood, tiles, marble, carpet, stone, grass, asphalt), **Outdoor** (a
        switch), **Stairs** (Auto: only a room named Stairs; Yes: up or down by the floors; Up; Down; Both; None) and,
        with more than one floor, which **Floor** it is on.
        - **Garage**: *Building* (walls and a roller door that rolls up in 3D while its sensor or cover says open) or *Open*
          (a parking space outside, with no walls). Each gets its car. **Add a garage** puts a ready one on the plan.
        - **Walls** off: the room has no walls or railing of its own (a garden, a lawn, a yard). **Add a garden** puts a ready
          garden along the front of the house, with a tree, a hedge and a table.
        - **Ready-made shapes**: rectangle, L, T, U, cut corner, bay window, curved wall and round. Tap one to give the
          room that shape in the space it takes now. **Turn** and **Mirror** change which way it faces.
        - **Edit corners** gives a room free corners. Drag a corner to move it, which slants the walls next to it. Drag
          the square in the middle of a wall to bend it into a curve, or tap the square to add a corner there.
        - **Draw walls**: tap each corner of the room in turn and its walls follow; tap the first corner again (or
          **Done**) to close it. **Straight walls** keeps every wall at a multiple of 45°; turn it off to draw at any angle.
          **Remove last corner** (or Backspace) steps back.
        - **Rotate**: **Turn** (a quarter), **15°** either way, or type any angle. A room drawn with rectangles gets free
          corners first. In the room-by-room guide, **Turn** turns the ready-made shape before it is added.
        - **Separate walls**: drag on the plan to draw a wall that stands on its own, in any direction. Use it for a
          partition, a kitchen half wall, a glass screen, a garden fence or a curved garden wall. Tap one to set its kind
          (wall, half wall, glass, fence or trellis fence), height and bend, or drag it to move it. Doors, gates and openings cut
          separate walls too.
      - **Devices**: what each room shows in its popup. Devices in the room's area are found on their own. Remove
        what you don't want (appliances too: ✕, and *Back to what the area has* undoes it), add other devices from the area, or add any entity. Edit a name to rename the entity on this
        dashboard (Home Assistant is not changed). Set how each light is drawn (ceiling
        light, spots, LED strip, TV backlight), with or without colors. For an LED strip, pick the walls it runs along and
        whether it stops where a wall is missing. A list shows devices that are in no room yet.
      - **Furniture**: find a piece by name with the search box (other words work too: *fridge*, *couch*, *hob*), or in
        its group: Furniture, Kitchen & appliances, Bathroom & laundry, Heating & air, Lights & devices, Garden & car. A room starts on its own
        group. Pick the piece, then tap the plan to place it. Small appliances (a kettle, a coffee machine, a cooktop) put on a
        counter stand on it, and a dryer put over a washing machine stands on top of it. Drag to move, use the corner dot to resize, and
        **Turn** to rotate. Link a piece to one or more entities, such as a lamp to its light or a bed to the bedside
        lights, so it can be tapped in the 3D view. **Suggest furniture** fills a room from its name
        (a kitchen with its appliances). An appliance follows the only device of its kind in the room's area by itself.
        Two sofas (or two counters) placed at a right angle with their ends overlapping become one L-shaped corner sofa
        (or corner counter; worktops at the same height join too). Pieces made of several parts have a color for each:
        a sofa's frame and back, seat cushions and pillows; a bed's duvet, frame, headboard and pillows; a table's top and
        legs; a chair's frame and seat. A piece moved or placed within 35 cm of a wall goes flat against it. Resizing
        changes only the side you drag; the other keeps its exact size.
      - **Doors & windows**: rooms are closed by walls until you add a way through. Drag along a wall to add a door
        (pick its contact sensor to make it swing open in 3D), a window, an open passage or a **gate** (a gate leaf
        with bars, about fence height: drag it along a fence or an outer wall; pick its sensor or cover to make it swing
        open). Tap to add a lock badge. Drag any of them to move it; tap one to type its exact **width** in metres (a door
        or gate keeps its hinge end, a window or passage keeps its middle). On a slanted wall the door follows the wall; on a curved wall a door or passage runs from point to point of the curve. They work on every wall: inner and outer walls, outdoor railings, and separate walls.

      **Trace a photo of your floor plan** (Shape, under the plan): pick a photo or scan, tap both ends of a wall you know, type its
      length, and draw the rooms over it. One photo per floor. It stays in this browser: it is not uploaded, nor part of the dashboard.

      **Floors**: tabs above the plan switch floors, and **Add floor** adds one. Other floors show as dashed outlines
      so you can line them up. Areas on a Home Assistant floor are added to that floor.

      **Undo / Redo** (Ctrl+Z / Ctrl+Shift+Z) cover every change. *Things to check* lists entities that weren't found,
      rooms without a shape and devices that are in another room's area.
   2. **Tabs & panels**: one group per tab, in the order of the tab bar. **↑ / ↓** on a tab moves it, and each panel sits
      under the tab it shows on, with a badge for what Home Assistant has for it (*Found*, *Nothing found*, *Automatic* or
      *Off*). Turn panels on or off and pick their entities. A tab with several cards has a **Card order** box (cards that don't show are marked *Not shown*). While this step is open, the preview folds its 3D view away so the cards show, and opens the tab you change. **Modes**
      (under Home) adds one-tap buttons to the Home tab (guests, holiday, scenes, scripts). **Your own cards** adds any Home Assistant card to any tab, in this card's look. The search box finds a panel by name.
   3. **Look & access**: the settings in sections that fold, each showing what it is set to: **General** (title, weather,
      language, appearance, Christmas), **Header & tab bar** (start tab, tab labels and counters, header chips), **3D house**
      (wall height, automatic furniture, view modes, graphics, start view and floor per device, or a 3D file), **Safety alerts** (smoke, gas
      and water leak sensors), **Access** (hidden tabs, View only,
      PIN, kiosk mode), **Names on this dashboard** and **Advanced** (automatic icons, **Hide the "tap a room" tip**,
      Home Assistant Repairs). The search box opens the section that holds a setting (try "PIN" or "wall").
      **Names on this dashboard** lists every entity renamed here (in a room or on a panel). Change or clear a name,
      or rename any other entity.
   **Simple view** (the button at the top of steps 2 and 3) shows only the main settings and the panels with something to show; a setting
   you changed always shows, and the search finds the rest. A new card starts with it. **Show all settings** brings everything back.
5. Click **Save**, then **Done**.

Everything the editor doesn't cover can be added in YAML (**Show code editor**, or the dashboard's **⋮ → Raw
configuration editor**), and the editor keeps it. See [YAML configuration](configuration/README.md).

## As a card on any dashboard

You can also add the card yourself: **Edit dashboard → Add card → Sweet Home**, or in YAML:

```yaml
type: custom:sweet-home-card
```

It is built to fill the screen, so put it in a view with the **Panel** layout (view settings → View type → Panel).

## Only the 3D view: Sweet Home 3D

To place the 3D house among your other cards, add **Sweet Home 3D** (**Add card → Sweet Home 3D**), or in YAML:

```yaml
type: custom:sweet-home-3d-card
house: { ... }   # the same house settings as the full card (copy them across)
height: 420      # optional, in pixels; in a Sections view the card's size is used instead
room: kitchen    # optional: zoom on one room (its area, id or name)
```

It shows the 3D view with its own controls (Lights / Climate / Presence, floor plan / 3D, auto-rotate, floors), and no
tabs or panels. Tapping a room opens its controls as a pop-up over the dashboard (lights, dimmers, climate, plugs);
tap beside it, swipe it down or press Escape to close it. In a Sections view it can be resized like any other card.
Its editor has the Rooms and Look steps of the full card. `default_view` and `default_floor` work the same way, so one
card per floor is possible.

**Room zoom.** With `room` (Look & access → *Zoom on one room*), the card opens framed on that room, on its floor, with no floor
buttons. That works in 3D and in the floor plan. Tapping another room still opens it; closing its pop-up, or tapping
the 3D / floor plan buttons, comes back to your room. One card per room, such as a *Kitchen* card on the kitchen tablet, is
possible.

Each 3D view uses the device's graphics. One or two on a dashboard is fine; it pauses while it is off screen.

## Gestures

| Gesture | Action |
|---|---|
| Tap | The button's action: toggle, open, select |
| Double tap | More-info of the second entity, for example the power sensor of a switch |
| Long press | More-info of the button's own entity |
| Swipe sideways | Next or previous tab |
| 3D view | Drag to rotate, two fingers or right-drag to pan, pinch or wheel to zoom, tap a room to open it |
| 3D furniture | Tap a linked piece (or its badge) to open its room with the piece at the top; an appliance opens [its own card](configuration/house.md#device-cards) |
| Floors | The floor buttons on the 3D view switch floors; opening a room on another floor switches to it |
| Hold the 3D view's title | Kiosk mode: Home Assistant's top bar and sidebar come back for a minute (admins; anyone else needs the View only PIN) |
| Rename | While the dashboard is in edit mode (admins): the pencil in a room's popup renames its devices, and the pencil next to each panel's title (At a glance, Security, Climate, Energy, Water, Media, System…) renames what that panel shows. An entity has one name on the dashboard: one given here shows in the editor's name fields and on every card, and the other way round. Names apply on this dashboard only (Done saves; Home Assistant is not changed) |
| Reorder | While the dashboard is in edit mode (admins): the ⇅ button in a room's popup shows each section's rows (Lights, Entrance, Plugs, Devices, Sensors, Other): drag a row by its grip or use ▲ ▼; ✓ saves the order on this dashboard: in the room's `order` (a list of entity IDs), or for rooms found from areas in the card's `room_order: {<room id>: [...]}`. Rows not in the list keep their usual place after the listed ones |

Locks, gate relays and other risky switches need a second tap to confirm.
