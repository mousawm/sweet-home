## 🚗 v0.6.78: new Car tab, Music card, Christmas decorations 🎄

Thanks for all the feedback so far! **v0.6.78** is out on HACS, and it's the biggest update yet. Here's what's new.

---

### 🚗 New Car tab

Pick your car's device in the card editor and Sweet Home finds the rest on it (Tesla, BMW, Kia/Hyundai, VW and others).

👉 [drag 02-car-tab.jpg here]

- **A top-down picture of your actual car.** There are about 75 models to choose from, or it guesses the model from the device. It's drawn in your car's colour.
- **Tyre pressures** at each wheel (a low one turns amber), plus lock, open doors and boot.
- **Battery and range** as a segmented bar. Hybrid, petrol and diesel cars get a fuel bar too.
- **Health chips:** 12V battery, next service and software updates.
- **One-tap actions:** Unlock, A/C, Flash, Horn, Find car, Windows, Boot / Frunk, Charge port.
- **Charging card:** Start / Stop charging, and sliders for the charge limit and charging current.
- **Since last charge:** battery used, distance driven and consumption.

Each card has its own on/off switch under *Panels → Car*.

#### Climate & comfort

Tap **A/C** to set the cabin target and turn on the A/C, defrost and the steering-wheel heating. Each seat heater or vent steps **off → low → high** with one tap, and the cabin picture lights up the seats that are on.

👉 [drag 03-climate-comfort.png here]

---

### 🎵 Music card (Media tab)

This works with any Home Assistant music player: Music Assistant, Sonos, Cast, HomePod and others. It shows what's playing with the cover art, and has seek, previous / play / next, shuffle, repeat, volume and source, plus **Browse library** to pick something new.

👉 [drag 04-music.png here]

---

### 🎄 Christmas decorations

They're **on by default from 1 December to 6 January**. You get garlands, fairy lights and snow on the cards, a Santa hat on the last person's photo, and the Energy flow lines as strings of bulbs. On the 3D house there are string lights along the outside walls and a decorated tree in the living room.

👉 [drag 01-christmas.jpg here]

To turn them off, go to *edit the card → Look → Christmas decorations → Off*. You can also set them to "always on" if you want to keep them 😄

---

### ⇅ Reorder rows in a room

In edit mode, the room popup has a new **Reorder** button. Drag the rows by their grip, or use ▲ ▼, then tap ✓ to save the order for that dashboard.

👉 [drag 05-reorder.png here]

---

### 🛠️ Home Assistant Repairs (with Spook)

If you have **Spook** installed, entities the card uses that were deleted, renamed or disabled now show up in **Settings → Repairs**, the same way Spook's own dashboard check shows them. You get one issue per dashboard, the room or tab that uses each entity, and a *"did you mean…?"* suggestion. The issues clear themselves once the entity is back.

---

### ⚡ Smoother on PC browsers

- Bursts of state changes (power sensors, server stats…) are now drawn together.
- The 3D view is capped at 60 fps, even on 120 / 144 Hz monitors.
- The pixel load is limited on 4K screens.
- A running robot vacuum no longer keeps the 3D view at full speed.

Taken together, this cuts the CPU and GPU load noticeably.

**Beta (v0.6.79-beta.1):** the Energy tab is now in the tab bar from the moment the dashboard opens. Before, it popped in a moment later and pushed the other tabs along.

---

**Update:** HACS → Sweet Home → Redownload, then refresh your browser (Ctrl+F5 / clear the app cache on mobile).

Full changelog: https://github.com/mousawm/sweet-home/blob/main/CHANGELOG.md

As always, bug reports and ideas are very welcome, either here or on GitHub. I'd especially like to hear which car brands work well with the Car tab and which still need mapping 🙏
