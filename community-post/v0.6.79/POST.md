## 🛠️ v0.6.79: a redesigned card editor

This release is all about **setting the card up**. The editor has grown a lot over the last few weeks, so I've reorganised it to be quicker to find your way around. There are also a few fixes for phones and the Media Server panel.

---

### 🏠 Rooms: setup progress at a glance

👉 [drag 01-editor-rooms.png here]

- The setup guide is now **one line**: your progress, the next step and a button for it. **Guide** opens the full checklist.
- **Rooms are cards** that show their status at a glance: shape ✓, how many devices and furniture, or what still needs checking.
- Floors, Undo / Redo and the grid share **one toolbar row**.
- The selected room's settings sit in **one panel under the plan**: name, area, floor and size, then **Duplicate**, with **Delete room** tucked in a ⋯ menu that asks first.
- The floor surface is a row of swatches, Outdoor is a switch, and Stairs / floor are segmented buttons.
- The *Entities* mode is now called **Devices**.

---

### 🗂️ Tabs & panels (was "Panels")

👉 [drag 02-editor-tabs-panels.png here]

- There's **one group per tab**, in the same order as the tab bar, and **↑ / ↓ moves a tab**.
- Each panel sits under its tab with a badge: **Found**, **Nothing found** or **Automatic**. You can see straight away what Sweet Home detected in your setup.
- The tab's **Card order** is right there too.

---

### 🎨 Look & access (was "Look")

👉 [drag 03-editor-look-access.png here]

- The settings are now in **sections that fold**: General, Header & tab bar, 3D house, Access, Names and Advanced. Each one shows a summary of its current settings, so you rarely need to open it.
- Short choices (language, appearance, Christmas, tab labels, View only, kiosk…) are **segmented buttons**.
- Lists you pick several from (header chips, modes on the 3D view, what View only people can still control…) are **chips**.
- The start view and floor are **one small table per device**.
- Home Assistant Repairs moved to **Advanced**.

---

### 🔍 Search

Both **Tabs & panels** and **Look & access** now have a search box. Type *kiosk*, *pin*, *wall height*, *zigbee*… and you get only the matching panel or setting. It also finds settings that only appear once another one is switched on (such as the PIN).

👉 [drag 04-editor-search.png here]

---

### 📱 Fixes

- **Phones and tablets:** popups (a room, the Zigbee list from the Routers ring, the info sheets…) now **slide in without the flash**. The page behind them is dimmed and blurred.

👉 [drag 05-phone-room.png here]

- **Opening the dashboard:** the Energy tab is in the tab bar from the start, instead of popping in a moment later and pushing the other tabs along.
- **Media Server:** the *Wanted* tile counts Radarr's missing movies straight away, from every Radarr server.
- **Card editor, Look:** changing two settings one after the other (e.g. the title, then the wall height) no longer loses the second change.

---

**Update:** HACS → Sweet Home → Redownload, then refresh your browser (Ctrl+F5, or clear the app cache on mobile).

📄 Full changelog: https://github.com/mousawm/sweet-home/blob/main/CHANGELOG.md

The editor was the most-requested area to clean up, so I'd love your feedback: is anything harder to find now, or still confusing? 🙏
