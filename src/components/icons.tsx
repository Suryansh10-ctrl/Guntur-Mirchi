import type { ReactNode } from 'react';

/** One set, 1.5px line on a 24px grid. Used only where the icon carries meaning. */
function Icon({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

type Props = { className?: string };

export const MenuIcon = (p: Props) => (
  <Icon {...p}>
    <path d="M3 8h18M3 16h18" />
  </Icon>
);
export const CloseIcon = (p: Props) => (
  <Icon {...p}>
    <path d="M5 5l14 14M19 5 5 19" />
  </Icon>
);
export const ArrowIcon = (p: Props) => (
  <Icon {...p}>
    <path d="M3 12h17M14 6l6 6-6 6" />
  </Icon>
);
export const CheckIcon = (p: Props) => (
  <Icon {...p}>
    <path d="M4 12.5l5.5 5.5L20 6.5" />
  </Icon>
);
export const ChevronIcon = (p: Props) => (
  <Icon {...p}>
    <path d="M5 9l7 7 7-7" />
  </Icon>
);
export const WhatsAppIcon = (p: Props) => (
  <Icon {...p}>
    <path d="M3.500 20.500l1.300-4.300A8.700 8.700 0 1 1 8 19.300Z" />
    <path d="M9 8.200c-.6 3.600 3.200 7.200 6.700 6.700l.6-1.900-2.200-1.100-1 1c-1.100-.5-1.900-1.300-2.300-2.300l1-1L10.800 7.500Z" />
  </Icon>
);
