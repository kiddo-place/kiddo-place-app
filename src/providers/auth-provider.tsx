import {
  createContext,
  useContext,
  useEffect,
  useState,
  type PropsWithChildren,
} from "react"

import { getCurrentUser, type CurrentUser, updateLocale } from "@/data/profile"
import { changeAppLocale, getDeviceLocale, normalizeLocale } from "@/i18n"
import { hasSession, subscribeToAuthState } from "@/lib/auth"
import type { UserProfile } from "@/lib/types"

type AuthContextValue = {
  user: CurrentUser | null
  profile: UserProfile | null
  loading: boolean
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<CurrentUser | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true

    async function loadSession() {
      setLoading(true)

      try {
        if (!(await hasSession())) {
          if (!mounted) return
          await changeAppLocale(getDeviceLocale())
          setUser(null)
          setProfile(null)
          return
        }

        const nextUser = await getCurrentUser()
        if (!mounted) return

        await applyLocale(nextUser)
        if (!mounted) return
        setUser(nextUser)
        setProfile(nextUser.profile)
      } catch (error) {
        if (__DEV__) console.warn("Loading auth session failed", error)
        if (!mounted) return
        setUser(null)
        setProfile(null)
      } finally {
        if (mounted) setLoading(false)
      }
    }

    const unsubscribe = subscribeToAuthState(() => {
      void loadSession()
    })
    void loadSession()

    return () => {
      mounted = false
      unsubscribe()
    }
  }, [])

  async function refreshProfile() {
    if (!user) return

    const nextUser = await getCurrentUser()
    await applyLocale(nextUser)
    setUser(nextUser)
    setProfile(nextUser.profile)
  }

  return (
    <AuthContext.Provider value={{ user, profile, loading, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error("useAuth must be used within AuthProvider")
  return context
}

async function applyLocale(nextUser: CurrentUser) {
  if (!nextUser.profile) {
    await changeAppLocale(getDeviceLocale())
    return
  }

  const locale = normalizeLocale(nextUser.locale ?? getDeviceLocale())
  if (nextUser.locale !== locale) {
    await updateLocale(nextUser.id, locale).catch(() => undefined)
  }
  nextUser.locale = locale
  await changeAppLocale(locale)
}
