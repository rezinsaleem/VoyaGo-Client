# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Drivers** in India who are making an intercity trip anyway (for example Kannur to Kochi) and have empty seats. They publish the ride and split the fuel cost.
- **Passengers** on the same corridors who want something cheaper and friendlier than a bus, train or private cab. They search by origin, destination and date, check the driver, chat, and book a seat.
- **Admins** who moderate: they block accounts, review ID-verification uploads and watch the rides being published.

## Product Purpose

VoyaGo connects drivers who have empty seats on intercity trips with passengers going the same way. Success means a passenger finds a ride they trust, books it in a few steps, and arrives, and the driver gets their costs covered.

It is also a portfolio project for senior full-stack roles, so the finish and engineering quality are judged alongside the product.

## Positioning

**Trust and safety come first.** Drivers verify their ID (an admin reviews each upload). Profiles are real accounts. Passengers can chat with the driver before booking. Payment goes through Razorpay and is verified on the server, and seats are booked atomically, so a ride is never oversold.

## Operating Context

- Riders plan trips days ahead, usually on a phone. Drivers publish from a phone or a laptop.
- Prices are in rupees (₹). Places and routes come from Google Maps.
- Admins work at a desktop.

## Capabilities and Constraints

- Ride search uses origin and destination radius matching plus a date. Results show the departure time, the arrival estimate, the price per seat, the seats left and the driver.
- Publishing a ride is a wizard:
  1. pickup
  2. drop-off
  3. route choice (Directions)
  4. date, time, seats and price
  5. vehicle and notes
  6. the ride plan, where the driver can cancel
- Booking and payment use Razorpay checkout, then a confirmation step.
- Real-time chat over Socket.IO, with read receipts and typing indicators.
- Profile: edit the profile, change the password, verify ID, ride history.
- Accounts: sign-up with an emailed 4-digit code, password reset by code, and Google sign-in.
- Admin: a dashboard, user management (block or unblock), ride management, ID approval (accept, or reject with a reason), and user details.
- Constraints:
  - The redesign must keep all routes, the typed API layer, the Vitest suite and the end-to-end flows working.
  - Without a Google Maps key, the map surfaces show a notice instead of crashing.
- Not supported yet: editing a published ride.

## Brand Commitments

Keep the name **VoyaGo** and the existing logo mark (`public/VOYAGO.png`, `public/voyago.jpg`). Everything else in the visual identity may change.

## Evidence on Hand

- Existing illustrations and Lottie animations are in `public/`, but the redesign can replace them.
- There are no real testimonials, user counts, ratings, press coverage or rider statistics. Do not invent any. Claims must describe real mechanisms, such as ID review, server-verified payments and chat before booking.

## Product Principles

1. **Trust is shown, not claimed.** Verification status, real profiles and payment safety appear where decisions are made.
2. **Fewest steps to a confident booking.** Search, compare, check the driver, book.
3. **Honest data.** Show the real seats, prices and times, with no invented social proof.
4. **Works without perfect conditions.** The app degrades clearly when there's no Maps key, the network is slow or a list is empty.

## Accessibility & Inclusion

Target WCAG 2.2 AA:
- keyboard operable throughout, including the address combobox and the wizard
- visible focus
- reduced-motion support for all scroll and entrance animation
- readable contrast on a mid-range phone in daylight
