import Link from 'next/link';
import { WordmarkTelugu } from '@/components/brand/logo';
import { mainNav, policyNav, site } from '@/lib/site';

const linkRow = 'flex min-h-11 items-center decoration-1 underline-offset-4 hover:underline';

export function SiteFooter() {
  return (
    <footer className="bg-oxblood text-husk">
      <div className="wrap pt-20 pb-8 md:pt-28">
        <div className="grid gap-x-6 gap-y-14 md:grid-cols-12">
          <div className="md:col-span-6 lg:col-span-5">
            <h2 className="sr-only">Contact</h2>
            <p className="font-serif text-[2rem] leading-[1.15] font-light tracking-[-0.02em] md:text-[2.5rem]">
              <a href={site.phoneHref} className="hover:underline hover:decoration-1 hover:underline-offset-4">
                {site.phone}
              </a>
            </p>
            <p className="mt-2">
              <a href={`mailto:${site.email}`} className={`${linkRow} break-all`}>
                {site.email}
              </a>
            </p>
            <address className="mt-6 not-italic">
              <span className="block">{site.legalName}</span>
              {site.address.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
              <a href={site.mapHref} className="mt-1 inline-flex min-h-11 items-center link">
                Open in Google Maps
              </a>
            </address>
            <p className="mt-4">{site.hours}</p>
          </div>

          <nav aria-label="Pages" className="md:col-span-3 lg:col-span-2 lg:col-start-9">
            <ul>
              {[...mainNav, { href: '/products', label: 'Products' }, { href: '/contact', label: 'Contact' }].map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={linkRow}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Policies" className="md:col-span-3 lg:col-span-2">
            <ul>
              {policyNav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={linkRow}>
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <a href={site.shopHref} className={linkRow}>
                  Chilli powder shop
                </a>
              </li>
            </ul>
          </nav>
        </div>

        <WordmarkTelugu title={site.nameTelugu} className="mt-20 h-auto w-full md:mt-32" />
        <p className="mt-10 type-small text-jute">© {new Date().getFullYear()} {site.legalName}</p>
      </div>
    </footer>
  );
}
