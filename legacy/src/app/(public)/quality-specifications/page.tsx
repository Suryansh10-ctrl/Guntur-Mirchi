import type { Metadata } from 'next';
import Link from 'next/link';
import { getSiteSettings } from '@/lib/services/data-service';

export const metadata: Metadata = {
  title: 'Quality & Specifications',
  description:
    'Understanding Guntur chilli grading tiers, Fatki separation, moisture/sorting checks, and verification policies for lab specifications.',
  alternates: { canonical: '/quality-specifications' },
};

export default async function QualitySpecificationsPage() {
  const settings = await getSiteSettings();

  return (
    <div>
      <section className="bg-obsidian text-ivory border-b border-charcoal-border">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-14 lg:py-20 space-y-4">
          <p className="text-xs uppercase tracking-[0.22em] text-copper-light">
            Standards &amp; Grading
          </p>
          <h1 className="font-display text-4xl sm:text-6xl leading-[1.04]">
            Quality &amp; Specifications
          </h1>
          <p className="text-sm sm:text-base text-neutral-warm max-w-2xl leading-relaxed">
            Clear commercial terminology for evaluating dried red chilli lots traded at
            Guntur Mirchi Yard — without publishing unverified certifications or
            unsupported laboratory claims.
          </p>
        </div>
      </section>

      <section className="surface-ivory bg-ivory text-dark">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-14 lg:py-20 space-y-14">
          {/* Yard Grading Taxonomy */}
          <div className="space-y-6">
            <h2 className="font-display text-3xl sm:text-4xl">Yard Grading Taxonomy</h2>
            <div className="overflow-x-auto border border-ivory-border bg-white/75">
              <table className="w-full text-left border-collapse text-sm min-w-[540px]">
                <thead>
                  <tr className="border-b border-ivory-border bg-ivory-surface text-[11px] uppercase tracking-[0.16em] text-muted-umber">
                    <th className="py-3.5 px-4 font-medium">Table</th>
                    <th className="py-3.5 px-4 font-medium">Grade Tier</th>
                    <th className="py-3.5 px-4 font-medium">Commercial Context</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ivory-border">
                  <tr>
                    <td className="py-3.5 px-4 font-medium">General / Farmer</td>
                    <td className="py-3.5 px-4">Deluxe</td>
                    <td className="py-3.5 px-4 text-muted-umber">Top-tier visual finish, uniform pods, and preferred colour expression per arriving lot.</td>
                  </tr>
                  <tr>
                    <td className="py-3.5 px-4 font-medium">General / Farmer</td>
                    <td className="py-3.5 px-4">Best</td>
                    <td className="py-3.5 px-4 text-muted-umber">High-grade commercial lots suitable for direct wholesale and premium milling.</td>
                  </tr>
                  <tr>
                    <td className="py-3.5 px-4 font-medium">General / Farmer</td>
                    <td className="py-3.5 px-4">Medium Best</td>
                    <td className="py-3.5 px-4 text-muted-umber">Balanced quality-to-price bracket commonly selected for blended grinding.</td>
                  </tr>
                  <tr>
                    <td className="py-3.5 px-4 font-medium">General / Farmer</td>
                    <td className="py-3.5 px-4">Medium</td>
                    <td className="py-3.5 px-4 text-muted-umber">Standard commercial bracket reflecting higher variability in pod finish or colour.</td>
                  </tr>
                  <tr>
                    <td className="py-3.5 px-4 font-medium">Fatki / Seed</td>
                    <td className="py-3.5 px-4">Best / Medium</td>
                    <td className="py-3.5 px-4 text-muted-umber">Broken pods, discoloured, or seed-heavy fractions quoted separately from whole-pod lots.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Testing & Certifications */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 pt-4 border-t border-ivory-border">
            <div className="space-y-4">
              <h2 className="font-display text-3xl text-dark">
                Parameters Buyers Request
              </h2>
              <p className="text-sm text-muted-umber leading-relaxed">
                For export and industrial processing orders, buyers commonly specify
                target thresholds in advance so lots can be screened and third-party
                tested prior to dispatch:
              </p>
              <ul className="space-y-2 text-sm text-dark list-disc pl-5">
                <li>Moisture percentage &amp; water activity</li>
                <li>Pungency (Scoville Heat Units — SHU)</li>
                <li>Extractable colour value (ASTA)</li>
                <li>Foreign matter, broken pods &amp; loose seed ratio</li>
                <li>Aflatoxin &amp; pesticide residue compliance for destination market</li>
              </ul>
            </div>

            <div className="space-y-4">
              <h2 className="font-display text-3xl text-dark">
                Verified Registrations &amp; Certificates
              </h2>
              {settings.verifiedCertifications.length > 0 ? (
                <ul className="divide-y divide-ivory-border border-y border-ivory-border">
                  {settings.verifiedCertifications.map((cert) => (
                    <li key={cert} className="py-3 text-sm font-medium text-dark">
                      {cert}
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="border border-ivory-border bg-white/70 p-6 space-y-3">
                  <p className="text-sm text-muted-umber leading-relaxed">
                    Official registrations and quality certifications (such as Spices
                    Board, APEDA, FSSAI, IEC, ISO, or HACCP) are intentionally withheld
                    here until the business owner confirms current certificate numbers and
                    validity dates.
                  </p>
                  <Link
                    href="/enquiry"
                    className="inline-block bg-chilli hover:bg-chilli-hover text-ivory px-4 py-2.5 text-xs uppercase tracking-[0.14em]"
                  >
                    Request Current Documentation
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
