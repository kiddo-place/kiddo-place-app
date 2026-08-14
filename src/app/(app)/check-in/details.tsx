import { useMutation } from "@tanstack/react-query"
import type * as Location from "expo-location"
import { Stack, useLocalSearchParams, useRouter } from "expo-router"
import { useHeaderHeight } from "expo-router/react-navigation"
import { SymbolView } from "expo-symbols"
import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import { Alert, Pressable, ScrollView, StyleSheet, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { formatAuthError } from "@/lib/auth"
import { createCheckIn } from "@/lib/data"
import type {
  CheckInLocation,
  CheckInLocationDraft,
  CheckInPlaceDraft,
} from "@/lib/types"
import { useAuth } from "@/providers/auth-provider"
import { AppButton } from "@/ui/app-button"
import { AppKeyboardAvoidingView } from "@/ui/app-keyboard-avoiding-view"
import { AppText } from "@/ui/app-text"
import { CheckInChildOption } from "@/ui/check-in/child-card"
import { CheckInNoteInput } from "@/ui/check-in/note-input"
import { icons } from "@/ui/icons"
import { SectionHeader } from "@/ui/section-header"
import { colors } from "@/ui/theme"

function HeaderTitle() {
  const { t } = useTranslation()

  return (
    <AppText weight="semibold" style={{ fontSize: 18 }}>
      {t("check_in.screen_title")}
    </AppText>
  )
}

export default function CheckInDetails() {
  const { t } = useTranslation()
  const router = useRouter()
  const headerHeight = useHeaderHeight()
  const insets = useSafeAreaInsets()
  const params = useLocalSearchParams<{
    location?: string | string[]
    place?: string | string[]
  }>()
  const { profile } = useAuth()
  const [selectedChildren, setSelectedChildren] = useState<string[]>(
    profile?.children || [],
  )
  const [note, setNote] = useState("")
  const locationDraft = parseCheckInLocationDraft(firstParam(params.location))
  const place = parsePlace(firstParam(params.place))

  useEffect(() => {
    if (locationDraft && place) return
    router.replace("/(app)/check-in")
  }, [locationDraft, place, router])

  const handleSubmit = useMutation({
    mutationFn: (input: {
      location: CheckInLocation
      children: string[]
      note: string
    }) => createCheckIn(input),
    onSuccess: () => {
      router.replace("/(app)/check-in/success")
    },
    onError: (error) => {
      Alert.alert(t("errors.check_in_failed"), formatAuthError(error))
    },
  })

  if (!locationDraft || !place) return null

  const placeAddress = formatPlaceAddress(place.address)
  const location: CheckInLocation =
    locationDraft.kind === "existing"
      ? locationDraft
      : {
          kind: "new",
          name: locationDraft.name,
          address: formatAddress(locationDraft.address),
          latitude: locationDraft.latitude,
          longitude: locationDraft.longitude,
        }

  function handlePressChild(child: string) {
    setSelectedChildren((current) =>
      current.includes(child)
        ? current.filter((selectedChild) => selectedChild !== child)
        : [...current, child],
    )
  }

  return (
    <AppKeyboardAvoidingView>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: headerHeight + 16,
            paddingBottom: insets.bottom + 32,
          },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <Stack.Screen
          options={{
            title: t("check_in.screen_title"),
            headerBackButtonDisplayMode: "minimal",
            headerShadowVisible: false,
            headerTitle: () => <HeaderTitle />,
            headerTransparent: true,
          }}
        />
        <View style={styles.section}>
          <SectionHeader
            label={t("check_in.place_section_title")}
            color="blue"
            action={
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t("common.change")}
                hitSlop={8}
                onPress={() => router.back()}
                style={({ pressed }) => [
                  styles.changeButton,
                  pressed && styles.pressed,
                ]}
              >
                <AppText weight="semibold" style={styles.changeText}>
                  {t("common.change")}
                </AppText>
              </Pressable>
            }
          />
          <View style={styles.placeBox}>
            <View style={styles.placeIcon}>
              <SymbolView
                name={icons.location}
                size={21}
                tintColor={colors.limeLight}
              />
            </View>
            <View style={styles.placeCopy}>
              <AppText weight="semibold" style={styles.placeName}>
                {place.name}
              </AppText>
              <AppText style={styles.placeAddress}>
                {placeAddress || t("check_in.address_unavailable")}
              </AppText>
              {!!place.attribution?.trim() && (
                <AppText style={styles.attribution}>
                  {t("check_in.place_attribution", {
                    attribution: place.attribution,
                  })}
                </AppText>
              )}
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <SectionHeader
            label={t("check_in.children_section_title")}
            color="green"
            count={selectedChildren.length}
          />
          {profile?.children.length ? (
            <View style={styles.cardList}>
              {profile.children.map((child) => (
                <CheckInChildOption
                  key={child}
                  name={child}
                  selected={selectedChildren.includes(child)}
                  onPress={() => handlePressChild(child)}
                />
              ))}
            </View>
          ) : (
            <View style={styles.emptyCard}>
              <AppText style={styles.emptyText}>
                {t("check_in.empty_children")}
              </AppText>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <SectionHeader
            label={t("check_in.note_section_title")}
            color="blue"
          />
          <AppText style={styles.hint}>
            {t("check_in.note_description")}
          </AppText>
          <CheckInNoteInput value={note} onChangeText={setNote} />
        </View>

        <AppButton
          title={
            handleSubmit.isPending
              ? t("check_in.submitting")
              : t("check_in.submit_action", { place: place.name })
          }
          loading={handleSubmit.isPending}
          onPress={() =>
            handleSubmit.mutate({
              location,
              children: selectedChildren,
              note,
            })
          }
          style={styles.submit}
        />
      </ScrollView>
    </AppKeyboardAvoidingView>
  )
}

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

function parseCheckInLocationDraft(
  value?: string,
): CheckInLocationDraft | null {
  if (!value) return null

  try {
    const parsed = JSON.parse(value) as Record<string, unknown>
    if (parsed.kind === "existing" && typeof parsed.placeId === "string") {
      return { kind: "existing", placeId: parsed.placeId }
    }
    if (
      parsed.kind === "new" &&
      typeof parsed.name === "string" &&
      (parsed.address === null || isGeocodedAddress(parsed.address)) &&
      typeof parsed.latitude === "number" &&
      typeof parsed.longitude === "number"
    ) {
      return {
        kind: "new",
        name: parsed.name,
        address: parsed.address,
        latitude: parsed.latitude,
        longitude: parsed.longitude,
      }
    }
  } catch {
    return null
  }

  return null
}

function parsePlace(value?: string): CheckInPlaceDraft | null {
  if (!value) return null

  try {
    const parsed = JSON.parse(value) as Record<string, unknown>
    if (
      typeof parsed.id === "string" &&
      typeof parsed.name === "string" &&
      (typeof parsed.address === "string" ||
        parsed.address === null ||
        isGeocodedAddress(parsed.address)) &&
      typeof parsed.latitude === "number" &&
      typeof parsed.longitude === "number"
    ) {
      return {
        id: parsed.id,
        name: parsed.name,
        address: parsed.address,
        latitude: parsed.latitude,
        longitude: parsed.longitude,
        ...(typeof parsed.attribution === "string"
          ? { attribution: parsed.attribution }
          : {}),
      }
    }
  } catch {
    return null
  }

  return null
}

function isGeocodedAddress(
  value: unknown,
): value is Location.LocationGeocodedAddress {
  return Boolean(value && typeof value === "object")
}

function formatPlaceAddress(address: CheckInPlaceDraft["address"]) {
  return typeof address === "string" ? address : formatAddress(address)
}

function formatAddress(
  address: Exclude<CheckInPlaceDraft["address"], string> | undefined,
) {
  if (!address) return ""

  const street = [address.streetNumber, address.street]
    .filter((part): part is string => !!part)
    .join(" ")
  const locality = [address.postalCode, address.city]
    .filter((part): part is string => !!part)
    .join(" ")

  return (
    [street, locality].filter((part): part is string => !!part).join(", ") ||
    address.formattedAddress ||
    ""
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    gap: 25,
    paddingHorizontal: 16,
  },
  section: {
    gap: 12,
  },
  placeBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    padding: 13,
    borderWidth: 1,
    borderColor: "#6FDC3D66",
    borderRadius: 20,
    backgroundColor: "#6FDC3D12",
  },
  placeIcon: {
    alignItems: "center",
    justifyContent: "center",
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: "#6FDC3D1D",
  },
  placeCopy: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  placeName: {
    color: colors.white,
    fontSize: 16,
  },
  placeAddress: {
    color: colors.muted,
    fontSize: 13,
  },
  attribution: {
    color: colors.muted,
    fontSize: 12,
  },
  changeButton: {
    paddingHorizontal: 5,
    paddingVertical: 8,
  },
  changeText: {
    color: colors.cyanLight,
    fontSize: 14,
  },
  pressed: {
    opacity: 0.76,
  },
  cardList: {
    gap: 10,
  },
  hint: {
    marginTop: -4,
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
  },
  emptyCard: {
    padding: 15,
    borderWidth: 1,
    borderColor: "#FFFFFF14",
    borderRadius: 17,
    backgroundColor: "#FFFFFF06",
  },
  emptyText: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
  },
  submit: {
    marginTop: -7,
  },
})
