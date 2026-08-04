import { useMutation } from "@tanstack/react-query"
import { useRouter } from "expo-router"
import { useHeaderHeight } from "expo-router/react-navigation"
import { SymbolView } from "expo-symbols"
import { useEffect, useRef, useState } from "react"
import { Alert, ScrollView, StyleSheet, TextInput, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { formatAuthError } from "@/lib/auth"
import { updateProfile } from "@/lib/data"
import { useAuth } from "@/providers/auth-provider"
import { AppButton } from "@/ui/app-button"
import { AppText } from "@/ui/app-text"
import { AppTextInput } from "@/ui/app-text-input"
import { icons } from "@/ui/icons"
import { colors } from "@/ui/theme"

export default function Profile() {
  const router = useRouter()
  const headerHeight = useHeaderHeight()
  const insets = useSafeAreaInsets()

  const { profile, refreshProfile } = useAuth()

  const [displayName, setDisplayName] = useState(profile?.displayName ?? "")
  const [children, setChildren] = useState(profile?.children ?? [])

  const handleSubmit = useMutation({
    mutationFn: ({
      displayName,
      children,
    }: {
      displayName: string
      children: string[]
    }) => {
      return updateProfile({
        displayName: displayName.trim(),
        children: children.map((child) => child.trim()).filter(Boolean),
      })
    },
    onSuccess: async () => {
      await refreshProfile()
      router.back()
    },
    onError: (error) => {
      Alert.alert("Could not update profile", formatAuthError(error))
    },
  })

  const childInputRefs = useRef<(TextInput | null)[]>([])
  const [childToFocus, setChildToFocus] = useState<number | null>(null)

  useEffect(() => {
    if (childToFocus === null) return

    childInputRefs.current[childToFocus]?.focus()
    setChildToFocus(null)
  }, [childToFocus, children.length])

  function handleChangeChild(index: number, name: string) {
    setChildren((current) =>
      current.map((child, childIndex) => (childIndex === index ? name : child)),
    )
  }

  function handleRemoveChild(index: number) {
    setChildren((current) =>
      current.filter((_, childIndex) => childIndex !== index),
    )
  }

  function handleAddChild() {
    if (children.length < 12) {
      setChildToFocus(children.length)
      setChildren((current) => [...current, ""])
    }
  }

  const canSave = Boolean(displayName.trim()) && !handleSubmit.isPending

  return (
    <View style={styles.screen}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          { paddingTop: headerHeight + 16, paddingBottom: insets.bottom + 32 },
        ]}
      >
        <View style={styles.formCard}>
          <View style={styles.cardHeading}>
            <View style={styles.iconBox}>
              <SymbolView
                name={icons.profile}
                size={20}
                tintColor={colors.cyan}
              />
            </View>
            <View style={styles.headingCopy}>
              <AppText weight="semibold" style={styles.cardTitle}>
                Your name
              </AppText>
              <AppText style={styles.cardSubtitle}>
                This is how your friends will see you.
              </AppText>
            </View>
          </View>
          <AppTextInput
            value={displayName}
            onChangeText={setDisplayName}
            placeholder="Your display name"
            placeholderTextColor="#60708D"
            autoCapitalize="words"
            autoCorrect={false}
            returnKeyType="next"
            style={styles.input}
          />
        </View>

        <View style={styles.formCard}>
          <View style={styles.cardHeading}>
            <View style={styles.iconBoxGreen}>
              <SymbolView
                name={icons.children}
                size={20}
                tintColor={colors.lime}
              />
            </View>
            <View style={styles.headingCopy}>
              <AppText weight="semibold" style={styles.cardTitle}>
                Your kiddos
              </AppText>
              <AppText style={styles.cardSubtitle}>
                Add the children you usually bring along.
              </AppText>
            </View>
          </View>

          {!children.length && (
            <AppText style={styles.emptyChildren}>
              No children added. You can still check in.
            </AppText>
          )}

          <View style={styles.childrenList}>
            {children.map((child, index) => (
              <View key={index} style={styles.childRow}>
                <View style={styles.childNumber}>
                  <AppText weight="semibold" style={styles.childNumberText}>
                    {index + 1}
                  </AppText>
                </View>
                <AppTextInput
                  ref={(input) => {
                    childInputRefs.current[index] = input
                  }}
                  value={child}
                  onChangeText={(name) => handleChangeChild(index, name)}
                  placeholder={`Child name`}
                  placeholderTextColor="#60708D"
                  autoCapitalize="words"
                  autoCorrect={false}
                  style={styles.childInput}
                />
                <AppButton
                  title="Remove child"
                  variant="danger"
                  icon={icons.remove}
                  iconOnly
                  accessibilityLabel={`Remove child ${index + 1}`}
                  hitSlop={6}
                  onPress={() => handleRemoveChild(index)}
                  style={styles.removeButton}
                />
              </View>
            ))}
          </View>

          {children.length < 12 && (
            <AppButton
              title="Add another child"
              variant="outline"
              icon={icons.plus}
              onPress={() => handleAddChild()}
              style={styles.addButton}
            />
          )}
        </View>

        <AppButton
          title="Save profile"
          loading={handleSubmit.isPending}
          disabled={!canSave}
          onPress={() => handleSubmit.mutate({ displayName, children })}
          style={styles.saveButton}
        />
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    gap: 16,
  },
  formCard: {
    marginHorizontal: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: "#FFFFFF1C",
    borderRadius: 23,
    backgroundColor: "#FFFFFF08",
  },
  cardHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconBox: {
    alignItems: "center",
    justifyContent: "center",
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#3DDCFF18",
  },
  iconBoxGreen: {
    alignItems: "center",
    justifyContent: "center",
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#6FDC3D18",
  },
  headingCopy: {
    flex: 1,
    gap: 3,
  },
  cardTitle: {
    color: colors.white,
    fontSize: 18,
  },
  cardSubtitle: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 19,
  },
  input: {
    minHeight: 56,
    marginTop: 20,
    borderColor: "#3DDCFF45",
    borderRadius: 16,
    backgroundColor: colors.background,
    fontSize: 17,
  },
  emptyChildren: {
    marginTop: 18,
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
  },
  childrenList: {
    gap: 10,
    marginTop: 18,
  },
  childRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  childNumber: {
    alignItems: "center",
    justifyContent: "center",
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: "#6FDC3D18",
  },
  childNumberText: {
    color: colors.limeLight,
    fontSize: 13,
  },
  childInput: {
    flex: 1,
    minHeight: 48,
    paddingVertical: 12,
    borderRadius: 14,
    fontSize: 16,
  },
  removeButton: {
    width: 38,
    height: 38,
  },
  addButton: {
    marginTop: 14,
  },
  saveButton: {
    marginHorizontal: 16,
  },
})
