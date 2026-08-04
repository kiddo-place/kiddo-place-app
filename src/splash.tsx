import { SplashScreen, useRootNavigationState } from "expo-router"
import { useEffect } from "react"

import { useAuth } from "@/providers/auth-provider"

export function SplashScreenController() {
  const { loading } = useAuth()
  const rootNavigationState = useRootNavigationState()
  const navigationReady = Boolean(rootNavigationState?.key)

  useEffect(() => {
    if (!loading && navigationReady) void SplashScreen.hideAsync()
  }, [loading, navigationReady])

  return null
}
