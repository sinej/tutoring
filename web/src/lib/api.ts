import { createApi, type TokenStorage } from '@tutoring/shared'

const ACCESS_KEY = 'tutoring.accessToken'
const REFRESH_KEY = 'tutoring.refreshToken'

const webTokenStorage: TokenStorage = {
  getAccessToken: () => localStorage.getItem(ACCESS_KEY),
  getRefreshToken: () => localStorage.getItem(REFRESH_KEY),
  setTokens: (accessToken, refreshToken) => {
    localStorage.setItem(ACCESS_KEY, accessToken)
    localStorage.setItem(REFRESH_KEY, refreshToken)
  },
  clear: () => {
    localStorage.removeItem(ACCESS_KEY)
    localStorage.removeItem(REFRESH_KEY)
  },
}

export const api = createApi({
  baseUrl: import.meta.env.VITE_API_URL ?? 'http://localhost:8080',
  tokens: webTokenStorage,
  onSessionExpired: () => {
    if (window.location.pathname !== '/login') {
      window.location.href = '/login'
    }
  },
})

export function hasStoredSession() {
  return webTokenStorage.getRefreshToken() !== null
}
