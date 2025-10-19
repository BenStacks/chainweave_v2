import { create } from 'zustand'

export interface AuthStoreState {
  accessToken: string | null
  authenticated: boolean

  setAccessToken: (token: string | null) => void
  setAuthenticated: (value: boolean) => void
  clear: () => void
}

export const useAuthStore = create<AuthStoreState>((set) => ({
  accessToken: null,
  authenticated: false,

  setAccessToken(token) {
    set({ accessToken: token })
  },
  setAuthenticated(value) {
    set({ authenticated: value })
  },
  clear() {
    set({ accessToken: null, authenticated: false })
  },
}))

// Helper accessors for non-react modules
export const getAccessToken = () => useAuthStore.getState().accessToken
export const setAccessToken = (token: string | null) => useAuthStore.setState({ accessToken: token })
export const setAuthenticated = (value: boolean) => useAuthStore.setState({ authenticated: value })
