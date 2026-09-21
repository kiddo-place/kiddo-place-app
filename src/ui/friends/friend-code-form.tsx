import { SymbolView } from "expo-symbols"
import { useTranslation } from "react-i18next"
import { StyleSheet, View } from "react-native"

import { AppButton } from "../app-button"
import { AppText } from "../app-text"
import { AppTextInput } from "../app-text-input"
import { icons } from "../icons"
import { colors } from "../theme"

export function FriendCodeForm({
  code,
  busy = false,
  horizontalInset = 16,
  heading,
  description,
  placeholder = "KIDDO7",
  submitTitle,
  onChangeCode,
  onSubmit,
}: {
  code: string
  busy?: boolean
  horizontalInset?: number
  heading?: string
  description?: string
  placeholder?: string
  submitTitle?: string
  onChangeCode: (value: string) => void
  onSubmit: (code: string) => void
}) {
  const { t } = useTranslation()
  const canSubmit = Boolean(code.trim())
  const resolvedHeading = heading ?? t("friends.friend_code_input_label")
  const resolvedDescription =
    description ?? t("friends.friend_code_input_description")
  const resolvedSubmitTitle = submitTitle ?? t("friends.send_request_action")

  return (
    <View style={[styles.card, { marginHorizontal: horizontalInset }]}>
      <View style={styles.heading}>
        <View style={styles.iconBox}>
          <SymbolView name={icons.code} size={19} tintColor={colors.yellow} />
        </View>
        <View style={styles.headingCopy}>
          <AppText weight="semibold" style={styles.title}>
            {resolvedHeading}
          </AppText>
          <AppText style={styles.description}>{resolvedDescription}</AppText>
        </View>
      </View>

      <AppTextInput
        value={code}
        onChangeText={onChangeCode}
        placeholder={placeholder}
        placeholderTextColor="#60708D"
        autoCapitalize="characters"
        keyboardType="default"
        autoCorrect={false}
        maxLength={12}
        returnKeyType="send"
        accessibilityLabel={resolvedHeading}
        onSubmitEditing={() => {
          if (canSubmit && !busy) onSubmit(code.trim())
        }}
        style={styles.input}
      />

      <AppButton
        title={resolvedSubmitTitle}
        icon={icons.send}
        loading={busy}
        disabled={!canSubmit || busy}
        onPress={() => onSubmit(code.trim())}
        style={styles.submit}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    padding: 18,
    borderWidth: 1,
    borderColor: "#FFFFFF1C",
    borderRadius: 23,
    backgroundColor: "#FFFFFF08",
  },
  heading: {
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
    backgroundColor: "#FFC93D18",
  },
  headingCopy: {
    flex: 1,
    gap: 3,
  },
  title: {
    color: colors.white,
    fontSize: 18,
  },
  description: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 19,
  },
  input: {
    minHeight: 58,
    marginTop: 20,
    borderColor: "#3DDCFF55",
    borderRadius: 16,
    backgroundColor: colors.background,
    fontSize: 22,
    letterSpacing: 2.5,
    textAlign: "center",
  },
  submit: {
    marginTop: 14,
  },
})
