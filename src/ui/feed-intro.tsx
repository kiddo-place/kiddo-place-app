import { StyleSheet, View } from "react-native"

import { AppText } from "./app-text"
import { colors } from "./theme"

export function FeedIntro() {
  return (
    <View style={styles.intro}>
      <View pointerEvents="none" style={styles.introOrb} />
      <AppText weight="bold" style={styles.title}>
        Out and about
      </AppText>
      <AppText style={styles.subtitle}>
        See where your friends are spending time.
      </AppText>
    </View>
  )
}

const styles = StyleSheet.create({
  intro: {
    overflow: "hidden",
    padding: 16,
    borderBottomWidth: 1,
    borderColor: "#3DDCFF26",
    backgroundColor: "#3DDCFF0A",
    boxShadow: "0 12px 28px 0 #0000001A",
  },
  introOrb: {
    position: "absolute",
    top: -95,
    right: -55,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: "#3DDCFF12",
  },
  title: {
    color: colors.white,
    fontSize: 28,
    lineHeight: 38,
  },
  subtitle: {
    maxWidth: 300,
    marginTop: 6,
    color: "#AAB8D0",
    fontSize: 16,
    lineHeight: 23,
  },
})
