import { BlurView } from "expo-blur"
import { Platform, StyleSheet, View } from "react-native"

import { colors } from "./theme"

export function HeaderBackground() {
  const supportsBlur = Platform.OS === "ios"

  return (
    <View style={[StyleSheet.absoluteFill, styles.container]}>
      {supportsBlur && (
        <BlurView tint="dark" intensity={50} style={StyleSheet.absoluteFill} />
      )}
      <View
        style={[
          StyleSheet.absoluteFill,
          supportsBlur ? styles.iosOverlay : styles.androidBackground,
        ]}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    borderBottomWidth: 1,
    borderColor: "#FFFFFF11",
  },
  iosOverlay: {
    backgroundColor: colors.background,
    opacity: 0.3,
  },
  androidBackground: {
    backgroundColor: colors.background,
  },
})
