import { SplashScreen } from "expo-router"

import { useAuth } from "@/providers/auth-provider"

SplashScreen.preventAutoHideAsync()

export function SplashScreenController() {
  const { loading } = useAuth()
  if (!loading) {
    SplashScreen.hideAsync()
  }

  return null
}
