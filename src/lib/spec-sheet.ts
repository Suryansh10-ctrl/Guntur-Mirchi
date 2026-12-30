import { createHash } from 'node:crypto';
import { site } from './site';
import { aflatoxinEu, powderLimits, wholeLimits } from './standards';
import { varieties } from './varieties';

/** Changes whenever a fact on the spec sheet changes. A test compares it with the PDF that was last made. */
export function specSheetVersion(): string {
  const facts = { varieties, wholeLimits, powderLimits, aflatoxinEu, legalName: site.legalName, address: site.address, phone: site.phone, email: site.email };
  return createHash('sha256').update(JSON.stringify(facts)).digest('hex').slice(0, 12);
}
