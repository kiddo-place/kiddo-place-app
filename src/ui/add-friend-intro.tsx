import { StyleSheet, View } from "react-native"

import { AppText } from "./app-text"
import { colors } from "./theme"

export function AddFriendIntro() {
  return (
    <View style={styles.intro}>
      <View pointerEvents="none" style={styles.orb} />
      <AppText weight="bold" style={styles.title}>
        Bring someone along
      </AppText>
      <AppText style={styles.subtitle}>
        Add a friend so you can find each other and share the little moments.
      </AppText>
    </View>
  )
}

const styles = StyleSheet.create({
  intro: {
    overflow: "hidden",
    padding: 18,
    borderBottomWidth: 1,
    borderColor: "#3DDCFF26",
    backgroundColor: "#3DDCFF0A",
    boxShadow: "0 12px 28px 0 #0000001A",
  },
  orb: {
    position: "absolute",
    top: -100,
    right: -55,
    width: 230,
    height: 230,
    borderRadius: 115,
    backgroundColor: "#3DDCFF14",
  },
  title: {
    color: colors.white,
    fontSize: 30,
    lineHeight: 37,
  },
  subtitle: {
    maxWidth: 330,
    marginTop: 6,
    color: "#AAB8D0",
    fontSize: 16,
    lineHeight: 23,
  },
})
