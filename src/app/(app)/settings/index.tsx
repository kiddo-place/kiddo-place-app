import { Stack, useRouter } from "expo-router"
import { Linking, Button, Text } from "react-native"

import { Screen, SectionTitle, Title } from "@/components/screen"
import { firebaseAuth } from "@/lib/auth"
import { colors } from "@/ui/theme"

export default function Settings() {
  const router = useRouter()

  return (
    <Screen>
      <Stack.Screen
        options={{
          title: "Settings",
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      />
      <Title>Settings</Title>
      <Text>Manage your account and app information.</Text>
      <SectionTitle>Account</SectionTitle>
      <Button
        title="Profile"
        onPress={() => router.push("/(app)/settings/profile" as never)}
      />
      <Button title="Sign out" onPress={() => firebaseAuth.signOut()} />
      <SectionTitle>About</SectionTitle>
      <Button
        title="Licenses"
        onPress={() => router.push("/(app)/settings/licenses" as never)}
      />
      <Button
        title="Contact"
        onPress={() => void Linking.openURL("mailto:kontakt@kiddo.place")}
      />
    </Screen>
  )
}
