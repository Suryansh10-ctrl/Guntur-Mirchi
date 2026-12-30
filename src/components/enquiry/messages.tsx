import type { ReactNode, Ref } from 'react';
import { site } from '@/lib/site';

/** Why a message did not go, in words that say what to do now. */
export const failures = {
  inbox: 'Your enquiry was not sent: our email service did not accept it. Your answers are still here. Send them by WhatsApp or email instead.',
  refused: 'Your enquiry was not sent: it looked like an automatic one. Wait a few seconds and send it again, or use WhatsApp.',
  busy: 'Your enquiry was not sent: several came from your connection in a few minutes. Try again in ten minutes, or use WhatsApp now.',
};

/** A message beside the send button. */
export const Notice = ({ children }: { children: ReactNode }) => <p className="bg-paper p-4 text-soil">{children}</p>;

export const Problems = ({ count }: { count: number }) => (
  <Notice>
    {count === 1 ? 'One answer needs a change. It is marked in the form.' : `${count} answers need a change. They are marked in the form.`}
  </Notice>
);

/** Shown only after the email service has accepted the enquiry. */
export function SentMessage({ message, titleRef, level = 'h1' }: { message: string; titleRef?: Ref<HTMLHeadingElement>; level?: 'h1' | 'h3' }) {
  const Title = level;
  const Second = level === 'h1' ? 'h2' : 'h4';
  return (
    <section className="bg-chilli text-husk">
      <div className={`wrap grid content-between gap-x-6 gap-y-14 pt-14 pb-10 md:grid-cols-12 md:pt-24 md:pb-16 ${level === 'h1' ? 'min-h-[70vh]' : ''}`}>
        <Title ref={titleRef} tabIndex={-1} className="max-w-[14ch] type-page outline-none! md:col-span-12">
          Your enquiry is on its way to our inbox
        </Title>
        <div className="md:col-span-5">
          <p className="max-w-[44ch]">
            We reply to the phone number or email address you gave. If it is urgent, call{' '}
            <a href={site.phoneHref} className="whitespace-nowrap tabular-nums link">
              {site.phone}
            </a>
            .
          </p>
        </div>
        <div className="md:col-span-6 md:col-start-7">
          <Second className="type-name">What you sent</Second>
          <p className="mt-4 leading-[1.6] break-words whitespace-pre-line">{message}</p>
        </div>
      </div>
    </section>
  );
}
