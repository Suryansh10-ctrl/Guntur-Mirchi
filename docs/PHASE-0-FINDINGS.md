# Phase 0 findings

Studied on 30 Dec 2026. No interface code has been written.
Owner questions are in [`CONTENT-TODO.md`](../CONTENT-TODO.md).

---

## 1. Price data source

**The source is a Google Sheet that your team already updates.** The current site reads it in the visitor's browser from `index.js`.

Sheet ID: `1dwhlEIQ_H0NcAIT-SSg1sM_ZpsT2KZNUvc2fqWI9lYU`

| Tab | Holds | Rows | From | To |
|---|---|---|---|---|
| `Consolidated Prices` | Teja, 334/Sannam, Byadgi, 341, DD, Armoor. Four grades each: Medium, Medium Best, Best, Deluxe | 1,317 market days | 10 Jul 2019 | 28 Dec 2026 |
| `Daily Snapshot` | Arrivals and market comment, both free text | 1,408 days | 16 May 2019 | 28 Dec 2026 |
| `Fatki Table` | Teja Fatki, 334/S10 Fatki, Seed Variety. Two grades each: Medium, Best | 1,016 days | 4 Jan 2021 | 28 Dec 2026 |

It can be read from a server without any key, through the sheet's CSV address. All three tabs answered in about 0.6 to 1.2 seconds.

### Latest day in the sheet: 28 Dec 2026 (₹ per quintal)

| Variety | Medium | Medium Best | Best | Deluxe | Unchanged since |
|---|---|---|---|---|---|
| Teja S17 | 16,000 | 18,000 | 19,000 | 20,000 | 17 Dec 2026 |
| 334 Sannam | 24,000 | 26,000 | 27,000 | 28,000 | 10 Dec 2026 |
| Byadgi | 17,000 | 19,000 | 20,000 | 21,000 | 10 Dec 2026 |
| 341 | 20,000 | 22,000 | 23,000 | 24,000 | 10 Dec 2026 |
| Devanur Deluxe | 19,000 | 21,000 | 22,000 | 23,000 | 10 Dec 2026 |
| Armoor | 18,000 | 19,000 | 20,000 | 21,000 | 26 Nov 2026 |

Arrivals: "50,000 New Arrivals". Comment: "Market Steady".

### Quality

Good:
- Every date is readable. There are no duplicate dates.
- Grades always rise from Medium to Deluxe, on every row, for every variety. Nothing fails the `min > max` rule.
- Teja, 334, Byadgi, 341 and DD are filled in on all 1,317 days.

To handle:
- **One wrong date.** `1/5/2020` sits between 4 Jan and 8 Jan 2021 in two tabs. The Fatki tab has it as 5 Jan 2021.
- **Arrivals are free text** and mix different things: new crop (319 days), cold storage "AC" (345), both (115), type not stated (437), no new arrivals (101), market closed (75), other wording (16).
- **At least three arrivals typos:** `70,0000 Bags` (13 Sep 2022), `50.000 Bags` (21 Oct 2024), `70.000 Bags` (24 Oct 2024).
- **Market comments are free text.** My first-pass rules sort 1,206 of 1,408 cleanly into firm, steady or weak. 28 are closures and 174 are mixed or unclear.
- **Gaps between tabs.** 9 priced days have no snapshot row. 35 priced days since January 2021 have no Fatki row.
- **Armoor** has prices on 613 days only. **No 5** has no column in the sheet any more.
- Large one-day jumps to check: DD on 17 Jan 2020, 334 and 341 on 25 May 2020.

### Where the sheet does not match the brief

| The brief asks for | The sheet has | Proposal |
|---|---|---|
| Exact update time | A market date only, no time | Add a "Published at" stamp to the sheet. Until then, show the market date with no time. Never invent one |
| `min` and `max` per grade | One price per grade | Store the grade price as both. The variety's range runs from its Medium price to its Deluxe price, and the ends are labelled that way |
| `form` on every row | No stem information, except Fatki | Allow `form: null`, shown as "Form not stated" until confirmed |
| `arrivalsBags` as one number | New crop and cold storage mixed | Store the two separately and keep the original wording |
| `sentiment` as one of three words | Free text | Set the word only when the comment is clear. Always keep the original comment as the day's note |

---

## 2. Data plan

One adapter file, `src/lib/prices/source.ts`. Nothing else knows the data comes from Google.

1. **Fetch** the three tabs on the server. Check for changes every 10 minutes. No key, and no price request from the visitor's phone.
2. **Correct** known mistakes from `content/prices/corrections.json`, a short list you can read. The sheet itself is never changed.
3. **Validate** each day with Zod. A bad row is left out and logged. It never breaks the board.
4. **Join** the tabs by date into `MarketDay` records, sorted by date, with `isSample: false`.
5. **Fall back** to `content/prices/archive.json`, a saved copy of the full history, if Google does not answer. The board then shows the saved date and says the connection failed.

**Your team keeps typing into the same sheet.** Nothing about the daily routine changes, apart from the optional time stamp.

Two additions the data makes possible:
- **"No change since 17 Dec"** in place of a bare "no change". Prices often hold for days: Teja moved on 484 of 1,316 market days, Byadgi on 239.
- **Daily updates written from your own comments.** The sheet holds seven years of them, such as "Market Speed. Farmers reluctant to sell as news of crop damage is high". Each can feed that day's `/prices/[date]` page.

---

## 3. Current site

