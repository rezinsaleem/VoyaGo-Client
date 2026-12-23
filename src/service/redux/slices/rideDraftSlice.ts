import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { RideInput } from '../../../api';
import { userLogout } from './userAuthSlice';

/**
 * The publish-ride wizard: pickup -> drop-off -> route -> date/seats/price ->
 * vehicle. Each step writes its part here; the state is persisted, so a reload
 * mid-way keeps progress, and it is cleared on publish or sign-out.
 */

export interface DraftPlace {
  lat: number;
  lng: number;
  address: string;
}

export interface DraftRoute {
  routeName: string;
  start_address: string;
  end_address: string;
  /** As Google formats it, e.g. "1,204 km". */
  distance: string;
  /** As Google formats it, e.g. "3 hours 5 mins". */
  duration: string;
}

export interface DraftSchedule {
  /** ISO timestamp of the departure day. */
  rideDate: string;
  /** Display time, e.g. "09:30 AM". */
  rideTime: string;
  numSeats: number;
  pricePerSeat: number;
}

export interface RideDraftState {
  pickUp: DraftPlace | null;
  dropOff: DraftPlace | null;
  route: DraftRoute | null;
  schedule: DraftSchedule | null;
  /** The ride just published, shown on the ride-plan page. */
  publishedRideId: string | null;
}

const initialState: RideDraftState = {
  pickUp: null,
  dropOff: null,
  route: null,
  schedule: null,
  publishedRideId: null,
};

const rideDraftSlice = createSlice({
  name: 'rideDraft',
  initialState,
  reducers: {
    pickUpChosen(state, action: PayloadAction<DraftPlace>) {
      state.pickUp = action.payload;
      // A new origin invalidates the route chosen for the old one.
      state.route = null;
    },
    dropOffChosen(state, action: PayloadAction<DraftPlace>) {
      state.dropOff = action.payload;
      state.route = null;
    },
    routeChosen(state, action: PayloadAction<DraftRoute>) {
      state.route = action.payload;
    },
    scheduleChosen(state, action: PayloadAction<DraftSchedule>) {
      state.schedule = action.payload;
    },
    ridePublished(_state, action: PayloadAction<string>) {
      return { ...initialState, publishedRideId: action.payload };
    },
    draftDiscarded() {
      return initialState;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(userLogout, () => initialState);
  },
});

export const {
  pickUpChosen,
  dropOffChosen,
  routeChosen,
  scheduleChosen,
  ridePublished,
  draftDiscarded,
} = rideDraftSlice.actions;

export default rideDraftSlice;

/** The publish request, or null while a step is still missing. */
export function buildRideInput(
  draft: RideDraftState,
  vehicle: { car: string; additionalInfo: string },
): RideInput | null {
  const { pickUp, dropOff, route, schedule } = draft;
  if (!pickUp || !dropOff || !route || !schedule) return null;
  return {
    start_lat: pickUp.lat,
    start_lng: pickUp.lng,
    start_address: route.start_address,
    end_lat: dropOff.lat,
    end_lng: dropOff.lng,
    end_address: route.end_address,
    routeName: route.routeName,
    distance: route.distance,
    duration: route.duration,
    ...schedule,
    car: vehicle.car,
    additionalInfo: vehicle.additionalInfo,
  };
}

/** ~3 per km, rounded to 10; null when Google's distance text can't be read. */
export function suggestedSeatPrice(distance: string): number | null {
  const match = distance.replace(/,/g, '').match(/([\d.]+)\s*(km|m)\b/);
  if (!match) return null;
  const km = match[2] === 'm' ? Number(match[1]) / 1000 : Number(match[1]);
  return Math.round((km * 3) / 10) * 10;
}
