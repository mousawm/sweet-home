[Sweet Home](../../README.md) › [Configuration](README.md) › Styling

# Styling

- [Themes](#themes)
- [Your Home Assistant theme](#your-home-assistant-theme)
- [card-mod](#card-mod)

## Themes

The full card has six styles. Pick one in the card editor (Look & access → Theme) or with `theme`; `appearance` picks its dark or
light version (`auto` follows Home Assistant).

| `theme` | Look |
|---|---|
| `classic` | The default: glass cards on a dark or light background |
| `terracotta` | Swaps the glass look for warm earth colours (terracotta, mustard, sage) on textured cards, in a dark and a light version (`appearance` picks which). |
| `winter` | Turns the glass icy: frosted cards with frost in their corners, cyan accents, a snowy night sky (dark) or a frosted blue-grey sky with white text (light). |
| `frieren` | A storybook look: a painted night sky, gold-framed cards with blue flowers in their corners, serif titles and icons in eight-pointed badges, on navy cards (dark) or parchment (light). |
| `carbon` | Matte graphite instead of glass: solid cards with raised panels inside them, thick ring gauges with a soft glow in their own colour, on charcoal (dark) or pale graphite (light). |
| `home-assistant` | Takes the colours of the Home Assistant theme you use (the default one or any theme from HACS, seasonal and spooky ones included): its text, cards, accent (the areas' own colours too), status colours, font, card corners and shadows (sheets and chips included; nothing inside a card has one, as on Home Assistant's cards), dashboard background, and a card-mod theme's `ha-card` rules; light or dark as that theme is. The 3D view's selected room and motion rings take its accent colour (the house keeps its own look). |

```yaml
theme: carbon
appearance: auto     # dark (default), light, or auto
```

Christmas decorations go on top of any theme from 1 December to 6 January: see [`christmas`](README.md#look).

## Your Home Assistant theme

**Sweet Home 3D follows your theme**, light or dark, like any other card. It is drawn inside Home Assistant's own
card (`ha-card`), so it takes the theme's card background, corners, border and shadow (`--ha-card-background` /
`--card-background-color`, `--ha-card-border-radius`, `--ha-card-border-width`, `--ha-card-border-color`,
`--ha-card-box-shadow`). Theme rules for cards also apply, such as a card-mod theme's `card-mod-card: ha-card {...}`.
Its title, buttons and the room pop-up use the theme's text and divider colours (`--primary-text-color`,
`--secondary-text-color`, `--divider-color`). The 3D picture itself stays dark, like a camera image, with the labels
on it keeping their own colours. The full Sweet Home dashboard has its own dark look, or a light one with `appearance: light` (or `auto`, to follow your theme's light or dark mode). To have it take your theme's colours too (text, cards, accent, status colours, card corners and shadows, the dashboard background), set `theme: home-assistant`: switch theme in your profile and the card follows straight away.

## card-mod

**card-mod** works with both cards: add `card_mod:` to the card, as with any other card. On Sweet Home 3D, `ha-card {…}`
styles the card itself; on both cards you can also style `:host` (the colours) or one of the parts below. The styles
stay when you edit the card.

| Colour variable (on `:host`) | Used for |
|---|---|
| `--teal` | The accent: selected buttons, icons and highlights (the 3D room outline keeps its own colour) |
| `--amber`, `--rose`, `--violet`, `--blue`, `--green` | Lights, alerts, media, cold and good states |
| `--panel`, `--panel2`, `--line` | Panel background, inner rows, borders |
| `--tx`, `--mu` | Text and muted text |
| `--bg` | The full dashboard's background |

| Part | What it is |
|---|---|
| `.app` | The whole card |
| `.top`, `.tabs`, `.foot` | The full card's header (greeting, clock, chips), tab bar and footer |
| `.stage`, `.stage-top`, `.viewport` | The 3D view's frame, its title and buttons row, and the 3D picture |
| `.card` | Each panel (Security, Energy…) |
| `.drawer` | A room's controls (on Sweet Home 3D: the room pop-up) |

```yaml
# a different accent colour
card_mod:
  style: |
    :host { --teal: #f59e0b; }
```

```yaml
# Sweet Home 3D with no frame: only the 3D picture and its buttons
type: custom:sweet-home-3d-card
card_mod:
  style: |
    .stage { background: none; border: none; box-shadow: none; padding: 0; }
```

```yaml
# the full card without the clock header and the footer
card_mod:
  style: |
    .top, .foot { display: none; }
```
