/** Business details from the current site. Items still to be confirmed are in CONTENT-TODO.md. */
export const site = {
  name: 'Guntur Mirchi',
  legalName: 'Guntur Mirchi Company',
  url: 'https://gunturmirchi.in',
  nameTelugu: 'గుంటూరు మిర్చి',
  phone: '+91 93905 72590',
  phoneHref: 'tel:+919390572590',
  whatsapp: '919390572590',
  email: 'dev@olentratechnologies.com',
  address: ['1st Floor, 24-11-158', 'Patnam Bazaar', 'Guntur, Andhra Pradesh 522003'],
  hours: 'Monday to Saturday, 10 am to 6 pm IST',
  mapHref: 'https://www.google.com/maps/search/?api=1&query=Patnam+Bazaar+Guntur+522003',
  shopHref: 'https://chillipowder.gunturmirchi.in/',
  shopPhone: '+91 81797 30930',
  shopPhoneHref: 'tel:+918179730930',
} as const;

/** What every page tells WhatsApp and other apps about itself. Pages that add their own details spread this first. */
export const social = { siteName: site.name, locale: 'en_IN', type: 'website' } as const;

/** Made from /spec-sheet with `npm run spec-sheet`. */
export const specSheetHref = '/downloads/guntur-mirchi-spec-sheet.pdf';

export const mainNav = [
  { href: '/prices', label: 'Prices' },
  { href: '/varieties', label: 'Varieties' },
  { href: '/quality', label: 'Quality' },
  { href: '/export', label: 'Export' },
  { href: '/insights', label: 'Insights' },
  { href: '/about', label: 'About' },
] as const;

export const policyNav = [
  { href: '/privacy', label: 'Privacy' },
  { href: '/terms', label: 'Terms' },
  { href: '/shipping', label: 'Shipping' },
  { href: '/refunds', label: 'Refunds' },
] as const;

