import { StyleSheet, View } from "react-native"

import { AppText } from "./app-text"
import { colors } from "./theme"

export function AuthLandingHero() {
  return (
    <View style={styles.hero}>
      <View pointerEvents="none" style={styles.orb} />
      <View style={styles.eyebrow}>
        <View style={styles.dot} />
        <AppText weight="semibold" style={styles.eyebrowText}>
          Less planning, more play
        </AppText>
      </View>
      <AppText weight="bold" style={styles.title}>
        Bring kids together. Make time for yourself.
      </AppText>
      <AppText style={styles.description}>
        Check in at playgrounds, cafes, and other kid-friendly places to let
        friends know where you are. They can join with their kiddos, so kids
        play together while parents meet, chat, and relax.
      </AppText>
    </View>
  )
}

const styles = StyleSheet.create({
  hero: {
    position: "relative",
    overflow: "hidden",
    padding: 20,
    borderWidth: 1,
    borderColor: "#3DDCFF2E",
    borderRadius: 27,
    backgroundColor: "#3DDCFF0A",
    boxShadow: "0 18px 32px 0 #0000001A",
  },
  orb: {
    position: "absolute",
    top: -125,
    right: -100,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: "#6FDC3D0D",
  },
  eyebrow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.lime,
    boxShadow: "0 0 8px 0 #6FDC3D88",
  },
  eyebrowText: {
    color: colors.limeLight,
    fontSize: 13,
  },
  title: {
    maxWidth: 340,
    marginTop: 17,
    color: colors.white,
    fontSize: 31,
    lineHeight: 37,
  },
  description: {
    maxWidth: 340,
    marginTop: 11,
    color: "#AAB8D0",
    fontSize: 16,
    lineHeight: 23,
  },
})
