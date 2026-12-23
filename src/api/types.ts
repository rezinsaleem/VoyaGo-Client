/** Shapes of the gateway's responses (see the API reference at /docs). */

/** Account endpoints answer 201 with a message the UI switches on. */
export interface MessageResponse {
  message: string;
}

export interface Session extends MessageResponse {
  token: string;
  refreshToken: string;
  _id: string;
  name: string;
  email: string;
  phoneNumber: string;
  image: string;
  isVerified: string;
}

export type AccountStatus = 'Blocked' | 'UnBlocked';
export type VerificationStatus = 'false' | 'pending' | 'true' | 'rejected';

export interface VerificationDetails {
  govIdType: string;
  govIdNumber: string;
  document: string;
}

export interface AdminUser {
  _id: string;
  name: string;
  email: string;
  phoneNumber: string;
  userImage: string;
  accountStatus: AccountStatus;
  isVerified: VerificationStatus;
  verificationDetails?: VerificationDetails;
  createdAt?: string;
}

export interface Passenger {
  id: string;
  name: string;
  image?: string;
  /** Only present for the ride's driver. */
  phoneNumber?: string;
}

export interface RideInput {
  start_lat: number;
  start_lng: number;
  start_address: string;
  end_lat: number;
  end_lng: number;
  end_address: string;
  routeName: string;
  distance: string;
  duration: string;
  numSeats: number;
  rideDate: string;
  rideTime: string;
  pricePerSeat: number;
  car: string;
  additionalInfo: string;
}

export interface Ride extends RideInput {
  _id: string;
  riderId: string;
  status: 'available' | 'cancelled';
  passengers: Passenger[];
}

/** What a driver may change on their ride (PUT /ride/updateRide/:id). The route is fixed. */
export interface RideEdit {
  rideDate: string;
  rideTime: string;
  /** Seats offered in total, booked ones included. */
  numSeats: number;
  pricePerSeat: number;
  car: string;
  additionalInfo: string;
}

/** A driver's cancellation: every paid seat is refunded in full. */
export interface CancelResult extends MessageResponse {
  refunded?: number;
  /** Refunds that failed for now; the server retries them. */
  refundsPending?: number;
}

/** A passenger's cancellation: full refund until 24 hours before departure. */
export interface CancelBookingResult extends MessageResponse {
  seatsReleased?: number;
  refundable?: boolean;
  /** Paise being refunded. */
  refundAmount?: number;
  refundsPending?: number;
}

export interface RideEditResult extends MessageResponse {
  seatsBooked: number;
  scheduleChanged: boolean;
}

/** One line of the signed-in user's ride history (GET /ride/my-rides). */
export interface UserRide {
  _id: string;
  role: 'driver' | 'passenger';
  start_address: string;
  end_address: string;
  /** The ride's day at UTC midnight. */
  rideDate: string;
  rideTime: string;
  duration: string;
  pricePerSeat: number;
  seatsLeft: number;
  seatsBooked: number;
  /** Seats you booked; 0 when you drive. */
  mySeats: number;
  /** On a cancelled ride you booked: where your refund stands. */
  refundStatus?: '' | 'pending' | 'processing' | 'refunded' | 'failed';
  /** You cancelled this booking yourself. */
  bookingCancelled?: boolean;
  status: 'available' | 'cancelled';
  riderId: string;
  /** Only on rides you booked. */
  driver?: { _id: string; name: string; userImage: string; isVerified: string };
}

export interface RiderProfile {
  _id: string;
  name: string;
  email: string;
  phoneNumber: string;
  userImage: string;
  isVerified: string;
}

export interface SearchResult extends Ride {
  startDistance: number;
  endDistance: number;
  riderDetails?: RiderProfile;
}

export interface RideSearch {
  start_lat: number;
  start_lng: number;
  start_address: string;
  end_lat: number;
  end_lng: number;
  end_address: string;
  /** YYYY-MM-DD or ISO */
  date: string;
}

export interface PaymentOrder {
  id: string;
  amount: number; // paise
  currency: string;
  key: string;
}

export interface PaymentConfirmation {
  orderId: string;
  paymentId: string;
  signature: string;
}

export interface ChatContact {
  id: string;
  name: string;
  userImage?: string;
  lastMessage: string;
  lastMessageAt?: string;
  unreadCount: number;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  receiverId: string;
  text: string;
  createdAt: string;
  /** Empty while unread. */
  readAt: string;
}

export interface MessagePage {
  messages: ChatMessage[];
  hasMore: boolean;
}
