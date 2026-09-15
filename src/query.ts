import {
  focusManager,
  QueryClient,
  useQueryClient,
} from "@tanstack/react-query"
import { useFocusEffect } from "expo-router"
import { useCallback, useEffect, useRef } from "react"
import { AppState, AppStateStatus, Platform } from "react-native"

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: true,
      refetchOnMount: true,
    },
  },
})

export function useRefreshQueriesOnFocus() {
  const queryClient = useQueryClient()
  const firstTimeRef = useRef(true)

  useFocusEffect(
    useCallback(() => {
      if (firstTimeRef.current) {
        firstTimeRef.current = false
        return
      }

      queryClient.refetchQueries({
        stale: true,
        type: "active",
      })
    }, [queryClient]),
  )
}

export function useRefreshQueriesOnAppForeground() {
  useEffect(() => {
    const subscription = AppState.addEventListener("change", onAppStateChange)
    return () => subscription.remove()
  }, [])
}

function onAppStateChange(status: AppStateStatus) {
  if (Platform.OS !== "web") {
    focusManager.setFocused(status === "active")
  }
}
