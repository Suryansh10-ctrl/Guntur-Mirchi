import type { Metadata } from 'next';
import Link from 'next/link';
import { Lockup } from '@/components/brand/logo';
import { joinWords } from '@/lib/prices/format';
import { site, specSheetHref } from '@/lib/site';
import { specSheetVersion } from '@/lib/spec-sheet';
import { aflatoxinEu, powderLimits, sources, wholeLimits } from '@/lib/standards';
import { varieties } from '@/lib/varieties';
import s from './spec-sheet.module.css';

export const metadata: Metadata = {
  title: 'Spec sheet: five Guntur chilli varieties',
  description: 'Heat, colour value and published limits for five varieties of dried red chilli, on two A4 pages.',
  robots: { index: false },
};

const rows: { name: string; of: (v: (typeof varieties)[number]) => React.ReactNode }[] = [
  { name: 'Heat, SHU', of: (v) => v.heat.replace(' SHU', '') },
  { name: 'Colour value, ASTA', of: (v) => v.colour.replace(' ASTA', '') },
  { name: 'Pod', of: (v) => v.colourWord },
  { name: 'Skin', of: (v) => v.skin },
  { name: 'Grown in', of: (v) => v.grownIn },
  { name: 'Types and other names', of: (v) => (v.types.length ? joinWords(v.types) : 'None') },
  { name: 'Best used for', of: (v) => v.bestFor },
];

/** Two A4 pages. `npm run spec-sheet` prints them to the PDF that the quality page offers. */
export default function SpecSheet() {
  return (
    <>
      <nav aria-label="Spec sheet" className={s.bar}>
        <Link href="/quality" className="link">
          Back to quality
        </Link>
        <a href={specSheetHref} download className="link">
          Download the PDF
        </a>
      </nav>
      <main id="main" data-version={specSheetVersion()} className={s.sheets} tabIndex={0}>
        <article className={s.page}>
          <div className={s.cover}>
            <Lockup className="h-[9mm]" />
            <h1>Dried red chilli: five varieties from Guntur</h1>
          </div>
          <table className={s.varieties}>
            <caption>The usual range for each variety. Not a test of one lot.</caption>
            <thead>
              <tr>
                <td />
                {varieties.map((v) => (
                  <th key={v.id} scope="col" className={v.tone}>
                    {v.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.name}>
                  <th scope="row">{row.name}</th>
                  {varieties.map((v) => (
                    <td key={v.id}>{row.of(v)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <div className={s.notes}>
            <p>
              <b>Sold as</b> {varieties[0]!.forms.toLowerCase()}, all sun dried.
            </p>
            <p>
              <b>Packed in</b> jute or PP bags. Whole chilli for export in 10 kg bags, from one 20 ft container.
            </p>
            <p>
              <b>Samples</b> are free. You pay the courier.
            </p>
          </div>
        </article>

        <article className={s.page}>
          <h2>Published limits for whole dried chilli</h2>
          <p>The most that is allowed, in percent by weight.</p>
          <table className={s.limits}>
            <thead>
              <tr>
                <th scope="col">Measured</th>
                <th scope="col">Indian law, FSSAI</th>
                <th scope="col">Agmark Standard</th>
                <th scope="col">Agmark Special</th>
              </tr>
            </thead>
            <tbody>
              {wholeLimits.map((row) => (
                <tr key={row.name}>
                  <th scope="row">{row.name}</th>
                  <td>{row.fssai}</td>
                  <td>{row.standard}</td>
                  <td>{row.special}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className={s.pair}>
            <div>
              <h2>Chilli powder, FSSAI</h2>
              <dl>
                {powderLimits.map((row) => (
                  <div key={row.name}>
                    <dt>{row.name}</dt>
                    <dd>{row.limit}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className={s.limit}>
              <h2>Aflatoxin, European Union</h2>
              <p className={s.figure}>
                {aflatoxinEu.b1} and {aflatoxinEu.total}
              </p>
              <p>Micrograms per kilogram: B1 alone, and all aflatoxins together.</p>
            </div>
          </div>
          <div className={s.contact}>
            <div>
              <h2>To ask for a price</h2>
              <p>Send the variety, grade, form, quantity and the port or city. Ask for the test report of the lot.</p>
            </div>
            <p>
              {site.legalName}
              <br />
              {site.phone}
              <br />
              {site.email}
              <br />
              {site.address.join(', ')}
            </p>
          </div>
          <p className={s.sources}>
            Sources: {sources.fssai.name}. {sources.agmark.name}. {sources.cbi.name}. Read on 30 December 2026. These are
            published rules, not a certificate for our stock.
          </p>
        </article>
      </main>
    </>
  );
}
