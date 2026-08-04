import type { User } from "@react-native-firebase/auth"
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type PropsWithChildren,
} from "react"

import { getProfile } from "@/lib/data"
import { firebaseAuth } from "@/lib/firebase"
import type { UserProfile } from "@/lib/types"

type AuthContextValue = {
  firebaseUser: User | null
  profile: UserProfile | null
  loading: boolean
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: PropsWithChildren) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(
    firebaseAuth.currentUser,
  )
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    return firebaseAuth.onAuthStateChanged(async (nextUser) => {
      setFirebaseUser(nextUser)
      if (!nextUser) {
        setProfile(null)
        setLoading(false)
        return
      }
      setLoading(true)
      setProfile(await getProfile(nextUser.uid))
      setLoading(false)
    })
  }, [])

  async function refreshProfile() {
    if (!firebaseUser) return
    setProfile(await getProfile(firebaseUser.uid))
  }

  return (
    <AuthContext.Provider
      value={{ firebaseUser, profile, loading, refreshProfile }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error("useAuth must be used within AuthProvider")
  return context
}
