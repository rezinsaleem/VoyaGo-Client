import { createClient } from './http';
import type { AccountStatus, AdminUser, MessageResponse, Ride } from './types';

const http = createClient('admin', 'admin');

export const adminApi = {
  login: async (body: { email: string; password: string }) =>
    (await http.post<MessageResponse & { name: string; token: string }>('/adminLogin', body)).data,
  users: async () => (await http.get<AdminUser[]>('/getUsers')).data,
  user: async (userId: string) => (await http.get<AdminUser>(`/getUser/${userId}`)).data,
  setAccountStatus: async (userId: string, accountStatus: AccountStatus) =>
    (await http.put<MessageResponse>(`/users/${userId}/block-unblock`, { accountStatus })).data,
  decideVerification: async (userId: string, action: 'accepted' | 'rejected', reason?: string) =>
    (await http.post<MessageResponse>(`/user/${userId}/verification`, { action, reason })).data,
  rides: async () => (await http.get<Ride[]>('/getRides')).data,
};
