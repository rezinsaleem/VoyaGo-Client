import { describe, expect, it } from 'vitest';
import { clockText, departureOf, wallClockIso } from './schedule';

describe('departureOf', () => {
  it('rebuilds the local departure from the stored day and time', () => {
    const d = departureOf('2026-12-24T00:00:00.000Z', '02:15 PM');
    expect([d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes()]).toEqual([
      2026, 11, 24, 14, 15,
    ]);
  });

  it('round-trips through what the API is sent', () => {
    const d = departureOf('2026-12-24T00:00:00.000Z', '06:30 AM');
    expect(wallClockIso(d).slice(0, 10)).toBe('2026-12-24');
    expect(clockText(d)).toBe('06:30 AM');
  });
});
