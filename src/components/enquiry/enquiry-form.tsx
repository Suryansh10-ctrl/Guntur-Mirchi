'use client';

import {
  type ChangeEvent,
  type FocusEvent,
  type FormEvent,
  type ReactNode,
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
} from 'react';
import type { EnquiryResult } from '@/app/(site)/enquiry/actions';
import { CheckIcon, WhatsAppIcon } from '@/components/icons';
import {
  buyerTypes,
  checkEnquiry,
  emailHref,
  type Enquiry,
  type EnquiryErrors,
  enquiryFields,
  enquiryMessage,
  grades,
  units,
  whatsappHref,
} from '@/lib/enquiry';
import { site } from '@/lib/site';
import { soldAs, varieties, varietyBy } from '@/lib/varieties';
import { useDraft } from './draft';
import { chip, Field, Group, Select, Tick, varietyPlot } from './fields';
import { failures, Notice, Problems, SentMessage } from './messages';

interface Props {
  initial: Enquiry;
  /** True only when the site has a real inbox to send to. */
  connected: boolean;
  send: (state: EnquiryResult, form: FormData) => Promise<EnquiryResult>;
  heading: ReactNode;
  sampleNote: ReactNode;
}

export function EnquiryForm({ initial, connected, send, heading, sampleNote }: Props) {
  const [result, submit, pending] = useActionState(send, { status: 'idle' });
  // If the form was sent before the script had loaded, the answers come back with the result.
  const [start] = useState('values' in result ? result.values : initial);
  const { values, set: save, blank, forget } = useDraft(start);
  const [tried, setTried] = useState(result.status === 'invalid');
  const [errors, setErrors] = useState<EnquiryErrors | null>(null);
  const shown = errors ?? (result.status === 'invalid' ? result.errors : {});
  const problems = enquiryFields.filter((field) => shown[field]);

  const form = useRef<HTMLFormElement>(null);
  const opened = useRef<HTMLInputElement>(null);
  const done = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (opened.current) opened.current.value = String(Date.now());
  }, []);

  useEffect(() => {
    if (result.status === 'sent') {
      forget();
      done.current?.focus();
    }
  }, [result, forget]);

  const set =
    (field: keyof Enquiry) => (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      save(field, event.target.value);
      if (shown[field]) setErrors({ ...shown, [field]: undefined });
    };

  /** After leaving a field, point out a wrong answer. A missing one can wait until sending. */
  const check = (field: keyof Enquiry) => (event: FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (event.target.value.trim()) setErrors({ ...shown, [field]: checkEnquiry(values)[field] });
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;
    const found = checkEnquiry(values);
    const first = enquiryFields.find((field) => found[field]);
    setErrors(found);
    setTried(Boolean(first));
    if (first) form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    else {
      const data = new FormData(event.currentTarget);
      startTransition(() => submit(data));
    }
  };

  const message = enquiryMessage(values);
  const [title, ...lines] = message.split('\n');
  const tone = varietyBy(values.variety)?.tone ?? 'bg-chilli';

  if (result.status === 'sent') {
    return <SentMessage message={result.message} titleRef={done} />;
  }

  return (
    <form ref={form} action={submit} onSubmit={onSubmit} noValidate className="grid gap-3 md:gap-6 lg:grid-cols-12">
      <div className="grid content-start gap-3 md:gap-6 lg:col-span-7">
        {heading}

        <Group title="Who you are">
          <fieldset>
            <legend className="text-base text-umber">I am a</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {buyerTypes.map((type) => (
                <label key={type.id} className={chip}>
                  <input type="radio" name="type" value={type.id} checked={values.type === type.id} onChange={set('type')} className="sr-only" />
                  <span className="cap">{type.label}</span>
                </label>
              ))}
            </div>
            <p className="mt-3 min-h-[1.6em] text-base text-umber">{buyerTypes.find((t) => t.id === values.type)?.text}</p>
          </fieldset>
          <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2">
            <Field name="name" label="Your name" error={shown.name}>
              {(wiring) => (
                <input {...wiring} type="text" autoComplete="name" required={connected} value={values.name} onChange={set('name')} onBlur={check('name')} className="field" />
              )}
            </Field>
            <Field name="company" label="Company, if you have one" error={shown.company}>
              {(wiring) => (
                <input {...wiring} type="text" autoComplete="organization" value={values.company} onChange={set('company')} onBlur={check('company')} className="field" />
              )}
            </Field>
          </div>
        </Group>

        <Group title="What you need" text="Leave out what you do not know yet.">
          <fieldset>
            <legend className="text-base text-umber">Variety</legend>
            <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {[...varieties.map((v) => ({ id: v.id, name: v.name, look: `${v.tone} text-husk` })), { id: '', name: 'Not sure yet', look: 'border border-soil/50' }].map(
                (choice) => (
                  <label
                    key={choice.id}
                    className={`${choice.look} ${varietyPlot}`}
                  >
                    <input type="radio" name="variety" value={choice.id} checked={values.variety === choice.id} onChange={set('variety')} className="peer sr-only" />
                    <span className="px-1 pb-1 leading-tight">{choice.name}</span>
                    <CheckIcon className="invisible size-6 shrink-0 peer-checked:visible" />
                  </label>
                ),
              )}
            </div>
          </fieldset>
          <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2">
            <Field name="form" label="Form">
              {(wiring) => (
                <Select>
                  <select {...wiring} value={values.form} onChange={set('form')} className="field pr-8">
                    <option value="">Not sure yet</option>
                    {soldAs.map((form) => (
                      <option key={form}>{form}</option>
                    ))}
                  </select>
                </Select>
              )}
            </Field>
            <Field name="grade" label="Grade">
              {(wiring) => (
                <Select>
                  <select {...wiring} value={values.grade} onChange={set('grade')} className="field pr-8">
                    <option value="">Not sure yet</option>
                    {grades.map((grade) => (
                      <option key={grade}>{grade}</option>
                    ))}
                  </select>
                </Select>
              )}
            </Field>
            <div className="grid grid-cols-[1fr_8.5rem] items-start gap-4 sm:col-span-2">
              <Field name="quantity" label="Quantity" error={shown.quantity}>
                {(wiring) => (
                  <input {...wiring} type="text" inputMode="decimal" autoComplete="off" value={values.quantity} onChange={set('quantity')} onBlur={check('quantity')} className="field tabular-nums" />
                )}
              </Field>
              <Field name="unit" label="Unit">
                {(wiring) => (
                  <Select>
                    <select {...wiring} value={values.unit} onChange={set('unit')} className="field pr-8">
                      {units.map((unit) => (
                        <option key={unit}>{unit}</option>
                      ))}
                    </select>
                  </Select>
                )}
              </Field>
            </div>
          </div>
          <div>
            <Tick name="sample" value="yes" checked={values.sample === 'yes'} onChange={(on) => save('sample', on ? 'yes' : '')}>
              I want a sample before I decide
            </Tick>
            <p className="mt-2 text-base">{sampleNote}</p>
          </div>
          <Field name="note" label="Anything else, such as packing, moisture or a loading date" error={shown.note}>
            {(wiring) => <textarea {...wiring} rows={3} value={values.note} onChange={set('note')} onBlur={check('note')} className="field py-3" />}
          </Field>
        </Group>

        <Group title="Where it goes">
          <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2">
            <Field name="country" label="Country" error={shown.country}>
              {(wiring) => (
                <input {...wiring} type="text" autoComplete="country-name" value={values.country} onChange={set('country')} onBlur={check('country')} className="field" />
              )}
            </Field>
            <Field name="destination" label="City or port" error={shown.destination}>
              {(wiring) => (
                <input {...wiring} type="text" autoComplete="off" value={values.destination} onChange={set('destination')} onBlur={check('destination')} className="field" />
              )}
            </Field>
          </div>
        </Group>

        <Group title="How to reach you" text="One of the two is enough.">
          <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2">
            <Field name="phone" label="Phone or WhatsApp" hint="With the country code" error={shown.phone}>
              {(wiring) => (
                <input {...wiring} type="tel" autoComplete="tel" value={values.phone} onChange={set('phone')} onBlur={check('phone')} className="field tabular-nums" />
              )}
            </Field>
            <Field name="email" label="Email address" error={shown.email}>
              {(wiring) => (
                <input {...wiring} type="email" autoComplete="email" value={values.email} onChange={set('email')} onBlur={check('email')} className="field" />
              )}
            </Field>
          </div>
          <div>
            <Tick name="offers" value="yes" checked={values.offers === 'yes'} onChange={(on) => save('offers', on ? 'yes' : '')}>
              You may email me about new products and offers
            </Tick>
            <p className="mt-2 text-base">Leave it empty and we only answer this enquiry.</p>
          </div>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-2 text-base text-umber">
            <p className="max-w-[44ch]">Your answers stay in this browser tab until you send them or close it.</p>
            <button
              type="button"
              onClick={() => {
                blank();
                setErrors({});
                setTried(false);
              }}
              className="min-h-11 cursor-pointer text-soil link"
            >
              Clear the form
            </button>
          </div>
        </Group>

        {/* For scripts that fill in everything they find. People and screen readers never meet it. */}
        <div hidden>
          <label>
            Leave this empty
            <input type="text" name="website" tabIndex={-1} autoComplete="off" />
          </label>
          <input ref={opened} type="hidden" name="opened" />
        </div>
      </div>

      <div className={`${tone} text-husk transition-colors duration-300 lg:col-span-5`}>
        <div className="flex flex-col justify-between gap-10 px-4 py-9 md:px-8 md:py-12 lg:sticky lg:top-0 lg:max-h-dvh lg:min-h-[min(calc(100dvh-5rem),52rem)] lg:pr-[var(--gutter)]">
          <div className="flex min-h-0 flex-col">
            <h2 className="type-section">Your message</h2>
            <div className="mt-6 min-h-0 overflow-y-auto text-xl leading-[1.6] break-words" tabIndex={0} role="region" aria-label="Your message so far">
              <p>{title}</p>
              {lines.length ? (
                <p className="whitespace-pre-line">{lines.join('\n')}</p>
              ) : (
                <p className="mt-2 max-w-[34ch] text-base">Your answers appear here as you write them.</p>
              )}
            </div>
          </div>
          <div className="grid gap-4">
            <div role="alert">
              {tried && problems.length > 0 && <Problems count={problems.length} />}
              {result.status === 'failed' && !pending && <Notice>{failures[result.reason]}</Notice>}
            </div>
            {connected ? (
              <button type="submit" aria-disabled={pending} className="btn cursor-pointer bg-husk text-soil aria-disabled:cursor-default">
                {pending ? 'Sending your enquiry' : 'Send enquiry'}
              </button>
            ) : (
              <p className="max-w-[40ch]">
                Send this from your own WhatsApp or email. The page itself sends nothing.
              </p>
            )}
            <div className={`grid gap-4 ${connected ? 'sm:grid-cols-2' : ''}`}>
              <a href={whatsappHref(message)} className={`btn ${connected ? 'border border-husk' : 'bg-husk text-soil'}`}>
                <span className="flex items-center justify-center gap-3">
                  <WhatsAppIcon className="-my-2 size-6" /> {connected ? 'WhatsApp' : 'Open in WhatsApp'}
                </span>
              </a>
              <a href={emailHref(message)} className="btn border border-husk">
                {connected ? 'Your email' : 'Open in email'}
              </a>
            </div>
            <a href={site.phoneHref} className="flex min-h-11 items-center justify-self-start tabular-nums link">
              Or call {site.phone}
            </a>
          </div>
        </div>
      </div>
    </form>
  );
}
