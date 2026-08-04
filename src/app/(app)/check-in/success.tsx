import { useRouter } from "expo-router"
import { Button, Text } from "react-native"

import { Screen, Title } from "@/components/screen"

export default function CheckInSuccess() {
  const router = useRouter()
  return (
    <Screen>
      <Title>You are checked in!</Title>
      <Text>Your friends can see where to find you. Have fun.</Text>
      <Button
        title="Back to feed"
        onPress={() => router.replace("/(app)" as never)}
      />
    </Screen>
  )
}
