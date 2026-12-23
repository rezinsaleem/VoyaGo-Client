import type { StatusWord } from '../../ui/Status';

/** The account's ID check as a status word. */
export const idStatus = (isVerified?: string): StatusWord =>
  isVerified === 'true'
    ? 'verified'
    : isVerified === 'pending'
      ? 'pending'
      : isVerified === 'rejected'
        ? 'rejected'
        : 'unverified';
