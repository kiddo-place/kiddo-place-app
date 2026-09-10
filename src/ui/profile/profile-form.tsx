import { SymbolView } from "expo-symbols"
import { useEffect, useRef } from "react"
import { useTranslation } from "react-i18next"
import { StyleSheet, TextInput, View } from "react-native"

import { AppButton } from "../app-button"
import { AppText } from "../app-text"
import { AppTextInput } from "../app-text-input"
import { icons } from "../icons"
import { colors } from "../theme"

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
  const { t } = useTranslation()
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
              {t("profile.name_title")}
            </AppText>
            <AppText style={styles.cardSubtitle}>
              {t("profile.name_description")}
            </AppText>
          </View>
        </View>
        <AppTextInput
          value={displayName}
          onChangeText={onChangeDisplayName}
          placeholder={t("profile.display_name_label")}
          accessibilityLabel={t("profile.display_name_label")}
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
              {t("profile.children_title")}
            </AppText>
            <AppText style={styles.cardSubtitle}>
              {t("profile.children_description")}
            </AppText>
          </View>
        </View>

        {!childNames.length && (
          <AppText style={styles.emptyChildren}>
            {t("profile.empty_children")}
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
                placeholder={t("profile.child_name_label")}
                accessibilityLabel={t("profile.child_name_label")}
                placeholderTextColor="#60708D"
                autoCapitalize="words"
                autoCorrect={false}
                style={styles.childInput}
              />
              <AppButton
                title={t("common.remove")}
                variant="danger"
                icon={icons.remove}
                iconOnly
                accessibilityLabel={t("profile.remove_child_label", {
                  number: index + 1,
                })}
                hitSlop={6}
                onPress={() => onRemoveChild(index)}
                style={styles.removeButton}
              />
            </View>
          ))}
        </View>

        {childNames.length < 12 && (
          <AppButton
            title={t("profile.add_child_action")}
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
