# PataFundi — Brand Identity Guidelines

PataFundi connects customers with verified local technicians and skilled service professionals. The identity is built on precision, trust, and exact fit: the right professional for the right job.

## 1. The Mark

The symbol is a custom geometric **P** — for *Pata* and the platform's promise of finding the right *Fundi* — constructed from two precision-cut components with a uniform 11-unit stroke weight.

- **The stem** is a solid vertical spine with a 45° chamfered foot.
- **The bowl** is a circular arc terminating in a matching 45° mitered cut, separated from the stem by a narrow, exact channel.

The two elements read as a single, locked joinery fit: a craftsman's miter joint, expressed purely through letterform geometry. There is no literal wrench, hammer, sparkle, or decorative object. The mark is one idea, executed with discipline, and remains recognizable at 24 px without the wordmark.

### Geometry

- Master symbol grid: `64 × 64` units.
- Symbol bounding box: `x 12–51`, `y 8–56` (40 × 48 units), optically centered at `(31.5, 32)`.
- Uniform stroke: `11` units; counter diameter: `16` units.
- Signature angles: `45°` miter at the bowl terminal and stem foot; `3`-unit precision channel at the lower join.
- Primary horizontal lockup: `372 × 80` viewBox; symbol cap `48` units, wordmark cap `45` units (optical correction), wordmark baseline `63.5`, clear gap `22` units between symbol and wordmark.

## 2. Colour System

| Role | Name | Hex | Application |
| --- | --- | --- | --- |
| Primary dark | Deep Navy | `#080B2B` | Stem on light surfaces, wordmark on light surfaces, app icon tile, dark surface |
| Primary blue | Royal Blue | `#155EEF` | Symbol bowl on light surfaces, primary interactive accents |
| Secondary blue | Electric Blue | `#087CFF` | Interactive states, links, focus and active UI |
| Accent | Cyan | `#00C8F0` | Symbol bowl on dark surfaces and app icon, trust highlights, data accents |
| Supporting | Violet | `#5825F5` | Secondary UI accents and category differentiation only — never in the primary logo |
| Neutral | White | `#FFFFFF` | Wordmark and stem on dark surfaces |

The logo never relies on gradients, glow, shadows, or colour effects for recognition.

### Approved symbol colourways

| Version | Stem | Bowl | Wordmark |
| --- | --- | --- | --- |
| Primary / full colour (`patafundi-logo.svg`, `patafundi-icon.svg`) | `#080B2B` | `#155EEF` | `#080B2B` |
| Light surface / single-colour navy (`patafundi-logo-light.svg`) | `#080B2B` | `#080B2B` | `#080B2B` |
| Dark surface (`patafundi-logo-dark.svg`, `patafundi-icon-dark.svg`) | `#FFFFFF` | `#00C8F0` | `#FFFFFF` |
| Monochrome (`patafundi-monochrome.svg`) | `#000000` | `#000000` | `#000000` |
| App icon (`patafundi-app-icon.png`) | `#FFFFFF` on `#080B2B` tile | `#00C8F0` on `#080B2B` tile | — |

A simplified blue/cyan two-tone version is available by substituting Royal Blue `#155EEF` for the stem and Cyan `#00C8F0` for the bowl on a navy or white surface; the geometry is unchanged.

For solid white and solid navy applications, recolour the monochrome artwork uniformly using vector editing software or CSS `fill`, never by applying opacity filters.

## 3. Typography

- **Wordmark:** Plus Jakarta Sans Bold (700), converted to clean vector outlines with HarfBuzz GPOS kerning and optical tracking of `-0.015em`. The exact spelling `PataFundi` is preserved with a capital P and capital F. No tagline is included in the primary lockup.
- **Interface headings:** Plus Jakarta Sans (600–800).
- **Interface body:** Inter (400–700).
- **Numeric / technical data:** JetBrains Mono (500–700).

The outlined wordmark ensures identical rendering across operating systems, browsers, and print workflows without font substitution.

## 4. Logo Files

All assets are in `brand/logo/`:

| File | ViewBox | Purpose |
| --- | --- | --- |
| `patafundi-logo.svg` | `0 0 372 80` | Primary horizontal logo, full colour, for light backgrounds |
| `patafundi-icon.svg` | `0 0 64 64` | Standalone symbol, transparent |
| `patafundi-icon-dark.svg` | `0 0 64 64` | Standalone symbol for navy / dark backgrounds |
| `patafundi-logo-light.svg` | `0 0 372 80` | Optimized single-colour navy lockup for white and light surfaces, print, letterheads |
| `patafundi-logo-dark.svg` | `0 0 372 80` | Optimized lockup for navy and dark surfaces |
| `patafundi-monochrome.svg` | `0 0 372 80` | Solid black single-colour lockup for documents and official use |
| `patafundi-app-icon.svg` | `0 0 512 512` | Editable vector source for the app icon |
| `patafundi-app-icon.png` | `1024 × 1024` | High-resolution app icon, deep navy rounded tile with transparent outer corners |
| `favicon.svg` | `0 0 64 64` | Micro-optimized favicon; unified P silhouette removes the 3-unit channel for crispness at 16 px |

`brand/preview/index.html` is a self-contained visual sheet showing every variation, size check, and background.

## 5. Clear Space and Sizing

Define one unit `x` as the width of the symbol stem (`11` units in the `64`-unit grid). Maintain a minimum clear space of `1x` around the horizontal lockup and `0.75x` around the standalone symbol.

- **Standalone symbol:** minimum `24 × 24 px` digital, `8 mm` print.
- **Horizontal lockup:** minimum `120 px` wide digital, `32 mm` print. Below this width use the standalone symbol.
- **App icon:** deploy at `1024 × 1024` for store submission and let the platform apply its mask; the tile already carries a `112/512` corner radius and generous internal padding.

## 6. Usage Rules

**Do:**
- Use the approved file for the surface (light, dark, monochrome).
- Scale proportionally; keep the symbol and wordmark on a single optical baseline.
- Use solid, flat colour on transparent or approved solid surfaces.

**Do not:**
- Add gradients, glows, drop shadows, outlines, or glass effects to the logo.
- Rotate, skew, stretch, or rearrange the symbol and wordmark.
- Place the primary or light lockup on dark surfaces, or the dark lockup on light surfaces.
- Add a tagline inside the primary lockup.
- Replace the symbol with a tool icon, sparkle, star, or generic AI motif.
- Recolour outside the approved palette.

## 7. Application Implementation

- `frontend/public/favicon.svg` mirrors `brand/logo/favicon.svg` and is linked from `frontend/index.html`.
- The React `BrandMark` component in `frontend/src/components/BrandMark.tsx` renders the exact master geometry with `currentColor` and a configurable bowl colour, replacing the generic sparkle mark at primary brand mounts.

## 8. Legal Note

This document describes a design direction only. No trademark search, trademark registration, or legal clearance has been conducted. Conduct a professional trademark and design clearance search in all relevant jurisdictions before commercial launch or registration.
