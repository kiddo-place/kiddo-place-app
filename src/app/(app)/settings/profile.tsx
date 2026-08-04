import { useRouter } from "expo-router"
import { useState } from "react"
import { Button, Text, TextInput, View } from "react-native"

import {
  Screen,
  FieldLabel,
  SectionTitle,
  Title,
  styles,
} from "@/components/screen"
import { formatAuthError } from "@/lib/auth"
import { updateProfile } from "@/lib/data"
import { useAuth } from "@/providers/auth-provider"

export default function Profile() {
  const router = useRouter()
  const { profile, refreshProfile } = useAuth()
  const [displayName, setDisplayName] = useState(profile?.displayName ?? "")
  const [children, setChildren] = useState(profile?.children ?? [])
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  function updateChild(index: number, name: string) {
    setChildren((current) =>
      current.map((child, childIndex) => (childIndex === index ? name : child)),
    )
  }

  function removeChild(index: number) {
    setChildren((current) =>
      current.filter((_, childIndex) => childIndex !== index),
    )
  }

  function addChild() {
    if (children.length < 12) setChildren((current) => [...current, ""])
  }

  async function save() {
    setError("")
    setBusy(true)
    try {
      await updateProfile({
        displayName,
        children: children.map((child) => child.trim()).filter(Boolean),
      })
      await refreshProfile()
      router.back()
    } catch (saveError) {
      setError(formatAuthError(saveError))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Screen>
      <Title>Profile</Title>
      <Text>Update the profile your friends see.</Text>
      <FieldLabel>Display name</FieldLabel>
      <TextInput
        style={styles.input}
        value={displayName}
        onChangeText={setDisplayName}
        placeholder="Your display name"
        autoCapitalize="words"
      />
      <SectionTitle>Children</SectionTitle>
      {!children.length && (
        <Text style={styles.muted}>
          No children added. You can still check in.
        </Text>
      )}
      {children.map((child, index) => (
        <View key={index} style={styles.row}>
          <TextInput
            style={[styles.input, { flex: 1 }]}
            value={child}
            onChangeText={(name) => updateChild(index, name)}
            placeholder={`Child ${index + 1} name`}
          />
          <Button title="Remove" onPress={() => removeChild(index)} />
        </View>
      ))}
      {children.length < 12 && (
        <Button title="Add another child" onPress={addChild} />
      )}
      <Button
        title={busy ? "Saving..." : "Save profile"}
        onPress={save}
        disabled={busy || !displayName.trim()}
      />
      {!!error && <Text style={styles.error}>{error}</Text>}
    </Screen>
  )
}
