import { SymbolView } from "expo-symbols"
import { useEffect, useRef } from "react"
import { StyleSheet, TextInput, View } from "react-native"

import { AppButton } from "./app-button"
import { AppText } from "./app-text"
import { AppTextInput } from "./app-text-input"
import { icons } from "./icons"
import { colors } from "./theme"

export function ProfileForm({
  displayName,
  childNames,
  horizontalInset = 16,
  autoFocusDisplayName = false,
  autoFocusNewChild = false,
  onChangeDisplayName,
  onChangeChild,
  onAddChild,
  onRemoveChild,
}: {
  displayName: string
  childNames: string[]
  horizontalInset?: number
  autoFocusDisplayName?: boolean
  autoFocusNewChild?: boolean
  onChangeDisplayName: (value: string) => void
  onChangeChild: (index: number, value: string) => void
  onAddChild: () => void
  onRemoveChild: (index: number) => void
}) {
  const childInputRefs = useRef<(TextInput | null)[]>([])
  const previousChildCount = useRef(childNames.length)

  useEffect(() => {
    if (autoFocusNewChild && childNames.length > previousChildCount.current) {
      childInputRefs.current[childNames.length - 1]?.focus()
    }
    previousChildCount.current = childNames.length
  }, [autoFocusNewChild, childNames.length])

  return (
    <View style={styles.container}>
      <View style={[styles.card, { marginHorizontal: horizontalInset }]}>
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
          onChangeText={onChangeDisplayName}
          placeholder="Your display name"
          placeholderTextColor="#60708D"
          autoCapitalize="words"
          autoCorrect={false}
          returnKeyType="next"
          autoFocus={autoFocusDisplayName}
          style={styles.displayNameInput}
        />
      </View>

      <View style={[styles.card, { marginHorizontal: horizontalInset }]}>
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

        {!childNames.length && (
          <AppText style={styles.emptyChildren}>
            No children added. You can still check in.
          </AppText>
        )}

        <View style={styles.childrenList}>
          {childNames.map((child, index) => (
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
                onChangeText={(name) => onChangeChild(index, name)}
                placeholder="Child name"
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
                onPress={() => onRemoveChild(index)}
                style={styles.removeButton}
              />
            </View>
          ))}
        </View>

        {childNames.length < 12 && (
          <AppButton
            title="Add another child"
            variant="outline"
            icon={icons.plus}
            onPress={onAddChild}
            style={styles.addButton}
          />
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  card: {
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
  displayNameInput: {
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
})