**Keep:** the sheet, the variety facts, the address and phone numbers, the terms note, the WhatsApp links, the policy pages, and the paid sample order.

**Paid sample orders exist and the brief does not mention them.** The "Order Samples" button opens a widget from `chat-widget-ai-server.vercel.app`. It sells 500 g samples through Razorpay using `api.gunturmirchi.in`. I read its code only and placed no order.

**Fix or drop:**

| Problem | Detail |
|---|---|
| "Live" wording | Used across the title, menu, tables and charts for prices typed in once a day |
| Rates hard to reach on a phone | At 390px the table starts about 1,450px down, and the Deluxe column is cut off |
| Success message not checked | The order form shows success on any reply from FormSubmit, even a reply that reports failure |
| Unsent chat promise | A built-in fallback chat says the team will call "within 2 business hours" but does not send the details anywhere |
| Policy gaps | The refund page says "Not Applicable" where time limits belong. The shipping page covers couriers only, not containers |
| Exposed key | A Google API key is readable in the page source. The new site does not need it |
| No structured data, no chilli photographs | The only images are a cartoon logo and a portrait |

**Old links.** `#teja`, `#sannam`, `#byadgi`, `#341`, `#dd`, `#live-rates`, `#snapshot`, `#about` and `#contact` never reach a server, so a small script on the homepage must forward them. The four `.html` policy pages get permanent redirects.

---

## 4. Repository

`olentra-technologies/guntur-mirchi-website`. A working stack is already there from an earlier rebrand: Next.js 15.5, React 19.3, Tailwind 4.3, TypeScript strict, MongoDB, Recharts, and an admin panel. Type checks pass and all 25 tests pass.

- **Prices there depend on MongoDB** and show "unavailable" without it. It was built before anyone found the sheet.
- **All nine chilli photos are AI-generated**, including the five labelled as specific varieties. Section 11 does not allow them. They will not be reused.
- **`main` had uncommitted work** when I arrived: two edited files and three new items (policy pages). I have not changed or committed them.
- **Its redirects run the wrong way for the new sitemap**, for example `/prices` to `/market-prices`. They must be reversed.

### Stack changes proposed (your approval needed)

| Part | Now | Proposed | Why |
|---|---|---|---|
| Next.js | 15.5 | 16.5 | The brief asks for the latest stable version |
| Animation | framer-motion | Motion | Same library under its current name |
| Charts | Recharts | Hand-built SVG | The brief asks for it, and pages load lighter |
| Prices | MongoDB and admin panel | Google Sheet adapter | Your team already uses the sheet daily |
| Enquiries | MongoDB and email | Email only | No database to run or pay for |
| React, Tailwind, Zod, Vitest | In use | Keep | |

---

## 5. References

Viewed at 1440px and 390px unless noted.

**Vasudha Stay Inn**
- Premium: one real full-width photograph, a serif headline near 99px, about 100px of space above and below sections.
- Translate: the action bar inside the hero, as our enquiry bar.
- Avoid: capital labels over every heading, the italic headline line, icon cards, the gold gradient button, 9 to 12px text.

**Ashritha site and mockups**
- Premium: two businesses that each keep one colour world, and a switch always within thumb reach.
- Translate: the one-tap switch, for "I sell chilli" and "I buy chilli" on the price board, and data treated as a designed object.
- Avoid: arch frames, green and navy, the coloured italic headline, the statistic row, device mockups.

**Olentra internship page**
- Premium: every role shows the same four facts in the same order, so comparing is instant.
- Translate: four fixed facts per variety, and an FAQ that answers with specifics.
- Avoid: 3D illustrations, pill labels, blue gradients, the "Live" badge.

**Apple**
- Premium: one subject, one line and two actions per screen.
- Translate: that discipline, for the hero and variety pages.
- Avoid: centred product staging and pill buttons.

**McCormick**
- Premium: brand red used as a full field, not an accent.
- Translate: confidence with large areas of red.
- Avoid: bold capital headlines, retail promotion bars, recipe-site clutter.

**Olam Agri**
- Premium: a flat brand colour covering half the hero, with a plain statement of what it trades.
- Translate: trade facts stated early and plainly.
- Avoid: the carousel, circular photo masks, icon statistics. Its counters showed different numbers at different moments, which weakens trust in all of them.

**Louis Dreyfus Company.** Partly seen. A cookie box covered the page, then a human-verification check blocked it.

**Aesop.** Not seen. A human-verification check blocked it, and I do not bypass those. If you want it covered, send two screenshots.

---

## 6. Design checks

**Fonts pass.** Anek Telugu has true tabular figures, contains ₹ and Telugu, and narrows by about a third at width 75. Newsreader's figures are already equal width.

**Colour pairs.** All the main text pairs pass WCAG AA. One needs a rule:

| Pair | Contrast | Result |
|---|---|---|
| `husk` on every variety tone | 5.3 to 11.8 | Pass |
| `umber` on `husk` / `paper` | 5.3 / 6.1 | Pass |
| `jute` on `soil` / `oxblood` | 6.2 / 5.9 | Pass |
| **`jute` on `chilli`** | **3.3** | **Fails for small text. Use `husk` there** |
| `jute` on 334, Teja and 341 tones | 2.4 to 3.8 | Fails for small text. Use `husk` there |
| `copper` on `paper` | 4.45 | Lines and large graphics only, as you specified |

**Variety tones sit close together** (1.2 to 1 between neighbours), so colour alone can never identify a variety. Every plot and bar carries its name.
