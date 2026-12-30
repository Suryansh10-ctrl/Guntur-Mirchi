/** Where addresses of the old site lead now. Search results, WhatsApp chats and printed cards still use them. */

export const oldPages: Record<string, string> = {
  '/index.html': '/',
  '/privacy-policy.html': '/privacy',
  '/terms-conditions.html': '/terms',
  '/shipping-policy.html': '/shipping',
  '/cancellation-refund.html': '/refunds',
};

/** The part after # never reaches the server, so a small script on the homepage reads these. */
export const oldHashes: Record<string, string> = {
  teja: '/varieties/teja-s17',
  sannam: '/varieties/334-sannam',
  '341': '/varieties/341',
  byadgi: '/varieties/byadgi',
  dd: '/varieties/devanur-deluxe',
  varieties: '/varieties',
  'live-rates': '/prices',
  snapshot: '/prices',
  about: '/about',
  contact: '/contact',
  'order-form': '/enquiry',
};
