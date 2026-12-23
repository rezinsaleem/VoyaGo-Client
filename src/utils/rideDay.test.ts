import { describe, expect, it } from 'vitest';
import { dayKey, dayLabel } from './rideDay';

describe('ride days', () => {
  it('keys a ride day by its UTC calendar date', () => {
    expect(dayKey('2026-12-24T00:00:00.000Z')).toBe('2026-12-24');
  });

  it('prints the calendar day without shifting it by time zone', () => {
    expect(dayLabel('2026-12-24T00:00:00.000Z')).toMatch(/24 December/);
  });
});
