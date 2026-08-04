import { StyleSheet, View } from "react-native"

import { AppText } from "./app-text"
import { PersonAvatar } from "./person-avatar"
import { colors } from "./theme"

export function AuthLandingHero() {
  return (
    <View style={styles.hero}>
      <View pointerEvents="none" style={styles.orb} />
      <View style={styles.eyebrow}>
        <View style={styles.dot} />
        <AppText weight="semibold" style={styles.eyebrowText}>
          A little more connected
        </AppText>
      </View>
      <AppText weight="bold" style={styles.title}>
        Make the everyday places feel like your village.
      </AppText>
      <AppText style={styles.description}>
        Check in where you are, see your people nearby, and turn small moments
        into plans.
      </AppText>

      <View style={styles.presenceCard}>
        <View style={styles.presenceHeader}>
          <View>
            <AppText weight="semibold" style={styles.presenceTitle}>
              Your circle is out there
            </AppText>
            <AppText style={styles.presenceDetail}>
              3 friends active nearby
            </AppText>
          </View>
          <View style={styles.livePill}>
            <View style={styles.liveDot} />
            <AppText weight="semibold" style={styles.liveText}>
              LIVE
            </AppText>
          </View>
        </View>
        <View style={styles.avatars}>
          <PersonAvatar displayName="Jordan Lee" color="blue" />
          <PersonAvatar displayName="Sam Rivera" color="green" />
          <PersonAvatar displayName="Casey Wong" color="blue" />
          <View style={styles.moreAvatar}>
            <AppText weight="semibold" style={styles.moreText}>
              +
            </AppText>
          </View>
        </View>
      </View>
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
  presenceCard: {
    marginTop: 22,
    padding: 14,
    borderWidth: 1,
    borderColor: "#FFFFFF18",
    borderRadius: 18,
    backgroundColor: "#0D152699",
  },
  presenceHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },
  presenceTitle: {
    color: colors.white,
    fontSize: 15,
  },
  presenceDetail: {
    marginTop: 3,
    color: colors.muted,
    fontSize: 13,
  },
  livePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: "#6FDC3D18",
  },
  liveDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.lime,
  },
  liveText: {
    color: colors.limeLight,
    fontSize: 10,
    letterSpacing: 0.7,
  },
  avatars: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 14,
  },
  moreAvatar: {
    alignItems: "center",
    justifyContent: "center",
    width: 48,
    height: 48,
    borderWidth: 1,
    borderColor: "#FFFFFF26",
    borderRadius: 16,
    backgroundColor: "#FFFFFF0A",
  },
  moreText: {
    color: colors.soft,
    fontSize: 18,
  },
})
