import { useMutation } from "@tanstack/react-query"
import { useRouter } from "expo-router"
import { useEffect, useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import { Alert, StyleSheet, View } from "react-native"

import { requestPhoneCode, verifyPhoneCode } from "@/data/login"
import { useSession } from "@/data/session"
import { formatAuthError } from "@/lib/auth"
import { getStorageItem, setStorageItem } from "@/lib/storage"
import { AppButton } from "@/ui/app-button"
import { AppText } from "@/ui/app-text"
import { AppTextInput } from "@/ui/app-text-input"
import { AuthBrand } from "@/ui/auth/auth-brand"
import { AuthShell } from "@/ui/auth/auth-shell"
import { icons } from "@/ui/icons"
import { StepIndicator } from "@/ui/step-indicator"
import { colors } from "@/ui/theme"

type PhoneStep = "phone" | "code"

const SMS_COOLDOWN_MS = 60_000
const SMS_COOLDOWN_STORAGE_KEY = "auth.smsCooldownStartedAt"

export default function PhoneSignIn() {
  const { t } = useTranslation()
  const router = useRouter()
  const sessionQuery = useSession()
  const [step, setStep] = useState<PhoneStep>("phone")
  const [phone, setPhone] = useState("")
  const [code, setCode] = useState("")
  const [cooldownReady, setCooldownReady] = useState(false)
  const [cooldownUntil, setCooldownUntil] = useState(0)
  const [now, setNow] = useState(() => Date.now())
  const cooldownUntilRef = useRef<number | null>(null)
  const [confirmation, setConfirmation] = useState<string | null>(null)

  useEffect(() => {
    let isMounted = true

    getStorageItem(SMS_COOLDOWN_STORAGE_KEY)
      .then((value) => {
        if (!isMounted) return

        const startedAt = Number(value)
        const storedCooldownUntil = Number.isFinite(startedAt)
          ? startedAt + SMS_COOLDOWN_MS
          : 0
        const nextCooldownUntil =
          storedCooldownUntil > Date.now() ? storedCooldownUntil : 0

        cooldownUntilRef.current = nextCooldownUntil
        setCooldownUntil(nextCooldownUntil)
        setCooldownReady(true)
      })
      .catch(() => {
        if (!isMounted) return

        cooldownUntilRef.current = 0
        setCooldownUntil(0)
        setCooldownReady(true)
      })

    return () => {
      isMounted = false
    }
  }, [])

  useEffect(() => {
    if (!cooldownUntil) return

    const interval = setInterval(() => {
      const currentTime = Date.now()
      setNow(currentTime)

      if (currentTime >= cooldownUntil) {
        cooldownUntilRef.current = 0
        setCooldownUntil(0)
      }
    }, 1_000)

    return () => clearInterval(interval)
  }, [cooldownUntil])

  const cooldownSeconds = Math.max(0, Math.ceil((cooldownUntil - now) / 1_000))

  const requestCode = useMutation({
    mutationFn: async () => {
      let normalizedPhone = phone.replace(/\s/g, "")
      if (!normalizedPhone) throw new Error(t("auth.phone_number_required"))

      if (normalizedPhone.startsWith("+4901")) {
        normalizedPhone = normalizedPhone.replace(/^\+4901/, "+491")
      }

      if (!normalizedPhone.startsWith("+49")) {
        throw new Error(t("auth.german_number_required"))
      }
      if (normalizedPhone.length < 13 || normalizedPhone.length > 14) {
        throw new Error(t("auth.invalid_german_number"))
      }

      // if (!cooldownReady) {
      //   throw new Error(t("auth.code_cooldown_checking"))
      // }

      // const currentTime = Date.now()
      // const currentCooldownUntil = cooldownUntilRef.current ?? 0
      // if (currentTime < currentCooldownUntil) {
      //   const seconds = Math.ceil((currentCooldownUntil - currentTime) / 1_000)
      //   throw new Error(t("auth.code_wait", { seconds }))
      // }

      // const nextCooldownUntil = currentTime + SMS_COOLDOWN_MS
      // cooldownUntilRef.current = nextCooldownUntil
      // setCooldownUntil(nextCooldownUntil)
      // setNow(currentTime)
      // await setStorageItem(SMS_COOLDOWN_STORAGE_KEY, String(currentTime))

      return requestPhoneCode(normalizedPhone)
    },
    onSuccess: (nextVerification) => {
      setConfirmation(nextVerification.id)
      setCode("")
      setStep("code")
    },
    onError: (requestError) => {
      Alert.alert(
        t("errors.auth_code_request_failed"),
        formatAuthError(requestError),
      )
    },
  })

  const verifyCode = useMutation({
    mutationFn: async () => {
      if (!confirmation) {
        throw new Error(t("auth.session_expired"))
      }
      return verifyPhoneCode(confirmation, code.trim())
    },
    onSuccess: async () => {
      await sessionQuery.refetch()
      router.navigate("/")
    },
    onError: (verifyError) =>
      Alert.alert(
        t("errors.auth_code_verification_failed"),
        formatAuthError(verifyError),
      ),
  })

  const busy = requestCode.isPending || verifyCode.isPending

  function goBack() {
    if (step === "code") {
      setStep("phone")
      setCode("")
      return
    }
    router.back()
  }

  return (
    <AuthShell>
      <View style={styles.content}>
        <View style={styles.topRow}>
          <AuthBrand />
          <AppButton
            title={t("auth.phone_back")}
            variant="secondary"
            onPress={goBack}
            style={styles.backButton}
          />
        </View>

        <StepIndicator step={step === "code" ? 2 : 1} total={2} />

        {step === "phone" ? (
          <PhoneNumberStep
            phone={phone}
            busy={requestCode.isPending}
            cooldownReady={cooldownReady}
            cooldownSeconds={cooldownSeconds}
            onChangePhone={setPhone}
            onSubmit={() => requestCode.mutate()}
          />
        ) : (
          <VerificationCodeStep
            phone={phone}
            code={code}
            busy={busy}
            verifying={verifyCode.isPending}
            resending={requestCode.isPending}
            cooldownSeconds={cooldownSeconds}
            onChangeCode={setCode}
            onVerify={() => verifyCode.mutate()}
            onResend={() => requestCode.mutate()}
            onChangeNumber={goBack}
          />
        )}
      </View>
    </AuthShell>
  )
}

function PhoneNumberStep({
  phone,
  busy,
  cooldownReady,
  cooldownSeconds,
  onChangePhone,
  onSubmit,
}: {
  phone: string
  busy: boolean
  cooldownReady: boolean
  cooldownSeconds: number
  onChangePhone: (value: string) => void
  onSubmit: () => void
}) {
  const { t } = useTranslation()

  return (
    <View style={styles.stepContent}>
      <View style={styles.heading}>
        <AppText weight="bold" style={styles.title}>
          {t("auth.phone_sign_in_title")}
        </AppText>
        <AppText style={styles.description}>
          {t("auth.phone_sign_in_description")}
        </AppText>
      </View>

      <View style={styles.form}>
        <AppText weight="semibold" style={styles.label}>
          {t("auth.phone_number_label")}
        </AppText>
        <AppTextInput
          value={phone}
          onChangeText={onChangePhone}
          placeholder="+49 155 123 4567"
          placeholderTextColor={colors.muted}
          keyboardType="phone-pad"
          autoComplete="tel"
          autoCorrect={false}
          accessibilityLabel={t("auth.phone_number_label")}
          style={styles.input}
        />
        <AppText style={styles.hint}>{t("auth.country_code_hint")}</AppText>
        {cooldownSeconds > 0 && (
          <AppText style={styles.cooldownHint}>
            {t("auth.code_cooldown", { seconds: cooldownSeconds })}
          </AppText>
        )}
      </View>

      <AppButton
        title={t("auth.request_code")}
        icon={icons.send}
        loading={busy}
        // disabled={!phone.trim() || !cooldownReady || cooldownSeconds > 0}
        disabled={!phone.trim()}
        onPress={onSubmit}
      />
    </View>
  )
}

function VerificationCodeStep({
  phone,
  code,
  busy,
  verifying,
  resending,
  cooldownSeconds,
  onChangeCode,
  onVerify,
  onResend,
  onChangeNumber,
}: {
  phone: string
  code: string
  busy: boolean
  verifying: boolean
  resending: boolean
  cooldownSeconds: number
  onChangeCode: (value: string) => void
  onVerify: () => void
  onResend: () => void
  onChangeNumber: () => void
}) {
  const { t } = useTranslation()

  return (
    <View style={styles.stepContent}>
      <View style={styles.heading}>
        <AppText weight="bold" style={styles.title}>
          {t("auth.code_check_messages")}
        </AppText>
        <AppText style={styles.description}>
          {t("auth.verification_code_hint")}
        </AppText>
      </View>

      <View style={styles.sentCard}>
        <View style={styles.sentIcon}>
          <AppText weight="bold" style={styles.sentIconText}>
            SMS
          </AppText>
        </View>
        <View style={styles.sentCopy}>
          <AppText weight="semibold" style={styles.sentTitle}>
            {t("auth.code_sent_to")}
          </AppText>
          <AppText style={styles.sentPhone}>{phone}</AppText>
        </View>
        <AppButton
          title={t("auth.phone_change")}
          variant="outline"
          disabled={busy}
          onPress={onChangeNumber}
          style={styles.changeButton}
        />
      </View>

      <View style={styles.form}>
        <AppText weight="semibold" style={styles.label}>
          {t("auth.verification_code_label")}
        </AppText>
        <AppTextInput
          value={code}
          onChangeText={onChangeCode}
          placeholder="000000"
          placeholderTextColor="#52627D"
          keyboardType="number-pad"
          autoComplete="one-time-code"
          accessibilityLabel={t("auth.verification_code_label")}
          autoFocus
          maxLength={6}
          style={styles.codeInput}
        />
      </View>

      <AppButton
        title={t("auth.verify_code")}
        icon={icons.accept}
        loading={verifying}
        disabled={code.trim().length < 6 || resending}
        onPress={onVerify}
      />

      <View style={styles.codeActions}>
        <AppButton
          title={t("auth.resend_code")}
          variant="outline"
          loading={resending}
          disabled={verifying || cooldownSeconds > 0}
          onPress={onResend}
          style={styles.actionButton}
        />
        <AppText style={styles.actionHint}>
          {cooldownSeconds > 0
            ? t("auth.code_cooldown", { seconds: cooldownSeconds })
            : t("auth.code_not_received")}
        </AppText>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    justifyContent: "center",
    gap: 24,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  backButton: {
    minHeight: 42,
    paddingHorizontal: 13,
    borderRadius: 13,
  },
  stepContent: {
    gap: 21,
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
  form: {
    gap: 9,
  },
  label: {
    color: colors.soft,
    fontSize: 14,
  },
  input: {
    minHeight: 58,
    borderRadius: 17,
    borderColor: "#3DDCFF40",
    backgroundColor: "#FFFFFF08",
    letterSpacing: 0,
  },
  hint: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 18,
  },
  cooldownHint: {
    color: colors.cyanLight,
    fontSize: 13,
    lineHeight: 18,
  },
  sentCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    padding: 13,
    borderWidth: 1,
    borderColor: "#3DDCFF2E",
    borderRadius: 18,
    backgroundColor: "#3DDCFF0A",
  },
  sentIcon: {
    alignItems: "center",
    justifyContent: "center",
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#3DDCFF18",
  },
  sentIconText: {
    color: colors.cyanLight,
    fontSize: 10,
    letterSpacing: 0.5,
  },
  sentCopy: {
    flex: 1,
    gap: 2,
  },
  sentTitle: {
    color: colors.white,
    fontSize: 14,
  },
  sentPhone: {
    color: colors.muted,
    fontSize: 13,
  },
  changeButton: {
    minHeight: 38,
    paddingHorizontal: 11,
    borderRadius: 12,
  },
  codeInput: {
    minHeight: 70,
    borderRadius: 18,
    borderColor: "#6FDC3D55",
    backgroundColor: "#6FDC3D0D",
    fontSize: 28,
    letterSpacing: 9,
    textAlign: "center",
  },
  codeActions: {
    alignItems: "center",
    gap: 9,
  },
  actionButton: {
    alignSelf: "stretch",
  },
  actionHint: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center",
  },
})
