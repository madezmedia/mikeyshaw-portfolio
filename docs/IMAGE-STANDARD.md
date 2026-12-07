# Image Standard for mikeyshaw.work

All raster assets on `mikeyshaw.work` follow Brand Kit v3. One deterministic generator builds every system card, blog card, and OpenGraph card from code.

## Directory Structure

- `public/images/systems/`: 5 production system showcase cards (`1280x720`, WebP).
- `public/images/blog/`: 4 field note dispatch cards (`1280x720`, WebP).
- `public/images/og/`: Social preview card (`1200x630`, JPEG and WebP).
- `public/images/mikey-shaw-studio.jpg`: Primary studio portrait (`896x1200`, JPEG).
- `public/images/mikey-shaw-cutout.png`: Hero alpha-matte cutout (`704x1128`, PNG).
- `public/favicon.svg`: Plain A four-ink pinwheel mark (SVG).
- `public/icons/`: Monochrome SVG stack icons.

## Dimensions, Formats, and Size Budgets

| Slot | Dimensions | Aspect Ratio | Format | Max Size |
|---|---|---|---|---|
| System cards | `1280x720` | `16:9` | WebP | `150 KB` |
| Blog cards | `1280x720` | `16:9` | WebP | `150 KB` |
| OpenGraph card | `1200x630` | `1.91:1` | JPEG + WebP | `150 KB` |
| Studio portrait | `896x1200` | `3:4` | JPEG | `500 KB` |
| Hero cutout | `704x1128` | `5:8` | PNG | `950 KB` |

Do not store JPEG or WebP bytes under a `.png` extension. Always check true formats with `sips` before committing.

## Brand Kit v3 Visual Rules

- **Ground and surface:** Ink `#120E24` background with a `22px` dot grid, `#341E3E` radial glow, `#1E1640` Deep Violet cards, and `#3A2F6B` borders.
- **Text:** White `#FFFFFF` for headings and primary labels. Muted Dark `#C4BDE6` for secondary text.
- **Lead color:** Ember `#FF6A2B` leads all Mikey Shaw cards. Safety Yellow `#FFC93C` appears only on the Mad EZ Voice AI card and `JOB LOCKED` status chips.
- **Status and key colors:** `WHO` uses `#FF6A2B`, `NOW` and `INBOUND` use `#1FB6FF`, `LOG` uses `#9B6BFF`, `EMERGENCY` uses `#FF2D8A`, and `JOB LOCKED` uses `#FFC93C`. `NEEDS YOU` uses a transparent fill with a `1.5px solid #3A2F6B` border and white text.
- **Contrast rule:** Text inside any solid ink fill (`#FF6A2B`, `#1FB6FF`, `#FF2D8A`, `#FFC93C`) must use Ink `#120E24`. Never place white text on those fills.
- **Typography:** Playfair Display 900 for headlines with one italic accent word, Raleway 500/700/900 for body copy and wordmarks, and Roboto Mono 700 uppercase for labels and chips.
- **Mark rule:** Use the Plain A pinwheel mark on Mikey Shaw assets. Never put "EZ" inside the Mikey Shaw mark.

## Copy Guardrails

- Write `LogMem`, never `ACMI`, on all public cards.
- Mark illustrative logs and transcripts with `Illustrative · Not client data`.
- Never invent clients, metrics, quotes, or show credits.

## Portrait Framing

Always apply `object-cover object-top` when placing `mikey-shaw-studio.jpg` inside square or circular avatars so the top of his head stays framed.

## Regenerating Plates

Run the generator from the repository root:

```bash
node scripts/generate-brand-images.mjs
```

The script requires Google Chrome, `cwebp`, and `sips`. After running it, inspect every output image visually and run `npm run build`.
