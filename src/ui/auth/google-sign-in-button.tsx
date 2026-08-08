import { useTranslation } from "react-i18next"
import { Image } from "react-native"

import { AppButton } from "../app-button"

const googleSignInIcon = require("../../../assets/images/google-sign-in-icon.png")

export function GoogleSignInButton({
  onPress,
  loading = false,
  disabled = false,
}: {
  onPress: () => void
  loading?: boolean
  disabled?: boolean
}) {
  const { t } = useTranslation()

  return (
    <AppButton
      title={t("auth.google_sign_in")}
      variant="secondary"
      icon={<Image source={googleSignInIcon} style={styles.image} />}
      textColor="#FFFFFF"
      loading={loading}
      disabled={disabled}
      accessibilityLabel={t("auth.google_sign_in")}
      onPress={onPress}
      style={styles.button}
    />
  )
}

const styles = {
  button: {
    minHeight: 48,
    borderColor: "#5aa9ed44",
    borderRadius: 12,
    backgroundColor: "#5aa9ed33",
    width: "100%",
  },
  image: {
    width: 24,
    height: 24,
  },
} as const
