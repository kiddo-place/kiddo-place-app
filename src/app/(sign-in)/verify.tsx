import { useRouter } from "expo-router"
import { useState } from "react"
import { Button, Text, TextInput } from "react-native"

import { Screen, Title, styles } from "@/components/screen"
import {
  clearPhoneConfirmation,
  formatAuthError,
  getPhoneConfirmation,
} from "@/lib/auth"

export default function VerifyPhone() {
  const router = useRouter()
  const [code, setCode] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  async function verifyCode() {
    const confirmation = getPhoneConfirmation()
    if (!confirmation) {
      setError("Your verification session expired. Request a new code.")
      return
    }
    setError("")
    setBusy(true)
    try {
      await confirmation.confirm(code.trim())
      clearPhoneConfirmation()
    } catch (verifyError) {
      setError(formatAuthError(verifyError))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Screen>
      <Title>Verification code</Title>
      <Text>Enter the SMS code we sent you.</Text>
      <TextInput
        style={styles.input}
        value={code}
        onChangeText={setCode}
        placeholder="123456"
        keyboardType="number-pad"
        maxLength={6}
        autoComplete="one-time-code"
      />
      <Button
        title={busy ? "Checking..." : "Verify"}
        onPress={verifyCode}
        disabled={busy || code.length < 4}
      />
      {!!error && <Text style={styles.error}>{error}</Text>}
      <Button title="Back" onPress={() => router.back()} />
    </Screen>
  )
}
