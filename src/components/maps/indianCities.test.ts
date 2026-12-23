import { describe, expect, it } from 'vitest';
import { createCitySearch } from './indianCities';

describe('city search without a Maps key', () => {
  const search = createCitySearch();

  it('puts prefix matches first and resolves to coordinates', async () => {
    const [first] = await search.suggest('ko');
    expect(first.main).toBe('Kochi');
    await expect(first.resolve()).resolves.toEqual({
      address: 'Kochi, Kerala, India',
      lat: 9.9312,
      lng: 76.2673,
    });
  });

  it('matches by state and returns nothing for blank input', async () => {
    expect((await search.suggest('karnataka')).map((s) => s.main)).toContain('Bengaluru');
    expect(await search.suggest('  ')).toEqual([]);
  });
});
