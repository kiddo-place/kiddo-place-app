import { AppButton } from "./app-button"

export function GoogleSignInButton({
  onPress,
  loading = false,
  disabled = false,
}: {
  onPress: () => void
  loading?: boolean
  disabled?: boolean
}) {
  return (
    <AppButton
      title="Continue with Google"
      variant="secondary"
      loading={loading}
      disabled={disabled}
      onPress={onPress}
    />
  )
}
