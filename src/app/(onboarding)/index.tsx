import { useRouter } from "expo-router"
import { Trans, useTranslation } from "react-i18next"
import { Linking, StyleSheet, View } from "react-native"

import { AppButton } from "@/ui/app-button"
import { AppText } from "@/ui/app-text"
import { AuthShell } from "@/ui/auth/auth-shell"
import { icons } from "@/ui/icons"
import { OnboardingHeader } from "@/ui/onboarding/onboarding-header"
import { colors } from "@/ui/theme"

export default function Welcome() {
  const { t } = useTranslation()
  const router = useRouter()

  return (
    <AuthShell>
      <View style={styles.content}>
        <OnboardingHeader step={1} />

        <View style={styles.heading}>
          <AppText weight="bold" style={styles.title}>
            {t("onboarding.welcome_title")}
          </AppText>
          <AppText style={styles.description}>
            {t("onboarding.welcome_description")}
          </AppText>
        </View>

        <AppText style={styles.legal}>
          <Trans
            i18nKey="onboarding.welcome_agreement"
            components={{
              privacyPolicy: (
                <AppText
                  accessibilityRole="link"
                  onPress={() =>
                    void Linking.openURL(
                      "https://kiddo-place.github.io/datenschutz.html",
                    )
                  }
                  style={styles.link}
                />
              ),
              termsOfUse: (
                <AppText
                  accessibilityRole="link"
                  onPress={() =>
                    void Linking.openURL(
                      "https://kiddo-place.github.io/nutzungsbedingungen.html",
                    )
                  }
                  style={styles.link}
                />
              ),
            }}
          />
        </AppText>

        <AppButton
          title={t("onboarding.continue_action")}
          icon={icons.accept}
          onPress={() => router.navigate("/(onboarding)/invite-code")}
        />
      </View>
    </AuthShell>
  )
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    justifyContent: "center",
    gap: 25,
  },
  heading: {
    gap: 8,
  },
  title: {
    color: colors.white,
    fontSize: 32,
    lineHeight: 38,
  },
  description: {
    color: "#AAB8D0",
    fontSize: 16,
    lineHeight: 23,
  },
  legal: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 19,
    textAlign: "center",
  },
  link: {
    color: colors.cyanLight,
    textDecorationLine: "underline",
  },
})
