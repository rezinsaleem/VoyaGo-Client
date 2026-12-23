import { describe, expect, it } from 'vitest';
import { cancellationTerms, departureInstant } from './cancellation';

const DAY = '2030-05-10T00:00:00.000Z';

describe('departureInstant', () => {
  it('reads the ride day and time as Indian time', () => {
    expect(departureInstant(DAY, '06:30 AM')?.toISOString()).toBe('2030-05-10T01:00:00.000Z');
  });
});

describe('cancellationTerms', () => {
  it('matches the server: full refund up to exactly 24 hours before', () => {
    expect(
      cancellationTerms(DAY, '06:30 AM', new Date('2030-05-09T01:00:00.000Z')).refundable,
    ).toBe(true);
    expect(
      cancellationTerms(DAY, '06:30 AM', new Date('2030-05-09T01:01:00.000Z')).refundable,
    ).toBe(false);
  });
});
