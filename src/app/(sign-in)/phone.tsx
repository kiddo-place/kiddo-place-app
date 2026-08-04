import type { ConfirmationResult } from "@react-native-firebase/auth"
import { signInWithPhoneNumber } from "@react-native-firebase/auth"
import { useMutation } from "@tanstack/react-query"
import { useRouter } from "expo-router"
import { useState } from "react"
import { Alert, StyleSheet, View } from "react-native"

import { formatAuthError, firebaseAuth } from "@/lib/auth"
import { AppButton } from "@/ui/app-button"
import { AppText } from "@/ui/app-text"
import { AppTextInput } from "@/ui/app-text-input"
import { AuthBrand } from "@/ui/auth-brand"
import { AuthShell } from "@/ui/auth-shell"
import { icons } from "@/ui/icons"
import { colors } from "@/ui/theme"

type PhoneStep = "phone" | "code"

export default function PhoneSignIn() {
  const router = useRouter()
  const [step, setStep] = useState<PhoneStep>("phone")
  const [phone, setPhone] = useState("")
  const [code, setCode] = useState("")
  const [confirmation, setConfirmation] = useState<ConfirmationResult | null>(
    null,
  )

  const requestCode = useMutation({
    mutationFn: async () => {
      const normalizedPhone = phone.trim()
      if (!normalizedPhone) throw new Error("Enter a phone number to continue.")
      return signInWithPhoneNumber(firebaseAuth, normalizedPhone)
    },
    onSuccess: (nextConfirmation) => {
      setConfirmation(nextConfirmation)
      setCode("")
      setStep("code")
    },
    onError: (requestError) =>
      Alert.alert("Could not send code", formatAuthError(requestError)),
  })

  const verifyCode = useMutation({
    mutationFn: async () => {
      if (!confirmation) {
        throw new Error(
          "Your verification session expired. Request a new code.",
        )
      }
      return confirmation.confirm(code.trim())
    },
    onError: (verifyError) =>
      Alert.alert("Could not verify code", formatAuthError(verifyError)),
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
            title="Back"
            variant="secondary"
            onPress={goBack}
            style={styles.backButton}
          />
        </View>

        <View style={styles.progress}>
          <View style={[styles.progressBar, styles.progressActive]} />
          <View
            style={[
              styles.progressBar,
              step === "code" && styles.progressActive,
            ]}
          />
        </View>

        {step === "phone" ? (
          <PhoneNumberStep
            phone={phone}
            busy={busy}
            onChangePhone={setPhone}
            onSubmit={() => requestCode.mutate()}
          />
        ) : (
          <VerificationCodeStep
            phone={phone}
            code={code}
            busy={busy}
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
  onChangePhone,
  onSubmit,
}: {
  phone: string
  busy: boolean
  onChangePhone: (value: string) => void
  onSubmit: () => void
}) {
  return (
    <View style={styles.stepContent}>
      <View style={styles.heading}>
        <AppText weight="bold" style={styles.title}>
          Stay in the loop.
        </AppText>
        <AppText style={styles.description}>
          We&apos;ll send a one-time code to your phone. No password to
          remember.
        </AppText>
      </View>

      <View style={styles.form}>
        <AppText weight="semibold" style={styles.label}>
          Mobile number
        </AppText>
        <AppTextInput
          value={phone}
          onChangeText={onChangePhone}
          placeholder="+1 555 123 4567"
          placeholderTextColor={colors.muted}
          keyboardType="phone-pad"
          autoComplete="tel"
          autoCorrect={false}
          style={styles.input}
        />
        <AppText style={styles.hint}>
          Include your country code so we can find you anywhere.
        </AppText>
      </View>

      <AppButton
        title="Send me a code"
        icon={icons.send}
        loading={busy}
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
  onChangeCode,
  onVerify,
  onResend,
  onChangeNumber,
}: {
  phone: string
  code: string
  busy: boolean
  onChangeCode: (value: string) => void
  onVerify: () => void
  onResend: () => void
  onChangeNumber: () => void
}) {
  return (
    <View style={styles.stepContent}>
      <View style={styles.heading}>
        <AppText weight="bold" style={styles.title}>
          Check your messages.
        </AppText>
        <AppText style={styles.description}>
          Enter the six-digit code we sent to your phone.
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
            Code sent to
          </AppText>
          <AppText style={styles.sentPhone}>{phone}</AppText>
        </View>
        <AppButton
          title="Change"
          variant="outline"
          onPress={onChangeNumber}
          style={styles.changeButton}
        />
      </View>

      <View style={styles.form}>
        <AppText weight="semibold" style={styles.label}>
          Verification code
        </AppText>
        <AppTextInput
          value={code}
          onChangeText={onChangeCode}
          placeholder="000000"
          placeholderTextColor="#52627D"
          keyboardType="number-pad"
          autoComplete="one-time-code"
          autoFocus
          maxLength={6}
          style={styles.codeInput}
        />
      </View>

      <AppButton
        title="Verify and continue"
        icon={icons.accept}
        loading={busy}
        disabled={code.trim().length < 6}
        onPress={onVerify}
      />

      <View style={styles.codeActions}>
        <AppButton
          title="Resend code"
          variant="outline"
          loading={busy}
          disabled={busy}
          onPress={onResend}
          style={styles.actionButton}
        />
        <AppText style={styles.actionHint}>
          Didn&apos;t get it? Check your spam or request a new code.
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
  progress: {
    flexDirection: "row",
    gap: 7,
  },
  progressBar: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#FFFFFF18",
  },
  progressActive: {
    backgroundColor: colors.cyan,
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
