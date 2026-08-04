import { useLocalSearchParams, useRouter } from "expo-router"
import { useState } from "react"
import { Button, Text, TextInput } from "react-native"

import { Screen, Title, styles } from "@/components/screen"
import { formatAuthError } from "@/lib/auth"
import { createProfile } from "@/lib/data"
import { useAuth } from "@/providers/auth-provider"

export default function ProfileOnboarding() {
  const router = useRouter()
  const { refreshProfile, firebaseUser } = useAuth()
  const { inviteCode } = useLocalSearchParams<{ inviteCode: string }>()
  const [displayName, setDisplayName] = useState(
    firebaseUser?.displayName ?? "",
  )
  const [children, setChildren] = useState([""])
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  function updateChild(index: number, name: string) {
    setChildren((current) =>
      current.map((child, childIndex) => (childIndex === index ? name : child)),
    )
  }

  function addChild() {
    if (children.length < 12) setChildren((current) => [...current, ""])
  }

  async function finishOnboarding() {
    setError("")
    setBusy(true)
    try {
      await createProfile({
        inviteCode: Array.isArray(inviteCode) ? inviteCode[0] : inviteCode,
        displayName,
        children: children.map((child) => child.trim()).filter(Boolean),
      })
      await refreshProfile()
      router.replace("/(app)" as never)
    } catch (createError) {
      setError(formatAuthError(createError))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Screen>
      <Title>Your profile</Title>
      <Text>Tell your friends who they will find at the playground.</Text>
      <TextInput
        style={styles.input}
        value={displayName}
        onChangeText={setDisplayName}
        placeholder="Your display name"
        autoCapitalize="words"
      />
      <Text style={styles.sectionTitle}>Children</Text>
      {children.map((child, index) => (
        <TextInput
          key={index}
          style={styles.input}
          value={child}
          onChangeText={(name) => updateChild(index, name)}
          placeholder={`Child ${index + 1} name`}
        />
      ))}
      {children.length < 12 && (
        <Button title="Add another child" onPress={addChild} />
      )}
      <Button
        title={busy ? "Creating profile..." : "Finish onboarding"}
        onPress={finishOnboarding}
        disabled={busy || !displayName.trim()}
      />
      {!!error && <Text style={styles.error}>{error}</Text>}
    </Screen>
  )
}
