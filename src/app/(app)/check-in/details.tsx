import { useMutation } from "@tanstack/react-query"
import { Stack, useLocalSearchParams, useRouter } from "expo-router"
import { useHeaderHeight } from "expo-router/react-navigation"
import { SymbolView } from "expo-symbols"
import { useEffect, useMemo, useState } from "react"
import { useTranslation } from "react-i18next"
import { Alert, Pressable, ScrollView, StyleSheet, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { createActivity, useFeed } from "@/data/activities"
import { useSession } from "@/data/session"
import { formatAddress } from "@/lib/address"
import { formatAuthError } from "@/lib/auth"
import { ApiNewPlace, ApiPlace } from "@/lib/models"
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
    newPlace?: string
    place?: string
  }>()
  const feedQuery = useFeed()

  const newPlace = useMemo(() => {
    if (!params.newPlace) return null
    return JSON.parse(params.newPlace) as ApiNewPlace
  }, [params.newPlace])

  const place = useMemo(() => {
    if (!params.place) return null
    return JSON.parse(params.place) as ApiPlace
  }, [params.place])

  const sessionQuery = useSession()
  const user = sessionQuery.data?.user
  const [selectedChildren, setSelectedChildren] = useState<string[]>(
    user?.profile?.kids || [],
  )
  const [note, setNote] = useState("")

  useEffect(() => {
    if (!newPlace && !place) {
      router.navigate("/(app)/check-in")
    }
  }, [place, newPlace, router])

  const handleSubmit = useMutation({
    mutationFn: (input: { kids: string[]; note: string }) => {
      return createActivity({
        kids: input.kids,
        note: input.note,
        placeId: place?.id ?? undefined,
        newPlace: newPlace ?? undefined,
      })
    },
    onSuccess: () => {
      feedQuery.refetch()
      router.navigate("/(app)/check-in/success")
    },
    onError: (error) => {
      Alert.alert(t("errors.check_in_failed"), formatAuthError(error))
    },
  })

  const selectedPlace = place || newPlace
  if (!selectedPlace) return null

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
                {selectedPlace.name}
              </AppText>
              <AppText style={styles.placeAddress}>
                {selectedPlace.address
                  ? formatAddress(selectedPlace.address)
                  : t("check_in.address_unavailable")}
              </AppText>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <SectionHeader
            label={t("check_in.children_section_title")}
            color="green"
            count={selectedChildren.length}
          />
          {user?.profile?.kids.length ? (
            <View style={styles.cardList}>
              {user.profile.kids.map((kid, i) => (
                <CheckInChildOption
                  key={i}
                  name={kid}
                  selected={selectedChildren.includes(kid)}
                  onPress={() => handlePressChild(kid)}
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
              : t("check_in.submit_action", { place: selectedPlace.name })
          }
          loading={handleSubmit.isPending}
          onPress={() =>
            handleSubmit.mutate({
              kids: selectedChildren,
              note,
            })
          }
          style={styles.submit}
        />
      </ScrollView>
    </AppKeyboardAvoidingView>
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
