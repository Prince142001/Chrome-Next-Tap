# NexTab brand

The mark is an **N** followed by a **›** chevron ("next tab"), drawn with round strokes on a 128 × 128 grid.

| File | Use it for |
| --- | --- |
| `nextab-icon.svg` | App icon: store listing, About page, social images. Has its own dark tile, so it works on any background. |
| `nextab-icon-small.svg` | 16–32 px (toolbar, favicon). Heavier strokes and more space between the N and the chevron. |
| `nextab-mark-on-dark.svg` | Mark without the tile, on dark backgrounds. |
| `nextab-mark-on-light.svg` | Mark without the tile, on light backgrounds (deeper gradient, dark chevron). |
| `nextab-mark-mono.svg` | One colour; takes `currentColor`. For stamps, watermarks and single-colour print. |
| `nextab-logo-on-dark.svg` / `nextab-logo-on-light.svg` | Icon + "NexTab" wordmark (Poppins SemiBold, converted to outlines). |

## Colours

| | Hex |
| --- | --- |
| Gradient start (violet) | `#7C3AED` |
| Gradient middle (indigo) | `#6366F1` |
| Gradient end (cyan) | `#22D3EE` |
| Tile | `#171C38` → `#0B0E1C` |
| Ink | `#0F1222` |

The gradient runs from the bottom-left to the top-right of the N. In the app, the header logo
(`src/components/ui/Logo.tsx`) swaps the gradient for the current theme's accent colour.

## Don'ts

- Don't stretch, rotate or re-space the N and the chevron.
- Don't put the light-background mark on dark backgrounds (or the other way round): use the tile icon if unsure.
- Keep clear space around the logo of at least a quarter of its height.
