import { WhatsAppIcon } from '@/components/icons';
import { copy } from '@/lib/prices/copy';
import { site } from '@/lib/site';

/** Nothing to show at all: the sheet cannot be read and there is no saved copy. */
export function NoRates({ children }: { children?: React.ReactNode }) {
  const ask = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(copy.en.getRatesText)}`;
  return (
    <section className="bg-chilli text-husk">
      <div className="wrap flex min-h-[70vh] flex-col justify-end pt-24 pb-14 md:pb-24">
        <h1 className="max-w-[16ch] type-hero">We cannot show the rates right now.</h1>
        <p className="mt-6 max-w-[48ch] type-lead">
          The rate sheet did not answer, and there is no saved copy to show instead. Ask us on WhatsApp or by phone.
        </p>
        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
          <a href={ask} className="btn bg-husk text-soil">
            <span className="flex items-center justify-center gap-3">
              <WhatsAppIcon className="-my-2 size-6" /> {copy.en.getRates}
            </span>
          </a>
          <a href={site.phoneHref} className="inline-flex min-h-11 items-center tabular-nums link">
            Call {site.phone}
          </a>
          {children}
        </div>
      </div>
    </section>
  );
}
