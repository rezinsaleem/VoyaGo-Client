import { describe, expect, it } from 'vitest';
import { dayKey, dayLabel, todayKey } from './rideDay';

describe('ride days', () => {
  it('keys a ride day by its UTC calendar date', () => {
    expect(dayKey('2026-12-24T00:00:00.000Z')).toBe('2026-12-24');
  });

  it('prints the calendar day without shifting it by time zone', () => {
    expect(dayLabel('2026-12-24T00:00:00.000Z')).toMatch(/24 December/);
  });

  it("keys today by the local date, so early morning in India isn't yesterday", () => {
    // 1 a.m. local on 24 December; in UTC it may still be the 23rd.
    expect(todayKey(new Date(2026, 11, 24, 1, 0))).toBe('2026-12-24');
  });
});
