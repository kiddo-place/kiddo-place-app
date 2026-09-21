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

import { endActivity, useActivity, useFeed } from "@/data/activities"
import { useSession } from "@/data/session"
import { formatAuthError } from "@/lib/auth"
import { AppButton } from "@/ui/app-button"
import { AppMap } from "@/ui/app-map"
import { AppText } from "@/ui/app-text"
import { CheckinDivider } from "@/ui/feed/checkin-divider"
import { FeedCheckInNote } from "@/ui/feed/checkin-note"
import { FeedCheckoutButton } from "@/ui/feed/checkout-button"
import { FeedLocation } from "@/ui/feed/location"
import { FeedOwnerInfo } from "@/ui/feed/owner-info"
import { icons } from "@/ui/icons"
import { StatusMessage } from "@/ui/status-message"
import { colors } from "@/ui/theme"
import { WithChildren } from "@/ui/with-children"

export default function ActivityDetails() {
  const { t } = useTranslation()
  const headerHeight = useHeaderHeight()
  const insets = useSafeAreaInsets()
  const { activityId } = useLocalSearchParams<{
    activityId: string
  }>()

  const sessionQuery = useSession()
  const user = sessionQuery.data?.user
  const activityQuery = useActivity(activityId)
  const feedQuery = useFeed()
  const activity = activityQuery.data

  const handleEnd = useMutation({
    mutationFn: (id: string) => endActivity(id),
    onSuccess: async () => {
      feedQuery.refetch()
      await activityQuery.refetch()
    },
    onError: (error) => {
      Alert.alert(t("errors.checkout_failed"), formatAuthError(error))
    },
  })

  function confirmEndActivity(id: string) {
    Alert.alert(
      t("feed.checkout_confirmation_title"),
      t("feed.checkout_confirmation_description"),
      [
        { text: t("common.cancel"), style: "cancel" },
        {
          text: t("feed.checkout_action"),
          style: "destructive",
          onPress: () => handleEnd.mutate(id),
        },
      ],
    )
  }

  function handleOpenMapPress() {
    if (!activity) return

    const { latitude, longitude, name } = activity.placeSnapshot
    const label = encodeURIComponent(name)
    const url = Platform.select({
      ios: `http://maps.apple.com/?ll=${latitude},${longitude}&q=${label}`,
      // or use this to open the default geo map instead of apple maps?
      // ios: `geo-navigation:///place?coordinate=${latitude},${longitude}`,
      android: `geo:${latitude},${longitude}?q=${latitude},${longitude}(${label})`,
    })

    if (url) void Linking.openURL(url)
  }

  const screen = (
    <Stack.Screen
      options={{
        title: t("feed.detail_title"),
        headerBackButtonDisplayMode: "minimal",
        headerShadowVisible: false,
        headerTitle: () => (
          <AppText weight="semibold" style={{ fontSize: 18 }}>
            {t("feed.detail_title")}
          </AppText>
        ),
        headerTransparent: true,
      }}
    />
  )

  if (activityQuery.isPending && activityId) {
    return (
      <View style={styles.screen}>
        {screen}
        <View style={[styles.message, { paddingTop: headerHeight + 16 }]}>
          <StatusMessage
            title={t("feed.detail_loading_title")}
            detail={t("feed.detail_loading_detail")}
          />
        </View>
      </View>
    )
  }

  if (activityQuery.error || !activity) {
    return (
      <View style={styles.screen}>
        {screen}
        <View style={[styles.message, { paddingTop: headerHeight + 16 }]}>
          <StatusMessage
            title={
              activityQuery.error
                ? t("feed.detail_error_title")
                : t("feed.detail_unavailable_title")
            }
            detail={
              activityQuery.error
                ? formatAuthError(activityQuery.error)
                : t("feed.detail_unavailable_detail")
            }
            tone={activityQuery.error ? "error" : undefined}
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
        <FeedOwnerInfo item={activity} currentUserId={user?.id} />
        <CheckinDivider />
        <FeedLocation
          place={activity.placeSnapshot}
          active={activity.status === "active"}
        />
        <CheckinDivider />
        <WithChildren
          names={activity.kids}
          label={t("feed.children_label")}
          color="green"
        />
        <FeedCheckInNote note={activity.note} />
        <FeedCheckoutButton
          item={activity}
          currentUserId={user?.id}
          loading={handleEnd.isPending}
          onPress={confirmEndActivity}
        />

        <View style={styles.mapBox}>
          <AppMap
            defaultCenter={{
              latitude: activity.placeSnapshot.latitude,
              longitude: activity.placeSnapshot.longitude,
            }}
            defaultZoom={15}
            activePin={{
              properties: { name: activity.placeSnapshot.name },
              coords: {
                latitude: activity.placeSnapshot.latitude,
                longitude: activity.placeSnapshot.longitude,
              },
            }}
          />
        </View>

        <AppButton
          title={t("feed.open_in_maps_action")}
          variant="outline"
          icon={icons.location}
          onPress={handleOpenMapPress}
        />
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    gap: 20,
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
