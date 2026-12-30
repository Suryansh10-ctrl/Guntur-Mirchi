# Guntur Mirchi — Brand Guidelines

## 1. Logo System (`public/brand/`)
All marks are vector SVG assets anchored on the **Geometric Diamond-Pod Symbol**:
- `logo-primary-light-on-dark.svg` — Primary horizontal lockup for dark obsidian/burgundy surfaces.
- `logo-primary-dark-on-light.svg` — Primary horizontal lockup for ivory/print surfaces.
- `logo-secondary-stacked.svg` — Secondary stacked lockup for packaging, letterheads, and square frames.
- `symbol-color.svg` — Standalone Diamond-Pod icon (minimum digital size: 20px).
- `logo-mono-dark.svg` / `logo-mono-light.svg` — Single-colour stamp marks (jute bags, foil embossing, fax/print).
- `favicon.svg` — High-contrast square app/browser icon (also duplicated at `src/app/icon.svg`).

**Clear space:** Maintain padding around the mark equal to at least 25% of the diamond's height. Do not distort, skew, add drop shadows, or recolour outside the approved palette.

## 2. Colour Palette & Verified WCAG 2.1 Contrast Ratios

| Token | Hex | Primary Usage | Contrast Check |
|---|---|---|---|
| Obsidian | `#141211` | Hero, header, footer, dark editorial bands | `16.45:1` AAA with Ivory |
| Dark | `#191716` | Primary text on Ivory | `15.74:1` AAA on Ivory |
| Charcoal Surface | `#221E1D` | Elevated dark panels | `14.55:1` AAA with Ivory |
| Warm Ivory | `#F5F0E7` | Market price sheets, reading pages, print | `15.74:1` AAA with Dark |
| Primary Chilli | `#761E27` | Primary CTA fill (**never body text on dark — 1.69:1**) | `9.32:1` AAA with Ivory text |
| Deep Burgundy | `#42171D` | Institutional section bands | `13.48:1` AAA with Ivory |
| Decorative Copper | `#A66B46` | Hairlines, SVG rules, non-text accents only | `3.84:1` AA-L on Ivory |
| Copper Light | `#C8895E` | Accent text & eyebrows on dark surfaces | `6.40:1` AA on Obsidian |
| Copper Dark | `#8A5232` | Accent text & labels on light surfaces | `5.55:1` AA on Ivory |
| Neutral Warm | `#B8AA99` | Secondary text on dark surfaces | `8.23:1` AAA on Obsidian |
| Muted Umber | `#5C524A` | Secondary text on Ivory | `6.70:1` AA on Ivory |

## 3. Typography
- **Display & Headings:** `Instrument Serif` (regular 400, normal & italic, tight tracking `-0.02em` to `-0.025em`).
- **UI, Body, Navigation & Labels:** `DM Sans` (400 / 500 / 600 / 700).
- **Data / Prices:** `DM Sans` with `font-variant-numeric: tabular-nums` so columns align vertically on every screen.
- **Responsive Scale:** Fluid `clamp`/Tailwind steps from `2.75rem` mobile hero down to crisp `0.875rem–1rem` body copy and `0.6875rem` uppercase eyebrows (`tracking-[0.16em–0.24em]`).

## 4. Photography Direction
- Chiaroscuro studio lighting on matte slate, dark timber, or unbleached linen/burlap.
- **Truth rule:** Every variety photograph must depict that exact variety (`Teja S17`, `Sannam 334`, `341`, `Byadgi`, `Devanur Deluxe`). Record photographer/source rights in MongoDB (`image.credit`, `image.sourceConfirmed`). Until verified photos are uploaded, keep the neutral `SpecimenPlate`.

## 5. Sample Applications (`public/applications/`)
- `business-card.svg` — Dual-stock obsidian front / ivory back card with chilli spine.
- `letterhead.svg` — A4 trade quotation & correspondence letterhead.
- `packaging-label.svg` — Bulk commodity lot tag with lot number, net weight, crop year, and COA section.
- `social-post.svg` — 1:1 daily market dispatch template (zero fake prices).
