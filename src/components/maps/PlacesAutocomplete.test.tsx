import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MapsAvailableContext } from './availability';
import PlacesAutocomplete from './PlacesAutocomplete';
import type { PlaceSuggestion } from './placeSearch';

// The Maps SDK is replaced by a fake search; the component under test is only the combobox.
const suggest = vi.fn<(input: string) => Promise<PlaceSuggestion[]>>();
const reset = vi.fn();
vi.mock('@vis.gl/react-google-maps', () => ({ useMapsLibrary: () => ({}) }));
vi.mock('./placeSearch', () => ({ createPlaceSearch: () => ({ suggest, reset }) }));

const place = (main: string, lat: number): PlaceSuggestion => ({
  id: main,
  label: `${main}, Kerala, India`,
  main,
  secondary: 'Kerala, India',
  resolve: async () => ({ address: `${main}, Kerala, India`, lat, lng: 76 }),
});

function setup(available = true) {
  const onSelect = vi.fn();
  const onClear = vi.fn();
  const user = userEvent.setup();
  render(
    <MapsAvailableContext.Provider value={available}>
      <PlacesAutocomplete label="Leaving from" onSelect={onSelect} onClear={onClear} />
    </MapsAvailableContext.Provider>,
  );
  return { user, onSelect, onClear, input: screen.getByRole('combobox') };
}

/** Waits out the 250 ms debounce and the fake search. */
const listShown = (input: HTMLElement) =>
  waitFor(() => expect(input.getAttribute('aria-expanded')).toBe('true'));

afterEach(() => {
  cleanup();
  suggest.mockReset();
  reset.mockReset();
});

describe('PlacesAutocomplete', () => {
  it('lists suggestions for typed text (debounced) and announces the count', async () => {
    suggest.mockResolvedValue([place('Kochi', 9.9), place('Kottayam', 9.6)]);
    const { user, input } = setup();

    await user.type(input, 'Ko');
    await listShown(input);

    expect(suggest).toHaveBeenCalledTimes(1); // one query for both keystrokes
    expect(suggest).toHaveBeenLastCalledWith('Ko');
    expect(input.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual([
      'KochiKerala, India',
      'KottayamKerala, India',
    ]);
    expect(screen.getByText('2 suggestions available')).toBeTruthy();
  });

  it('supports arrow keys and Enter, then resolves the place', async () => {
    suggest.mockResolvedValue([place('Kochi', 9.9), place('Kottayam', 9.6)]);
    const { user, input, onSelect } = setup();

    await user.type(input, 'Ko');
    await listShown(input);
    await user.keyboard('{ArrowDown}{ArrowDown}');

    const active = input.getAttribute('aria-activedescendant');
    expect(document.getElementById(active!)?.textContent).toContain('Kottayam');
    expect(screen.getAllByRole('option')[1].getAttribute('aria-selected')).toBe('true');

    await user.keyboard('{Enter}');

    await waitFor(() => expect(onSelect).toHaveBeenCalled());
    expect(onSelect).toHaveBeenCalledWith({
      address: 'Kottayam, Kerala, India',
      lat: 9.6,
      lng: 76,
    });
    expect((input as HTMLInputElement).value).toBe('Kottayam, Kerala, India');
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(reset).toHaveBeenCalled(); // new billing session for the next search
  });

  it('closes on Escape and reports a cleared selection when edited', async () => {
    suggest.mockResolvedValue([place('Kochi', 9.9)]);
    const { user, input, onClear } = setup();

    await user.type(input, 'K');
    await listShown(input);
    await user.keyboard('{Escape}');

    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(onClear).toHaveBeenCalled();
  });

  it('shows an alert when suggestions fail', async () => {
    suggest.mockRejectedValue(new Error('quota'));
    const { user, input } = setup();

    await user.type(input, 'Ko');

    await waitFor(() => screen.getByRole('alert'));
    expect(screen.getByRole('alert').textContent).toMatch(/unavailable/);
    expect(input.getAttribute('aria-invalid')).toBe('true');
  });

  it('suggests built-in cities with coordinates when Maps is not configured', async () => {
    const { user, input, onSelect } = setup(false);
    await user.type(input, 'kann');
    await listShown(input);
    await user.click(screen.getByRole('option', { name: /Kannur/ }));
    expect(suggest).not.toHaveBeenCalled(); // Google search is never used
    expect(onSelect).toHaveBeenCalledWith({
      address: 'Kannur, Kerala, India',
      lat: 11.8745,
      lng: 75.3704,
    });
  });
});
