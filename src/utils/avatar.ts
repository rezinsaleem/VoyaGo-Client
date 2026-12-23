const BUCKET = import.meta.env.VITE_AWS_S3_BUCKET;
const REGION = import.meta.env.VITE_AWS_S3_REGION;

export const avatarUrl = (image?: string) =>
  image ? `https://${BUCKET}.s3.${REGION}.amazonaws.com/${image}` : '/avatar-default.svg';
