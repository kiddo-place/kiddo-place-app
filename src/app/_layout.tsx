import { QueryClientProvider, focusManager } from "@tanstack/react-query"
import { Stack, ThemeProvider, useRootNavigationState } from "expo-router"
import * as SplashScreen from "expo-splash-screen"
import * as Updates from "expo-updates"
import { useEffect } from "react"
import { AppState, AppStateStatus, View } from "react-native"
import { GestureHandlerRootView } from "react-native-gesture-handler"

import { useSession } from "@/data/session"
import { usePushNotifications } from "@/hooks/use-push-notifications"
import {
  queryClient,
  useRefreshQueriesOnAppForeground,
  useRefreshQueriesOnFocus,
} from "@/query"
import { colors, darkTheme } from "@/ui/theme"

SplashScreen.preventAutoHideAsync()

export default function TabLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider value={darkTheme}>
          <RootNavigator />
        </ThemeProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  )
}

export function RootNavigator() {
  useCheckForUpdatesOnAppForeground()
  useRefreshQueriesOnFocus()
  useRefreshQueriesOnAppForeground()

  const sessionQuery = useSession()
  const rootNavigationState = useRootNavigationState()
  const navigationReady = Boolean(rootNavigationState?.key)
  usePushNotifications()

  const loading = sessionQuery.isLoading
  const user = sessionQuery.data?.user

  const isLoggedInUser = !!user && !!user.profile
  const isOnboarding = !!user && !user.profile
  const isUnauthed = !user

  useEffect(() => {
    if (!loading && navigationReady) {
      SplashScreen.hideAsync()
    }
  }, [loading, navigationReady])

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {!loading && (
        <Stack
          screenOptions={{
            contentStyle: { backgroundColor: colors.background },
          }}
        >
          <Stack.Protected guard={isLoggedInUser}>
            <Stack.Screen
              name="(app)"
              options={{ headerShown: false, title: "kiddo.place" }}
            />
          </Stack.Protected>
          <Stack.Protected guard={isOnboarding}>
            <Stack.Screen
              name="(onboarding)"
              options={{ headerShown: false }}
            />
          </Stack.Protected>
          <Stack.Protected guard={isUnauthed}>
            <Stack.Screen name="(sign-in)" options={{ headerShown: false }} />
          </Stack.Protected>
        </Stack>
      )}
    </View>
  )
}

function onAppStateChange(status: AppStateStatus) {
  focusManager.setFocused(status === "active")

  if (status === "active") {
    void checkForAppUpdate()
  }
}

async function checkForAppUpdate() {
  if (!Updates.isEnabled) return

  await Updates.checkForUpdateAsync().catch(() => undefined)
}

function useCheckForUpdatesOnAppForeground() {
  useEffect(() => {
    void checkForAppUpdate()

    const subscription = AppState.addEventListener("change", onAppStateChange)
    return () => subscription.remove()
  }, [])
}
