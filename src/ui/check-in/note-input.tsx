import { useTranslation } from "react-i18next"
import { Platform, StyleSheet, TextInput } from "react-native"

import { colors } from "../theme"

export function CheckInNoteInput({
  value,
  onChangeText,
}: {
  value: string
  onChangeText: (value: string) => void
}) {
  const { t } = useTranslation()

  return (
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={t("check_in.note_placeholder")}
      accessibilityLabel={t("check_in.note_placeholder")}
      placeholderTextColor={colors.muted}
      multiline
      maxLength={240}
      style={styles.input}
      autoCorrect={false}
    />
  )
}

const styles = StyleSheet.create({
  input: {
    minHeight: 96,
    padding: 14,
    borderWidth: 1,
    borderColor: "#FFFFFF22",
    borderRadius: 17,
    color: colors.white,
    fontSize: 16,
    textAlignVertical: "top",
    fontFamily: Platform.select({
      android: "Fredoka_400Regular",
      ios: "Fredoka-Regular",
    }),
    backgroundColor: "#FFFFFF08",
  },
})
