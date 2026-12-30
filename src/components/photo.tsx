import Image, { getImageProps, type ImageProps } from 'next/image';
import { type PhotoFacts, type PhotoName, photos } from '@/lib/photos';

/** What the picture shows, where, and who took it. Sits on its own small field, so it can always be read. */
export function PhotoCredit({ of, className = '' }: { of: PhotoName; className?: string }) {
  const { caption, by, source, licence }: PhotoFacts = photos[of];
  return (
    <span className={`block bg-soil px-3 py-2 type-small text-husk ${className}`}>
      {caption}. Photo:{' '}
      {licence ? (
        <>
          <a href={source} className="link">
            {by}
          </a>
          ,{' '}
          <a href={licence.href} rel="license" className="link">
            {licence.name}
          </a>
          , cropped, colours adjusted
        </>
      ) : (
        by
      )}
    </span>
  );
}

const corners = {
  'top-left': 'top-0 left-0',
  'top-right': 'top-0 right-0',
  'bottom-left': 'bottom-0 left-0',
  'bottom-right': 'bottom-0 right-0',
};

/** A photograph that fills its plot. With `behind` it lies under the text of the plot around it. */
export function Photo({
  of,
  sizes,
  corner = 'bottom-left',
  className = '',
  position = '50% 50%',
  behind = false,
  first = false,
  close = false,
}: {
  of: PhotoName;
  /** How wide the picture is drawn at each screen size, for the browser to pick a file. */
  sizes: string;
  corner?: keyof typeof corners;
  className?: string;
  /** The part that stays in view when the plot crops the picture. */
  position?: string;
  behind?: boolean;
  /** True for a picture on the first screen: it loads at once. */
  first?: boolean;
  /** True for the upright cut that shows the skin, where the picture has one. */
  close?: boolean;
}) {
  const { src, alt, phone, close: near }: PhotoFacts = photos[of];
  const picture: ImageProps = {
    src: (close && near) || src,
    alt,
    fill: true,
    sizes,
    quality: 60,
    style: { objectFit: 'cover', objectPosition: position },
    ...(first ? { loading: 'eager', fetchPriority: 'high' } : {}),
  };
  return (
    <figure className={`${behind ? 'absolute inset-0' : 'relative'} overflow-hidden ${className}`}>
      {phone && behind ? <Upright picture={picture} phone={phone} /> : <Image {...picture} alt={alt} />}
      <figcaption className={`absolute ${corners[corner]}`}>
        <PhotoCredit of={of} />
      </figcaption>
    </figure>
  );
}

/** Same picture, less to download: an upright phone gets only the part it can show. */
function Upright({ picture, phone }: { picture: ImageProps; phone: NonNullable<PhotoFacts['phone']> }) {
  const { props } = getImageProps(picture);
  const share = phone.width / phone.height;
  const { props: small } = getImageProps({ ...picture, src: phone, sizes: `${Math.ceil(share * 85)}vh` });
  return (
    <picture>
      <source media="(max-aspect-ratio: 13/20)" srcSet={small.srcSet} sizes={small.sizes} />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- alt comes with the props */}
      <img {...props} />
    </picture>
  );
}
