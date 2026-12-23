/**
 * Where the browser keeps credentials. Keys are unchanged from earlier versions so
 * existing sessions survive an upgrade.
 */
const KEYS = { access: 'userToken', refresh: 'refreshToken', admin: 'adminToken' } as const;

export interface UserTokens {
  token: string;
  refreshToken: string;
}

export const tokens = {
  userAccess: () => localStorage.getItem(KEYS.access),
  userRefresh: () => localStorage.getItem(KEYS.refresh),
  setUser({ token, refreshToken }: UserTokens) {
    localStorage.setItem(KEYS.access, token);
    localStorage.setItem(KEYS.refresh, refreshToken);
  },
  clearUser() {
    localStorage.removeItem(KEYS.access);
    localStorage.removeItem(KEYS.refresh);
  },

  admin: () => localStorage.getItem(KEYS.admin),
  setAdmin: (token: string) => localStorage.setItem(KEYS.admin, token),
  clearAdmin: () => localStorage.removeItem(KEYS.admin),
};
