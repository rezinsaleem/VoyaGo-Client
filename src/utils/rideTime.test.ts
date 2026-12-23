import { describe, expect, it } from 'vitest';
import { arrivalTime, departureTime, parseClock, parseDuration } from './rideTime';

describe('parseClock', () => {
  it('reads 12- and 24-hour times in the formats browsers produce', () => {
    expect(parseClock('02:30 PM')).toBe(14 * 60 + 30);
    expect(parseClock('2:30 pm')).toBe(14 * 60 + 30);
    expect(parseClock('12:05 AM')).toBe(5);
    expect(parseClock('12:05 p.m.')).toBe(12 * 60 + 5);
    expect(parseClock('14:30')).toBe(14 * 60 + 30);
  });
  it('rejects anything else', () => {
    expect(parseClock('')).toBeNull();
    expect(parseClock('25:00')).toBeNull();
    expect(parseClock('13:00 PM')).toBeNull();
  });
});

describe('parseDuration', () => {
  it("reads Google's duration text", () => {
    expect(parseDuration('45 mins')).toBe(45);
    expect(parseDuration('1 hour 5 mins')).toBe(65);
    expect(parseDuration('6 hours 2 mins')).toBe(362);
    expect(parseDuration('3 hours')).toBe(180);
    expect(parseDuration('1 day 2 hours')).toBe(1560);
  });
  it('returns null for unreadable text', () => {
    expect(parseDuration('')).toBeNull();
  });
});

describe('arrivalTime', () => {
  it('adds the duration to the departure time', () => {
    expect(arrivalTime('02:17 PM', '6 hours 2 mins')).toBe('20:19');
    expect(arrivalTime('09:00', '45 mins')).toBe('09:45');
  });
  it('marks arrivals on a later day', () => {
    expect(arrivalTime('10:30 PM', '3 hours')).toBe('01:30 +1');
  });
  it('is empty when either part is unreadable', () => {
    expect(arrivalTime('soon', '1 hour')).toBe('');
    expect(arrivalTime('10:00', '')).toBe('');
  });
});

describe('departureTime', () => {
  it('normalises to 24-hour time', () => {
    expect(departureTime('02:17 PM')).toBe('14:17');
    expect(departureTime('whenever')).toBe('whenever');
  });
});
