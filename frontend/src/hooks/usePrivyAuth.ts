import { useEffect } from 'react'
import { usePrivy } from '@privy-io/react-auth'
import { useAuthStore } from '@/src/stores/authStore'

/**
 * Syncs Privy auth state and access token into the local auth store
 * EXACT copy from resources/app/src/hooks/useIndexerAuth.ts
 */
export const usePrivyAuth = () => {
  const { getAccessToken, authenticated, ready } = usePrivy()

  useEffect(() => {
    let cancelled = false

    const sync = async () => {
      if (!ready) return

      if (authenticated) {
        try {
          const token = await getAccessToken()
          if (!cancelled) {
            useAuthStore.setState({ accessToken: token ?? null, authenticated: true })
          }
        } catch (e) {
          if (!cancelled) {
            useAuthStore.setState({ accessToken: null, authenticated: true })
          }
        }
      } else {
        useAuthStore.setState({ accessToken: null, authenticated: false })
      }
    }

    void sync()
    return () => {
      cancelled = true
    }
  }, [ready, authenticated, getAccessToken])
}
