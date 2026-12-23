import { createClient } from './http';
import type {
  CancelBookingResult,
  CancelResult,
  MessageResponse,
  PaymentConfirmation,
  PaymentOrder,
  Ride,
  RideInput,
  RideSearch,
  SearchResult,
  RideEdit,
  RideEditResult,
  UserRide,
} from './types';

const http = createClient('ride', 'user');

/** Rides, acting as the signed-in user. */
export const rideApi = {
  publish: async (rideData: RideInput) =>
    (await http.post<MessageResponse & { rideId?: string }>('/publishRide', { rideData })).data,
  get: async (rideId: string) => (await http.get<Ride>(`/getRide/${rideId}`)).data,
  search: async (query: RideSearch) =>
    (await http.post<SearchResult[]>('/search-rides', query)).data,
  /** Rides you drive or booked, newest first. */
  mine: async () => (await http.get<UserRide[]>('/my-rides')).data,
  /** The driver changes their ride; the server says what is locked once booked. */
  update: async (rideId: string, changes: RideEdit) =>
    (await http.put<RideEditResult>(`/updateRide/${rideId}`, changes)).data,
  /** Gives up your seats on a ride; refunded in full until 24 hours before departure. */
  cancelBooking: async (rideId: string) =>
    (await http.post<CancelBookingResult>(`/cancelBooking/${rideId}`)).data,
  /** Cancels a ride you drive; the server refunds every paid seat. */
  cancel: async (rideId: string) => (await http.put<CancelResult>(`/cancelRide/${rideId}`)).data,

  /** Step 1 of booking: a Razorpay order priced by the server. */
  createPaymentOrder: async (rideId: string) =>
    (await http.post<PaymentOrder>(`/payment/${rideId}`)).data,
  /** Step 2: what Razorpay Checkout returned; the server verifies it and books the seat. */
  confirmPayment: async (rideId: string, payment: PaymentConfirmation) =>
    (await http.post<MessageResponse>(`/paymentSuccess/${rideId}`, payment)).data,
};
