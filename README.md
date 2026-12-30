# Guntur Mirchi

The rebrand and new website, built on the `rebrand-v2` branch.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:3107

| Command | What it does |
|---|---|
| `npm run typecheck` | TypeScript, strict |
| `npm run lint` | ESLint |
| `npm test` | Vitest |
| `npm run build` | Production build. With `SITE_LAUNCH=true` it stops if any `[CONFIRM: …]` marker is left, and lets search engines in |
| `node scripts/brand-files.mjs` | Makes the PNG logos in `public/brand` again after the logo changes |
| `node scripts/letters.mjs` | Cuts the letter shapes for pictures made on the server. Only after a change of typeface, and after a build |
| `npm run spec-sheet` | Prints `/spec-sheet` to the PDF that buyers download. Needs the site running |

## Where things are

| Path | What it holds |
|---|---|
| `src/app/page.tsx` | The homepage |
| `src/app/(site)/prices` | The price board, a page for every market day, and its CSV file |
| `src/app/(site)` | Every other public page |
| `content/insights`, `content/policies` | Articles and policies as text files (MDX). Titles, order and dates are in `src/lib/articles.ts` and `src/lib/policies.ts` |
| `src/components/enquiry` | The enquiry form. Its checks and messages are in `src/lib/enquiry.ts` |
| `src/lib/standards.ts` | Food law and grading limits, each with its source |
| `src/lib/old-links.ts` | Where addresses of the old site lead now, such as `/#teja` and `/terms-conditions.html` |
| `src/components/prices` | Board, calendar, chart and printed sheet |
| `src/app/globals.css` | Colour, type and spacing tokens |
| `src/components/brand/logo.tsx` | The logo. The files for print and sharing are in `public/brand` |
| `src/lib/prices` | Reads the rate sheet, compares market days, writes the daily updates. All board wording, English and Telugu, is in `copy.ts` |
| `content/prices/corrections.json` | Dates that were typed wrongly on the sheet, and how they are read |
| `content/prices/archive` | The team's rate sheet as saved on 30 Dec 2026: 1,317 market days |
| `src/photos`, `src/lib/photos.ts` | The photographs, and for each one what it shows, who took it and where it came from |
| `src/lib/site.ts`, `src/lib/varieties.ts` | Contact details and variety facts |
| `src/app/brand/price-states` | For review: every state of the price board. Left out of the launch build |
| `src/lib/pictures` | Pictures drawn by code: the WhatsApp price card, the pictures beside shared links, and the printed pieces |
| `src/lib/colours.ts` | The colours again, for those pictures. A test fails if they differ from `globals.css` |
| `/brand` | The guidelines: logo, colour, type, photographs, plots and voice |
| `/brand/applications` | Business card, letterhead, sack, stencil, carton label, pouch and price card, each to download |
| `/design-system` | Every component in every state |
| `/presentation` | The walkthrough. Arrow keys, or swipe on a phone |
| `/brand/directions` | Phase 1: directions A, B and C |
| `CONTENT-TODO.md` | Facts and files still needed from the owner |
| `docs/PHASE-0-FINDINGS.md` | The study of the current site, prices and references |
| `legacy/` | The earlier version of the site, kept for reference. Not built, linted or tested |

## How prices reach the site

1. The team fills in the Google Sheet as it does today: `Consolidated Prices`, `Daily Snapshot` and `Fatki Table`.
2. The site reads the sheet at most every 10 minutes, on the server and without a key. New rates appear within about 10 minutes of a visit. No new build is needed.
3. If Google does not answer, or a tab or column was renamed, the last good copy stays up and the board says when it was saved. If there is no good copy, the archive in `content/prices/archive` is used.

A column called **Published at** in `Daily Snapshot`, with times such as `11:40 AM`, makes the board show "Updated 28 Dec 2026, 11:40 am IST". Without it the board shows only when the sheet was checked.

Two settings exist for testing: `PRICES_SHEET_URL` and `PRICES_RECHECK_SECONDS`.

## Post the day's rates on WhatsApp

Open the price board and choose "Save as a picture". It makes a 1080 × 1350 card with the date and all five ranges, from the same figures as the board. The address is `/prices/<date>/card.png`, for example `/prices/2026-12-28/card.png`. A day without rates has no card.

## How enquiries reach you

Set these three on the server. They are secrets, so never put them in the code:

| Setting | Example |
|---|---|
| `RESEND_API_KEY` | The key from resend.com |
| `ENQUIRY_FROM` | `Guntur Mirchi <enquiry@your-domain>`. The domain must be verified at Resend |
| `ENQUIRY_TO` | The inbox that receives enquiries: `dev@olentratechnologies.com` |

- With all three set, the page shows "Send enquiry". It says the enquiry was sent only when Resend has accepted it.
- If one is missing, or Resend refuses, the visitor is told so and gets WhatsApp and email instead. Nothing they typed is lost.
- Spam is held back by a hidden field, a three second minimum, and five enquiries per visitor in ten minutes. That count is kept in memory, so each server counts for itself.
- `RESEND_URL` exists only for testing with a stand-in.

## Replace a photograph

The pictures on the site are licensed stand-ins from [Pexels](https://www.pexels.com/license/) until your own exist. The Byadgi one comes from Wikimedia Commons under CC BY-SA 3.0, so its credit line has to stay. `CONTENT-TODO.md`, section G, lists the ones to take.

1. Run `node scripts/grade-photo.mjs <your picture> <name>`. It crops, sets the site's colours and saves to `src/photos/<name>.jpg`. The options are explained at the top of the script.
2. Change the facts for that picture in `src/lib/photos.ts`: what it shows, the line on the picture, and who took it. Take out `source` for your own.
3. Three pictures have a second, upright one for phones: `hero-yard-tall`, `container-ship-phone` and `powder-phone`. Use `--crop` to cut it from the same original.

Text lies on some of these pictures. If it is hard to read, lower `--light` or `--greys`.

Each variety has two files, `<id>.jpg` (3:2) and `<id>-close.jpg` (4:5). When a photograph really shows the variety, change its caption too: a test asks for the words "in place of" until then, so change the test with it.

## Add an article

1. Write `content/insights/<name>.mdx`. Start each section with `##`.
2. Add it to the top of the list in `src/lib/articles.ts`.
