import 'server-only';
import { ImageResponse } from 'next/og';

/** Turns one of our SVG pictures into a PNG. */
export function png(svg: string, width: number, height: number, headers?: Record<string, string>) {
  const src = `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
  return new ImageResponse(
    (
      <div style={{ display: 'flex', width, height }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- drawn on the server, not sent to a browser */}
        <img src={src} width={width} height={height} alt="" />
      </div>
    ),
    { width, height, headers },
  );
}
