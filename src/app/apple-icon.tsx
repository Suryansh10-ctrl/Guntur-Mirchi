import { ImageResponse } from 'next/og';
import { symbol } from '@/components/brand/paths';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{ display: 'flex', width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center', background: '#8F1D18' }}
      >
        <svg width="116" height="116" viewBox={symbol.viewBox}>
          <path fill="#EFE8DA" d={symbol.d} />
        </svg>
      </div>
    ),
    size,
  );
}
