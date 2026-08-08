import { useMutation } from "@tanstack/react-query"
import { Stack, useLocalSearchParams } from "expo-router"
import { useHeaderHeight } from "expo-router/react-navigation"
import { useTranslation } from "react-i18next"
import {
  Alert,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { useCheckIn } from "@/data/check-in"
import { formatAuthError } from "@/lib/auth"
import { checkout } from "@/lib/data"
import { useAuth } from "@/providers/auth-provider"
import { AppButton } from "@/ui/app-button"
import { AppMap } from "@/ui/app-map"
import { AppText } from "@/ui/app-text"
import { FeedCardContent } from "@/ui/feed-card"
import { icons } from "@/ui/icons"
import { StatusMessage } from "@/ui/status-message"
import { colors } from "@/ui/theme"

export default function CheckInDetails() {
  const { t } = useTranslation()
  const { firebaseUser } = useAuth()
  const headerHeight = useHeaderHeight()
  const insets = useSafeAreaInsets()
  const params = useLocalSearchParams<{
    checkInId?: string | string[]
  }>()
  const checkInId = firstParam(params.checkInId)
  const checkInQuery = useCheckIn(checkInId)
  const item = checkInQuery.data

  const handleCheckout = useMutation({
    mutationFn: (id: string) => checkout(id),
    onSuccess: () => checkInQuery.refetch(),
    onError: (error) => {
      Alert.alert(t("errors.couldNotCheckOut"), formatAuthError(error))
    },
  })

  function confirmCheckout(id: string) {
    Alert.alert(t("feed.checkOutQuestion"), t("feed.checkOutDescription"), [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("feed.checkOut"),
        style: "destructive",
        onPress: () => handleCheckout.mutate(id),
      },
    ])
  }

  function openInMaps() {
    if (!item) return

    const { latitude, longitude, name } = item.location
    const label = encodeURIComponent(name)
    const url = Platform.select({
      ios: `http://maps.apple.com/?ll=${latitude},${longitude}&q=${label}`,
      android: `geo:${latitude},${longitude}?q=${latitude},${longitude}(${label})`,
      default: `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`,
    })

    if (url) void Linking.openURL(url)
  }

  const screen = (
    <Stack.Screen
      options={{
        headerBackButtonDisplayMode: "minimal",
        headerShadowVisible: false,
        headerTitle: () => (
          <AppText weight="semibold" style={{ fontSize: 18 }}>
            {t("checkInDetails.header")}
          </AppText>
        ),
        headerTransparent: true,
      }}
    />
  )

  if (checkInQuery.isPending && checkInId) {
    return (
      <View style={styles.screen}>
        {screen}
        <View style={[styles.message, { paddingTop: headerHeight + 16 }]}>
          <StatusMessage
            title={t("checkInDetails.pendingTitle")}
            detail={t("checkInDetails.pendingDetail")}
          />
        </View>
      </View>
    )
  }

  if (checkInQuery.error || !item) {
    return (
      <View style={styles.screen}>
        {screen}
        <View style={[styles.message, { paddingTop: headerHeight + 16 }]}>
          <StatusMessage
            title={
              checkInQuery.error
                ? t("feed.errorTitle")
                : t("checkInDetails.unavailableTitle")
            }
            detail={
              checkInQuery.error
                ? formatAuthError(checkInQuery.error)
                : t("checkInDetails.unavailableDetail")
            }
            tone={checkInQuery.error ? "error" : undefined}
          />
        </View>
      </View>
    )
  }

  return (
    <View style={styles.screen}>
      {screen}
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: headerHeight + 16,
            paddingBottom: insets.bottom + 32,
          },
        ]}
      >
        <FeedCardContent
          item={item}
          currentUserId={firebaseUser?.uid}
          onCheckOut={confirmCheckout}
        />

        <View style={styles.mapBox}>
          <AppMap
            defaultCenter={{
              latitude: item.location.latitude,
              longitude: item.location.longitude,
            }}
            defaultZoom={15}
            activePin={{
              properties: { name: item.location.name },
              coords: {
                latitude: item.location.latitude,
                longitude: item.location.longitude,
              },
            }}
          />
        </View>

        <AppButton
          title={t("checkInDetails.openInMaps")}
          variant="outline"
          icon={icons.location}
          onPress={openInMaps}
        />
      </ScrollView>
    </View>
  )
}

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    gap: 24,
    paddingHorizontal: 16,
  },
  mapBox: {
    height: 240,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#3DDCFF3D",
    borderRadius: 22,
    backgroundColor: colors.mapLoading,
  },
  message: {
    paddingHorizontal: 16,
  },
})
