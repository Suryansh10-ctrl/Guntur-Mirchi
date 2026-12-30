import Form from 'next/form';
import { ChevronIcon } from '@/components/icons';
import { units } from '@/lib/enquiry';
import { varieties } from '@/lib/varieties';

const label = 'block type-small text-umber';

/** Opens /enquiry with these answers filled in. On a phone it asks for the variety only. */
export function EnquiryBar() {
  return (
    <Form
      action="/enquiry"
      aria-label="Request a quote"
      className="grid w-full grid-cols-[1fr_auto] items-center gap-3 text-soil md:grid-cols-[1.2fr_1.2fr_1.2fr_auto] md:gap-7"
    >
      <label className="relative block">
        <span className={label}>Variety</span>
        <select name="variety" defaultValue="" className="field h-9 min-h-0 pr-8 md:h-10">
          <option value="">Any variety</option>
          {varieties.map((v) => (
            <option key={v.id} value={v.id}>
              {v.name}
            </option>
          ))}
        </select>
        <ChevronIcon className="pointer-events-none absolute right-1 bottom-2 size-5" />
      </label>
      <div className="grid grid-cols-[1fr_auto] items-end gap-3 max-md:hidden">
        <label className="block">
          <span className={label}>Quantity</span>
          <input name="quantity" type="number" min="0" step="any" inputMode="decimal" className="field h-10 min-h-0" />
        </label>
        <label className="relative block">
          <span className="sr-only">Unit</span>
          <select name="unit" defaultValue="bags" className="field h-10 min-h-0 pr-8">
            {units.map((unit) => (
              <option key={unit}>{unit}</option>
            ))}
          </select>
          <ChevronIcon className="pointer-events-none absolute right-1 bottom-2 size-5" />
        </label>
      </div>
      <label className="block max-md:hidden">
        <span className={label}>Destination</span>
        <input name="destination" type="text" maxLength={80} placeholder="City or port" className="field h-10 min-h-0" />
      </label>
      <button type="submit" className="btn cursor-pointer bg-chilli px-5 py-5 text-husk md:px-8 md:py-6">
        Request a quote
      </button>
    </Form>
  );
}
