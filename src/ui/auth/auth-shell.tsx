import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { colors } from "../theme"

export function AuthShell({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets()

  return (
    <KeyboardAvoidingView
      style={styles.keyboard}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={styles.screen}>
        <View pointerEvents="none" style={styles.cyanOrb} />
        <View pointerEvents="none" style={styles.limeOrb} />
        <ScrollView
          contentContainerStyle={[
            styles.content,
            {
              paddingTop: insets.top + 28,
              paddingBottom: insets.bottom + 28,
            },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  keyboard: {
    flex: 1,
  },
  screen: {
    flex: 1,
    overflow: "hidden",
    backgroundColor: colors.background,
  },
  content: {
    flexGrow: 1,
    gap: 26,
    paddingHorizontal: 20,
  },
  cyanOrb: {
    position: "absolute",
    top: -170,
    right: -130,
    width: 360,
    height: 360,
    borderRadius: 180,
    backgroundColor: "#3DDCFF0D",
  },
  limeOrb: {
    position: "absolute",
    bottom: -150,
    left: -170,
    width: 390,
    height: 390,
    borderRadius: 195,
    backgroundColor: "#6FDC3D0A",
  },
})
