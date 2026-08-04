import { useRouter } from "expo-router"
import { Button, Text } from "react-native"

import { Screen, Title } from "@/components/screen"

export default function Licenses() {
  const router = useRouter()

  return (
    <Screen>
      <Title>Licenses</Title>
      <Text>License information will be available here.</Text>
      <Button title="Back" onPress={() => router.back()} />
    </Screen>
  )
}
