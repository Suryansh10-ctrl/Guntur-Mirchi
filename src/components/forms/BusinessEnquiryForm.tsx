'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import {
  businessEnquirySchema,
  type BusinessEnquiryInput,
} from '@/lib/validation/schemas';
import { ENQUIRY_TYPE_LABELS, QUANTITY_UNIT_LABELS } from '@/lib/market/utils';

interface BusinessEnquiryFormProps {
  defaultVariety?: string;
  defaultType?: BusinessEnquiryInput['enquiryType'];
  varietyOptions: { slug: string; name: string }[];
}

export function BusinessEnquiryForm({
  defaultVariety,
  defaultType = 'bulk_purchase',
  varietyOptions,
}: BusinessEnquiryFormProps) {
  const [submitState, setSubmitState] = useState<
    | { kind: 'idle' }
    | { kind: 'success'; referenceCode: string; notificationSent: boolean }
    | { kind: 'error'; message: string }
  >({ kind: 'idle' });

  const matchedVariety = defaultVariety
    ? varietyOptions.find(
        (v) =>
          v.slug.toLowerCase() === defaultVariety.toLowerCase() ||
          v.name.toLowerCase() === defaultVariety.toLowerCase()
      )?.name ?? defaultVariety
    : '';

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BusinessEnquiryInput>({
    resolver: zodResolver(businessEnquirySchema),
    defaultValues: {
      fullName: '',
      company: '',
      email: '',
      phone: '',
      country: '',
      enquiryType: defaultType,
      productOrVariety: matchedVariety,
      estimatedQuantity: undefined,
      quantityUnit: 'metric_ton',
      message: '',
      consentAccepted: undefined as unknown as true,
      website: '',
    },
  });

  const onSubmit = async (values: BusinessEnquiryInput) => {
    setSubmitState({ kind: 'idle' });
    try {
      const resp = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const json = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        setSubmitState({
          kind: 'error',
          message:
            json.error ||
            'Unable to submit your enquiry right now. Please verify your details and try again.',
        });
        return;
      }
      setSubmitState({
        kind: 'success',
        referenceCode: json.referenceCode || 'GM-SUBMITTED',
        notificationSent: Boolean(json.notificationSent),
      });
      reset();
    } catch {
      setSubmitState({
        kind: 'error',
        message: 'Network error while submitting your enquiry. Please try again.',
      });
    }
  };

  if (submitState.kind === 'success') {
    return (
      <div className="border border-[#2e6b46]/45 bg-[#2e6b46]/5 p-6 sm:p-8 space-y-4">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="h-6 w-6 text-[#2e6b46] shrink-0 mt-0.5" />
          <div className="space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl text-dark">
              Enquiry Recorded
            </h2>
            <p className="text-sm text-muted-umber leading-relaxed">
              Your business enquiry has been saved with reference number{' '}
              <span className="font-mono font-semibold text-dark tabular-nums">
                {submitState.referenceCode}
              </span>
              . Keep this reference for follow-up correspondence.
            </p>
            {!submitState.notificationSent && (
              <p className="text-xs text-[#6e3d21] bg-[#a66b46]/15 border-l-2 border-[#8a5232] px-3 py-2">
                Note: Your enquiry is saved in the database, though automated email
                notification is not yet configured in this environment.
              </p>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSubmitState({ kind: 'idle' })}
          className="border border-dark px-4 py-2.5 text-xs uppercase tracking-[0.14em] text-dark hover:bg-dark hover:text-ivory transition-colors cursor-pointer"
        >
          Submit Another Enquiry
        </button>
      </div>
    );
  }

  const fieldBase =
    'w-full border border-ivory-border bg-white/80 px-3.5 py-2.5 text-sm text-dark placeholder:text-muted-umber/70 focus:border-chilli focus:outline-none focus:ring-1 focus:ring-chilli transition-colors';
  const labelBase =
    'block text-xs font-medium uppercase tracking-[0.14em] text-muted-umber mb-1.5';

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="surface-ivory space-y-6"
    >
      {submitState.kind === 'error' && (
        <div
          role="alert"
          className="flex items-start gap-2.5 border-l-2 border-chilli bg-chilli/10 px-4 py-3 text-sm text-[#661921]"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{submitState.message}</span>
        </div>
      )}

      {/* Honeypot anti-spam field — hidden from humans & screen readers */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="fullName" className={labelBase}>
            Full Name *
          </label>
          <input
            id="fullName"
            type="text"
            autoComplete="name"
            placeholder="Your full name"
            className={fieldBase}
            {...register('fullName')}
          />
          {errors.fullName && (
            <p className="mt-1 text-xs text-chilli">{errors.fullName.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="company" className={labelBase}>
            Company / Trading Firm *
          </label>
          <input
            id="company"
            type="text"
            autoComplete="organization"
            placeholder="Company name"
            className={fieldBase}
            {...register('company')}
          />
          {errors.company && (
            <p className="mt-1 text-xs text-chilli">{errors.company.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="email" className={labelBase}>
            Business Email *
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="name@company.com"
            className={fieldBase}
            {...register('email')}
          />
          {errors.email && (
            <p className="mt-1 text-xs text-chilli">{errors.email.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="phone" className={labelBase}>
            Phone / WhatsApp *
          </label>
          <input
            id="phone"
            type="tel"
            autoComplete="tel"
            placeholder="+91 00000 00000"
            className={fieldBase}
            {...register('phone')}
          />
          {errors.phone && (
            <p className="mt-1 text-xs text-chilli">{errors.phone.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="country" className={labelBase}>
            Country *
          </label>
          <input
            id="country"
            type="text"
            autoComplete="country-name"
            placeholder="e.g. India, UAE, USA"
            className={fieldBase}
            {...register('country')}
          />
          {errors.country && (
            <p className="mt-1 text-xs text-chilli">{errors.country.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="enquiryType" className={labelBase}>
            Enquiry Type *
          </label>
          <select id="enquiryType" className={fieldBase} {...register('enquiryType')}>
            {Object.entries(ENQUIRY_TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          {errors.enquiryType && (
            <p className="mt-1 text-xs text-chilli">{errors.enquiryType.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="productOrVariety" className={labelBase}>
            Product or Variety *
          </label>
          <input
            id="productOrVariety"
            list="gm-variety-options"
            placeholder="Select or type variety / product"
            className={fieldBase}
            {...register('productOrVariety')}
          />
          <datalist id="gm-variety-options">
            {varietyOptions.map((v) => (
              <option key={v.slug} value={v.name} />
            ))}
            <option value="Whole Dried Red Chillies" />
            <option value="Stemless Dried Red Chillies" />
            <option value="Bulk Chilli Powder" />
            <option value="Crushed Chilli Flakes" />
          </datalist>
          {errors.productOrVariety && (
            <p className="mt-1 text-xs text-chilli">{errors.productOrVariety.message}</p>
          )}
        </div>

        <div className="grid grid-cols-5 gap-3">
          <div className="col-span-3">
            <label htmlFor="estimatedQuantity" className={labelBase}>
              Estimated Quantity *
            </label>
            <input
              id="estimatedQuantity"
              type="number"
              min="1"
              step="any"
              placeholder="e.g. 20"
              className={`${fieldBase} tabular-nums`}
              {...register('estimatedQuantity')}
            />
            {errors.estimatedQuantity && (
              <p className="mt-1 text-xs text-chilli">{errors.estimatedQuantity.message}</p>
            )}
          </div>
          <div className="col-span-2">
            <label htmlFor="quantityUnit" className={labelBase}>
              Unit *
            </label>
            <select id="quantityUnit" className={fieldBase} {...register('quantityUnit')}>
              {Object.entries(QUANTITY_UNIT_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div>
        <label htmlFor="message" className={labelBase}>
          Requirement Details *
        </label>
        <textarea
          id="message"
          rows={5}
          placeholder="Specify stem/stemless preference, packing size, target moisture/lab requirements, delivery port or city, and timeline."
          className={fieldBase}
          {...register('message')}
        />
        {errors.message && (
          <p className="mt-1 text-xs text-chilli">{errors.message.message}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <label className="flex items-start gap-2.5 text-sm text-muted-umber cursor-pointer">
          <input
            type="checkbox"
            className="mt-1 h-4 w-4 accent-[#761e27] shrink-0"
            {...register('consentAccepted')}
          />
          <span>
            I consent to Guntur Mirchi storing this enquiry to respond to my business
            request, as described in the{' '}
            <Link
              href="/privacy-policy"
              className="text-chilli underline underline-offset-4 hover:text-dark"
            >
              Privacy Policy
            </Link>
            .
          </span>
        </label>
        {errors.consentAccepted && (
          <p className="text-xs text-chilli">{errors.consentAccepted.message}</p>
        )}
      </div>

      <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-ivory-border">
        <p className="text-xs text-muted-umber">
          Fields marked * are required. Protected by rate limiting and honeypot filtering.
        </p>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center gap-2 bg-chilli hover:bg-chilli-hover disabled:opacity-60 text-ivory px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] transition-colors cursor-pointer"
        >
          {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          {isSubmitting ? 'Submitting…' : 'Submit Business Enquiry'}
        </button>
      </div>
    </form>
  );
}
