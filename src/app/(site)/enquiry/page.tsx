import type { Metadata } from 'next';
import { EnquiryForm } from '@/components/enquiry/enquiry-form';
import { BreadcrumbData } from '@/components/json-ld';
import { fromLink } from '@/lib/enquiry';
import { mailReady } from '@/lib/mail';
import { sendEnquiry } from './actions';

export const metadata: Metadata = {
  title: 'Request a quote for dried red chilli',
  description: 'Tell us which chilli you need, how much, and where it goes. By form, WhatsApp, email or phone.',
  alternates: { canonical: '/enquiry' },
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function EnquiryPage({ searchParams }: Props) {
  const initial = fromLink(await searchParams);
  return (
    <>
      <BreadcrumbData trail={[{ name: 'Request a quote', path: '/enquiry' }]} />
      <EnquiryForm
        key={JSON.stringify(initial)}
        initial={initial}
        connected={mailReady()}
        send={sendEnquiry}
        heading={
          <div className="px-4 pt-10 pb-9 max-lg:bg-chilli max-lg:text-husk md:pr-8 md:pl-[var(--gutter)] lg:pt-16 lg:pb-8">
            <h1 className="type-page">Request a quote</h1>
            <p className="mt-5 max-w-[44ch] type-lead">
              Tell us what you know. A variety and a quantity are enough to start.
            </p>
          </div>
        }
        sampleNote="The sample is free. You pay the courier."
      />
      <div className="h-3 md:h-6" />
    </>
  );
}
