import { signInWithPhoneNumber } from "@react-native-firebase/auth"
import { useRouter } from "expo-router"
import { useState } from "react"
import { Button, Text, TextInput } from "react-native"

import { Screen, Title, styles } from "@/components/screen"
import { formatAuthError, firebaseAuth, setPhoneConfirmation } from "@/lib/auth"

export default function PhoneSignIn() {
  const router = useRouter()
  const [phone, setPhone] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  async function sendCode() {
    setError("")
    setBusy(true)
    try {
      const confirmation = await signInWithPhoneNumber(
        firebaseAuth,
        phone.trim(),
      )
      setPhoneConfirmation(confirmation)
      router.push("/(sign-in)/verify" as never)
    } catch (sendError) {
      setError(formatAuthError(sendError))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Screen>
      <Title>Phone sign-in</Title>
      <Text>Enter your phone number, including country code.</Text>
      <TextInput
        style={styles.input}
        value={phone}
        onChangeText={setPhone}
        placeholder="+1 555 123 4567"
        keyboardType="phone-pad"
        autoComplete="tel"
      />
      <Button
        title={busy ? "Sending..." : "Send verification code"}
        onPress={sendCode}
        disabled={busy || !phone.trim()}
      />
      {!!error && <Text style={styles.error}>{error}</Text>}
      <Button title="Back" onPress={() => router.back()} />
    </Screen>
  )
}
