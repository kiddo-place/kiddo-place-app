import { Stack, useRouter } from "expo-router"
import { SymbolView } from "expo-symbols"
import { useTranslation } from "react-i18next"
import { Platform, Pressable, StyleSheet, View } from "react-native"
import { Confetti } from "react-native-fast-confetti"
import { SafeAreaView } from "react-native-safe-area-context"

import { AppText } from "@/ui/app-text"
import { colors } from "@/ui/theme"

export default function CheckInSuccess() {
  const { t } = useTranslation()
  const router = useRouter()

  return (
    <View style={styles.screen}>
      <Stack.Screen
        options={{
          title: t("check_in.success_title"),
          headerShadowVisible: false,
          headerTitle: "",
          headerTransparent: true,
          headerBackVisible: false,
        }}
      />
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Confetti
          autoplay
          count={150}
          colors={["#3DDCFF", "#FFC93D", "#6FDC3D", "#FF72B6", "#EAF1FB"]}
          containerStyle={styles.confetti}
          fadeOutOnEnd
          gravity={1.1}
          verticalSpacing={72}
        >
          <Confetti.Flake width={8} height={14} radius={4} />
          <Confetti.Flake width={10} height={10} radius={5} />
          <Confetti.Flake width={6} height={16} radius={3} />
        </Confetti>
      </View>

      <View pointerEvents="none" style={styles.orbBlue} />
      <View pointerEvents="none" style={styles.orbGreen} />

      <SafeAreaView style={styles.safeArea}>
        <View style={styles.content}>
          <View style={styles.eyebrow}>
            <View style={styles.eyebrowDot} />
            <AppText weight="semibold" style={styles.eyebrowText}>
              {t("check_in.success_eyebrow")}
            </AppText>
          </View>

          <View style={styles.checkmarkCircle}>
            <SymbolView
              name={{ ios: "checkmark", android: "check", web: "check" }}
              size={48}
              tintColor="#9DF36D"
            />
          </View>

          <AppText weight="bold" style={styles.title}>
            {t("check_in.success_title")}
          </AppText>
          <AppText style={styles.subtitle}>
            {t("check_in.success_description")}
          </AppText>

          <View style={styles.liveCard}>
            <View style={styles.liveHeader}>
              <View style={styles.liveDot} />
              <AppText weight="semibold" style={styles.liveLabel}>
                {t("check_in.success_feed_label")}
              </AppText>
            </View>
            <AppText style={styles.liveCopy}>
              {t("check_in.success_feed_description")}
            </AppText>
          </View>

          <Pressable
            onPress={() => router.navigate("/(app)/(tabs)/feed")}
            style={({ pressed }) => [
              styles.button,
              pressed && styles.buttonPressed,
            ]}
            accessibilityLabel={t("check_in.back_to_feed_action")}
          >
            <AppText weight="semibold" style={styles.buttonText}>
              {t("check_in.back_to_feed_action")}
            </AppText>
            <AppText weight="bold" style={styles.buttonArrow}>
              →
            </AppText>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    overflow: "hidden",
    backgroundColor: colors.background,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  confetti: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  orbBlue: {
    position: "absolute",
    top: -160,
    right: -130,
    width: 360,
    height: 360,
    borderRadius: 180,
    backgroundColor: "#3DDCFF12",
  },
  orbGreen: {
    position: "absolute",
    bottom: -220,
    left: -180,
    width: 440,
    height: 440,
    borderRadius: 220,
    backgroundColor: "#6FDC3D0D",
  },
  eyebrow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 24,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#6FDC3D55",
    backgroundColor: "#6FDC3D12",
  },
  eyebrowDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#6FDC3D",
  },
  eyebrowText: {
    color: "#A9F27E",
    fontSize: 11,
    letterSpacing: 1.2,
  },
  checkmarkCircle: {
    alignItems: "center",
    justifyContent: "center",
    width: 92,
    height: 92,
    marginBottom: 22,
    borderRadius: 46,
    borderWidth: 1,
    borderColor: "#6FDC3D99",
    backgroundColor: "#6FDC3D22",
    ...Platform.select({
      // shadow causes weird UI artifact on android
      ios: {
        shadowColor: "#6FDC3D",
        shadowOpacity: 0.35,
        shadowRadius: 22,
        shadowOffset: { width: 0, height: 8 },
      },
    }),
  },
  title: {
    color: colors.white,
    fontSize: 42,
    lineHeight: 50,
    textAlign: "center",
  },
  subtitle: {
    maxWidth: 330,
    marginTop: 10,
    color: "#AAB8D0",
    fontSize: 16,
    lineHeight: 24,
    textAlign: "center",
  },
  liveCard: {
    width: "100%",
    marginTop: 30,
    padding: 18,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#FFFFFF1A",
    backgroundColor: "#FFFFFF08",
    shadowColor: "#000000",
    shadowOpacity: 0.18,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 4,
  },
  liveHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#6FDC3D",
  },
  liveLabel: {
    color: "#A9F27E",
    fontSize: 11,
    letterSpacing: 1,
  },
  liveCopy: {
    marginTop: 8,
    color: "#C8D3E7",
    fontSize: 15,
    lineHeight: 22,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    gap: 12,
    minHeight: 56,
    marginTop: 18,
    borderRadius: 18,
    backgroundColor: "#6FDC3D",
    shadowColor: "#6FDC3D",
    shadowOpacity: 0.25,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 5,
  },
  buttonPressed: {
    opacity: 0.82,
    transform: [{ scale: 0.98 }],
  },
  buttonText: {
    color: "#10210E",
    fontSize: 16,
  },
  buttonArrow: {
    color: "#10210E",
    fontSize: 22,
  },
})
