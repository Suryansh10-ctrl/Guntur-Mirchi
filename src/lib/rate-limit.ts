/**
 * Counts tries per visitor in the memory of this server. It slows down a
 * script that posts the form again and again. It is not shared between servers.
 */
export function rateLimit(most: number, windowMs: number) {
  const tries = new Map<string, number[]>();
  return (key: string, now = Date.now()): boolean => {
    for (const [other, times] of tries) if (now - times.at(-1)! > windowMs) tries.delete(other);
    const recent = (tries.get(key) ?? []).filter((time) => now - time < windowMs);
    if (recent.length >= most) return false;
    tries.set(key, [...recent, now]);
    return true;
  };
}
