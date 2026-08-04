import { useRouter } from "expo-router"
import { useState } from "react"
import { Button, Text, TextInput } from "react-native"

import { Screen, Title, styles } from "@/components/screen"
import { formatAuthError } from "@/lib/auth"
import { validateFriendCode } from "@/lib/data"

export default function InviteCode() {
  const router = useRouter()
  const [code, setCode] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  async function continueWithCode() {
    setError("")
    setBusy(true)
    try {
      const normalizedCode = code.trim().toUpperCase()
      await validateFriendCode(normalizedCode)
      router.push({
        pathname: "/(onboarding)/profile",
        params: { inviteCode: normalizedCode },
      } as never)
    } catch (validationError) {
      setError(formatAuthError(validationError))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Screen>
      <Title>Join kiddo.place</Title>
      <Text>This app is invite-only. Enter a friend code to get started.</Text>
      <TextInput
        style={styles.input}
        value={code}
        onChangeText={setCode}
        placeholder="FRIEND CODE"
        autoCapitalize="characters"
        autoCorrect={false}
      />
      <Button
        title={busy ? "Checking..." : "Continue"}
        onPress={continueWithCode}
        disabled={busy || !code.trim()}
      />
      {!!error && <Text style={styles.error}>{error}</Text>}
    </Screen>
  )
}
