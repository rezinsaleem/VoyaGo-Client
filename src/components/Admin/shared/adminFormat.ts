import type { StatusWord } from '../../ui/Status';
import type { VerificationStatus } from '../../../api';

export const idWord = (v?: VerificationStatus | string): StatusWord =>
  v === 'true'
    ? 'verified'
    : v === 'pending'
      ? 'pending'
      : v === 'rejected'
        ? 'rejected'
        : 'unverified';

export const ID_TYPE_LABEL: Record<string, string> = {
  aadhaar: 'Aadhaar card',
  'driver-license': "Driver's licence",
  'pan-card': 'PAN card',
  'voter-id': 'Voter ID',
  passport: 'Passport',
};

/** S3 key -> URL for an uploaded document (or empty). */
export const documentUrl = (key?: string) =>
  key
    ? `https://${import.meta.env.VITE_AWS_S3_BUCKET}.s3.${import.meta.env.VITE_AWS_S3_REGION}.amazonaws.com/${key}`
    : '';
