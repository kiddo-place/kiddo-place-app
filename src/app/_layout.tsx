import { QueryClientProvider, focusManager } from "@tanstack/react-query"
import { DarkTheme, Stack, ThemeProvider } from "expo-router"
import * as SplashScreen from "expo-splash-screen"
import * as Updates from "expo-updates"
import { useEffect } from "react"
import { AppState, AppStateStatus, View } from "react-native"
import { GestureHandlerRootView } from "react-native-gesture-handler"

import { usePushNotifications } from "@/hooks/use-push-notifications"
import { AuthProvider, useAuth } from "@/providers/auth-provider"
import { queryClient } from "@/query"
import { SplashScreenController } from "@/splash"
import { colors } from "@/ui/theme"

SplashScreen.preventAutoHideAsync()

const darkTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: colors.background,
    card: "#1B1510",
    text: "#FFF8F0",
    border: "#493326",
  },
}

export default function TabLayout() {
  useRefreshOnFocus()

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider value={darkTheme}>
          <AuthProvider>
            <SplashScreenController />
            <RootNavigator />
          </AuthProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  )
}

function RootNavigator() {
  const { firebaseUser, profile, loading } = useAuth()
  usePushNotifications(firebaseUser?.uid)

  const isLoggedInUser = !!firebaseUser && !!profile
  const isOnboarding = !!firebaseUser && !profile
  const isUnauthed = !firebaseUser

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

function useRefreshOnFocus() {
  useEffect(() => {
    void checkForAppUpdate()

    const subscription = AppState.addEventListener("change", onAppStateChange)
    return () => subscription.remove()
  }, [])
}
