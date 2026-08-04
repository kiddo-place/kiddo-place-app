import { Stack } from "expo-router"

import { AppText } from "@/ui/app-text"

export default function FeedLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    />
  )
}
