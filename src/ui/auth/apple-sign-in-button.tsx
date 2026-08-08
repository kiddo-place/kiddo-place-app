import { isAvailableAsync } from "expo-apple-authentication"
import { SymbolView } from "expo-symbols"
import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import { Platform } from "react-native"

import { AppButton } from "../app-button"

export function AppleSignInButton({
  onPress,
  loading = false,
  disabled = false,
}: {
  onPress: () => void
  loading?: boolean
  disabled?: boolean
}) {
  const { t } = useTranslation()
  const [available, setAvailable] = useState(false)

  useEffect(() => {
    if (Platform.OS !== "ios") return

    let active = true
    void isAvailableAsync()
      .then((isAvailable) => {
        if (active) setAvailable(isAvailable)
      })
      .catch(() => {
        if (active) setAvailable(false)
      })

    return () => {
      active = false
    }
  }, [])

  if (Platform.OS !== "ios" || !available) return null

  return (
    <AppButton
      title={t("auth.apple_sign_in")}
      variant="secondary"
      icon={
        <SymbolView
          name="apple.logo"
          size={22}
          tintColor="#FFFFFF"
          style={{ top: -1 }}
        />
      }
      textColor="#FFFFFF"
      loading={loading}
      disabled={disabled}
      accessibilityLabel={t("auth.apple_sign_in")}
      onPress={onPress}
      style={styles.button}
    />
  )
}

const styles = {
  button: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: "#FFFFFF33",
    borderRadius: 15,
    backgroundColor: "#00000099",
    width: "100%",
  },
} as const
