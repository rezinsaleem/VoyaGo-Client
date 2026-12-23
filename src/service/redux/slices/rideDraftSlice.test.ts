import { describe, expect, it } from 'vitest';
import rideDraftSlice, {
  buildRideInput,
  dropOffChosen,
  pickUpChosen,
  ridePublished,
  routeChosen,
  scheduleChosen,
  suggestedSeatPrice,
  type RideDraftState,
} from './rideDraftSlice';

const reduce = rideDraftSlice.reducer;
const route = {
  routeName: 'NH66',
  start_address: 'Kannur, Kerala',
  end_address: 'Kochi, Kerala',
  distance: '1,204 km',
  duration: '5 hours 10 mins',
};
const schedule = {
  rideDate: '2026-12-24T00:00:00.000Z',
  rideTime: '09:30 AM',
  numSeats: 2,
  pricePerSeat: 600,
};

const complete = (): RideDraftState =>
  [
    pickUpChosen({ lat: 11.87, lng: 75.37, address: 'Kannur' }),
    dropOffChosen({ lat: 9.93, lng: 76.26, address: 'Kochi' }),
    routeChosen(route),
    scheduleChosen(schedule),
  ].reduce(reduce, reduce(undefined, { type: 'init' }));

describe('ride draft', () => {
  it('builds the publish request once every step is done', () => {
    expect(buildRideInput(complete(), { car: 'Honda, City', additionalInfo: '' })).toEqual({
      start_lat: 11.87,
      start_lng: 75.37,
      start_address: 'Kannur, Kerala',
      end_lat: 9.93,
      end_lng: 76.26,
      end_address: 'Kochi, Kerala',
      routeName: 'NH66',
      distance: '1,204 km',
      duration: '5 hours 10 mins',
      ...schedule,
      car: 'Honda, City',
      additionalInfo: '',
    });
  });

  it('is incomplete while a step is missing', () => {
    const draft = { ...complete(), schedule: null };
    expect(buildRideInput(draft, { car: '', additionalInfo: '' })).toBeNull();
  });

  it('forgets the route when either end changes', () => {
    const moved = reduce(complete(), dropOffChosen({ lat: 0, lng: 0, address: 'Elsewhere' }));
    expect(moved.route).toBeNull();
    expect(moved.schedule).toEqual(schedule);
  });

  it('starts over after publishing, remembering the new ride', () => {
    const after = reduce(complete(), ridePublished('ride-42'));
    expect(after).toEqual({
      pickUp: null,
      dropOff: null,
      route: null,
      schedule: null,
      publishedRideId: 'ride-42',
    });
  });
});

describe('suggestedSeatPrice', () => {
  it('charges about 3 per km, rounded to 10', () => {
    expect(suggestedSeatPrice('1,204 km')).toBe(3610);
    expect(suggestedSeatPrice('86.4 km')).toBe(260);
    expect(suggestedSeatPrice('900 m')).toBe(0);
  });
  it("returns null when Google's text can't be read", () => {
    expect(suggestedSeatPrice('')).toBeNull();
    expect(suggestedSeatPrice('far away')).toBeNull();
  });
});
