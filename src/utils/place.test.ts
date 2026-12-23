import { describe, expect, it } from 'vitest';
import { distanceFrom, splitPlace } from './place';

describe('splitPlace', () => {
  it('splits the town from the rest of the address', () => {
    expect(splitPlace('Kochi, Kerala, India')).toEqual({ name: 'Kochi', area: 'Kerala, India' });
  });
});

describe('distanceFrom', () => {
  it('says "at" when the stop is the searched place', () => {
    expect(distanceFrom(0.2, 'your start')).toBe('at your start');
  });
  it('rounds whole kilometres otherwise', () => {
    expect(distanceFrom(12.4, 'your start')).toBe('12 km from your start');
  });
});
