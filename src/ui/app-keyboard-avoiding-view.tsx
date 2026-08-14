import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  type KeyboardAvoidingViewProps,
} from "react-native"

// may want to use https://kirillzyusko.github.io/react-native-keyboard-controller/ in the future

export function AppKeyboardAvoidingView({
  style,
  ...props
}: Omit<KeyboardAvoidingViewProps, "behavior">) {
  return (
    <KeyboardAvoidingView
      {...props}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={[styles.container, style]}
    />
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
})
