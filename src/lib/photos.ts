import type { StaticImageData } from 'next/image';
import containerShipPhone from '@/photos/container-ship-phone.jpg';
import containerShip from '@/photos/container-ship.jpg';
import harvest from '@/photos/harvest.jpg';
import heroYardTall from '@/photos/hero-yard-tall.jpg';
import heroYard from '@/photos/hero-yard.jpg';
import marketSacks from '@/photos/market-sacks.jpg';
import powderPhone from '@/photos/powder-phone.jpg';
import powder from '@/photos/powder.jpg';
import sortingHands from '@/photos/sorting-hands.jpg';
import sortingWomen from '@/photos/sorting-women.jpg';
import winnowing from '@/photos/winnowing.jpg';
import tejaClose from '@/photos/teja-s17-close.jpg';
import teja from '@/photos/teja-s17.jpg';
import sannamClose from '@/photos/334-sannam-close.jpg';
import sannam from '@/photos/334-sannam.jpg';
import no341Close from '@/photos/341-close.jpg';
import no341 from '@/photos/341.jpg';
import byadgiClose from '@/photos/byadgi-close.jpg';
import byadgi from '@/photos/byadgi.jpg';
import devanurClose from '@/photos/devanur-deluxe-close.jpg';
import devanur from '@/photos/devanur-deluxe.jpg';
import type { VarietyId } from './varieties';

export interface PhotoFacts {
  src: StaticImageData;
  /** The middle of the same picture. Upright phones show no more than this when it fills the screen. */
  phone?: StaticImageData;
  /** An upright cut of the same picture, near enough to see the skin. */
  close?: StaticImageData;
  alt: string;
  /** Shown on the picture. Says what and where it is, so nobody takes it for our own yard. */
  caption: string;
  by: string;
  /** Page of the original. Leave out for our own photographs. */
  source?: string;
  /** For pictures that must name their licence. Such a licence also covers our cropped and graded copy. */
  licence?: { name: string; href: string };
  /** Which own photograph will replace it, by its name in CONTENT-TODO.md. */
  standsFor: string;
}

const pexels = (id: number) => `https://www.pexels.com/photo/${id}/`;

/**
 * Licensed photographs from Pexels and Wikimedia Commons, in use until our own exist.
 * To replace one: save the new picture with `node scripts/grade-photo.mjs`,
 * then change its facts here.
 *
 * Each variety has a picture under its own id. Only Byadgi is named as that variety by
 * its photographer. The other four look alike, so their caption says "in place of".
 */
export const photos = {
  heroYard: {
    src: heroYard,
    alt: 'Women under umbrellas turn red chillies on a wide drying ground, seen from directly above',
    caption: 'Drying chillies in West Bengal',
    by: 'Soumayan Biswas',
    source: pexels(33541286),
    standsFor: 'hero-yard',
  },
  harvest: {
    src: harvest,
    alt: 'A heap of freshly picked red chillies, stems still green, spread over bare earth',
    caption: 'Fresh chillies in Andhra Pradesh',
    by: 'Shree_clips B',
    source: pexels(35129825),
    standsFor: 'market-floor',
  },
  sortingWomen: {
    src: sortingWomen,
    alt: 'Four women sit on a field of drying chillies and sort them into buckets and a steel bowl',
    caption: 'Sorting chillies in Bangladesh',
    by: 'Zunaid Hasan',
    source: pexels(37386773),
    standsFor: 'sorting-hands',
  },
  sortingHands: {
    src: sortingHands,
    alt: 'A man’s hands pick through red chillies on a white sheet, seen from above',
    caption: 'Sorting red chillies by hand',
    by: 'Sabian Mahmud',
    source: pexels(11477880),
    standsFor: 'sorting-hands',
  },
  winnowing: {
    src: winnowing,
    alt: 'A worker tips a pan of red chillies from shoulder height, and the wind carries them as they fall',
    caption: 'Winnowing in West Bengal',
    by: 'Ranit Das',
    source: pexels(33573298),
    standsFor: 'jute-stack',
  },
  marketSacks: {
    src: marketSacks,
    alt: 'Open white sacks filled to the brim with dried red chillies',
    caption: 'Dried chillies at an Indian market',
    by: 'Marek Piwnicki',
    source: pexels(31346441),
    standsFor: 'market-floor',
  },
  powder: {
    src: powder,
    phone: powderPhone,
    alt: 'Ground paprika from very close, with deep shadow between the grains',
    caption: 'Ground paprika, not our chilli powder',
    by: 'Eva Bronzini',
    source: pexels(6104650),
    standsFor: 'powder-texture',
  },
  containerShip: {
    src: containerShip,
    phone: containerShipPhone,
    alt: 'A loaded container ship on dark water, seen from directly above',
    caption: 'Container ship near Naples',
    by: 'Kelly',
    source: pexels(12530458),
    standsFor: 'loading',
  },
  'teja-s17': {
    src: teja,
    close: tejaClose,
    alt: 'Small, slender, bright red chillies drying in hard sun',
    caption: 'Dried red chillies, shown in place of Teja S17',
    by: 'Yogendra Singh',
    source: pexels(9892322),
    standsFor: 'variety-teja-s17',
  },
  '334-sannam': {
    src: sannam,
    close: sannamClose,
    alt: 'Glossy dried red chillies with long pale stems, piled close together',
    caption: 'Dried red chillies, shown in place of 334 Sannam',
    by: 'Mobile Photography',
    source: pexels(6902055),
    standsFor: 'variety-334-sannam',
  },
  '341': {
    src: no341,
    close: no341Close,
    alt: 'A heap of dark red dried chillies in low, warm light',
    caption: 'Dried red chillies, shown in place of 341',
    by: 'Hridyaksh Gejwal',
    source: pexels(35068971),
    standsFor: 'variety-341',
  },
  byadgi: {
    src: byadgi,
    close: byadgiClose,
    alt: 'Long, deeply wrinkled dried Byadgi chillies',
    caption: 'Dried Byadgi chillies',
    by: 'Msclrfl22',
    source: 'https://commons.wikimedia.org/wiki/File:Byadagi_Menasinakaayi.jpg',
    licence: { name: 'CC BY-SA 3.0', href: 'https://creativecommons.org/licenses/by-sa/3.0/' },
    standsFor: 'variety-byadgi',
  },
  'devanur-deluxe': {
    src: devanur,
    close: devanurClose,
    alt: 'Long, dark red, half wrinkled dried chillies in a heap',
    caption: 'Dried red chillies, shown in place of Devanur Deluxe',
    by: 'Doğan Alpaslan Demir',
    source: pexels(40427304),
    standsFor: 'variety-devanur-deluxe',
  },
} satisfies Record<string, PhotoFacts> & Record<VarietyId, PhotoFacts>;

/** The same picture cropped for phones held upright. */
export const heroYardPhone: StaticImageData = heroYardTall;

export type PhotoName = keyof typeof photos;
