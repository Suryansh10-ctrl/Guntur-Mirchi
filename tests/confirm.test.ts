import { afterEach, describe, expect, it, vi } from 'vitest';
import { Confirm } from '@/components/confirm';

afterEach(() => vi.unstubAllEnvs());

describe('unconfirmed facts', () => {
  it('stay visible while the site is being built', () => {
    expect(() => Confirm({ children: 'founding year' })).not.toThrow();
  });

  it('stop the launch build', () => {
    vi.stubEnv('SITE_LAUNCH', 'true');
    expect(() => Confirm({ children: 'founding year' })).toThrow('founding year');
  });
});
