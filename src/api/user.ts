import { createClient } from './http';
import type { MessageResponse, Session } from './types';

const http = createClient('user', 'user');
const post = async <T>(url: string, body?: unknown) => (await http.post<T>(url, body)).data;

/** Sign-up, sign-in, password reset and the signed-in user's own account. */
export const userApi = {
  requestSignupCode: (body: { name: string; email: string }) =>
    post<MessageResponse>('/signupOtp', body),
  resendSignupCode: (body: { name: string; email: string }) =>
    post<MessageResponse>('/resendOtp', body),
  register: (body: {
    name: string;
    email: string;
    password: string;
    phoneNumber: string;
    userImage: string;
    otp: string;
  }) => post<Session>('/registerUser', body),

  login: (body: { email: string; password: string }) => post<Session>('/loginUser', body),
  /** `credential` is the Google ID token; the server verifies it with Google. */
  googleLogin: (credential: string) => post<Session>('/googleLoginUser', { credential }),

  requestResetCode: (email: string) => post<MessageResponse>('/forgotPassOtp', { email }),
  verifyResetCode: (body: { email: string; otp: string }) =>
    post<MessageResponse & { resetToken?: string }>('/otpVerify', body),
  resetPassword: (body: { email: string; password: string; resetToken: string }) =>
    post<MessageResponse>('/updatePassword', body),

  accountStatus: async (userId: string) =>
    (await http.get<MessageResponse>(`/isBlocked/${userId}`)).data,

  changePassword: (userId: string, body: { currentPassword: string; newPassword: string }) =>
    post<MessageResponse>(`/changePassword/${userId}`, body),
  /** Multipart: name, phoneNumber, userImage (file). */
  updateProfile: (userId: string, form: FormData) =>
    post<MessageResponse & { name: string; phoneNumber: string; userImage: string }>(
      `/updateProfile/${userId}`,
      form,
    ),
  /** Multipart: govIdType, govIdNumber, document (file). */
  submitVerification: (userId: string, form: FormData) =>
    post<MessageResponse & { isVerified: string }>(`/verifyUser/${userId}`, form),
};
