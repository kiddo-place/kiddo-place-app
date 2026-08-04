import { RefreshControl, Text, View, Button } from "react-native"

import { styles } from "@/components/screen"
import { useFeed } from "@/data/feed"
import { formatAuthError } from "@/lib/auth"
import { checkout } from "@/lib/data"
import type { FeedItem } from "@/lib/types"
import { useAuth } from "@/providers/auth-provider"
import { AppText } from "@/ui/app-text"
import { Card } from "@/ui/card"
import { ScrollScreen } from "@/ui/scroll-screen"

function dateLabel(timestamp: FeedItem["checkedInAt"]) {
  return timestamp?.toDate().toLocaleString() ?? "Just now"
}

export default function Feed() {
  const { firebaseUser } = useAuth()

  const feedQuery = useFeed()

  async function checkOut(checkInId: string) {
    try {
      await checkout(checkInId)
    } catch (checkoutError) {
      alert(formatAuthError(checkoutError))
    }
  }

  return (
    <ScrollScreen
      refreshControl={
        <RefreshControl
          refreshing={feedQuery.isRefetching}
          onRefresh={() => void feedQuery.refetch()}
        />
      }
    >
      <View style={{ gap: 16, paddingVertical: 16 }}>
        {!!feedQuery.error && (
          <Text style={styles.error}>{formatAuthError(feedQuery.error)}</Text>
        )}

        {!!feedQuery.data?.currentUserCheckin && (
          <View style={{ paddingHorizontal: 16 }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
                marginBottom: 12,
              }}
            >
              <Dot color="blue" />
              <AppText weight="semibold" style={{ fontSize: 17 }}>
                You are checked in
              </AppText>
            </View>
            <FeedCard
              key={feedQuery.data.currentUserCheckin.checkInId}
              item={feedQuery.data.currentUserCheckin}
              currentUserId={firebaseUser?.uid}
              onCheckOut={checkOut}
            />
          </View>
        )}

        {!!feedQuery.data?.activeFriendCheckins.length && (
          <View style={{ paddingHorizontal: 16 }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
                marginBottom: 12,
              }}
            >
              <Dot color="green" />
              <AppText weight="semibold" style={{ fontSize: 17 }}>
                Active friends
              </AppText>
            </View>
            {feedQuery.data?.activeFriendCheckins.map((checkin) => (
              <View key={checkin.checkInId} style={{ marginBottom: 12 }}>
                <FeedCard item={checkin} currentUserId={firebaseUser?.uid} />
              </View>
            ))}
          </View>
        )}

        {!!feedQuery.data?.pastCheckins.length && (
          <View style={{ paddingHorizontal: 16 }}>
            <View
              style={{
                marginBottom: 12,
              }}
            >
              <AppText
                weight="semibold"
                style={{ fontSize: 17, color: "#7D8BAB" }}
              >
                Past check-ins
              </AppText>
            </View>

            {feedQuery.data.pastCheckins.map((checkin) => (
              <View key={checkin.checkInId} style={{ marginBottom: 12 }}>
                <FeedCard item={checkin} currentUserId={firebaseUser?.uid} />
              </View>
            ))}
          </View>
        )}
      </View>
    </ScrollScreen>
  )
}

function FeedCard({
  item,
  currentUserId,
  onCheckOut,
}: {
  item: FeedItem
  currentUserId?: string
  onCheckOut?: (checkInId: string) => void
}) {
  const isCurrentUser = item.ownerId === currentUserId

  return (
    <View
      style={{
        opacity: item.status === "checkedOut" ? 0.6 : 1,
      }}
    >
      <Card
        variant={
          item.status === "active" && isCurrentUser
            ? "glow"
            : item.status === "active"
              ? "highlight"
              : "gray"
        }
      >
        <AppText style={{ fontSize: 15 }}>
          <AppText weight="semibold">{item.ownerDisplayName}</AppText>
          {item.status === "active" && (
            <View style={{ paddingBottom: 3, paddingStart: 6, paddingEnd: 3 }}>
              <Dot color="green" size="sm" />
            </View>
          )}
          <AppText style={{ color: "#7D8BAB" }}> at </AppText>
          <AppText weight="medium">{item.location.name}</AppText>
        </AppText>
        <AppText style={{ fontSize: 13, marginTop: 4 }}>
          {item.children.length > 0 && (
            <AppText style={{ color: "#7D8BAB" }}>
              with {item.children.join(", ")}
              {"  •  "}
            </AppText>
          )}
          {item.status === "active" && (
            <AppText style={{ color: "#6FDC3D" }}>
              {dateLabel(item.checkedInAt)}
            </AppText>
          )}
          {item.status === "checkedOut" && item.checkedOutAt && (
            <AppText style={{ color: "#7D8BAB" }}>
              Ended {dateLabel(item.checkedOutAt)}
            </AppText>
          )}
        </AppText>
        <AppText style={{ fontSize: 13, color: "#7D8BAB", marginTop: 2 }}>
          {item.location.address}
        </AppText>
        {!!item.note && (
          <AppText
            style={{
              fontSize: 15,
              paddingHorizontal: 12,
              paddingVertical: 8,
              backgroundColor: "#FFFFFF13",
              borderColor: "#FFFFFF33",
              color: "#CDD7EC",
              borderWidth: 1,
              marginTop: 8,
              borderRadius: 14,
              borderTopStartRadius: 4,
            }}
          >
            {item.note}
          </AppText>
        )}
        {item.ownerId === currentUserId && item.status === "active" && (
          <View style={{ marginTop: 20 }}>
            <Button
              onPress={() => onCheckOut?.(item.checkInId)}
              title="Check out"
            />
          </View>
        )}
      </Card>
    </View>
  )
}

function Dot({
  color,
  size = "md",
}: {
  color: "green" | "blue"
  size?: "sm" | "md"
}) {
  const hex = {
    green: "#6FDC3D",
    blue: "#3DDCFF",
  }[color]
  const px = {
    sm: 6,
    md: 7,
  }[size]

  return (
    <View
      style={{
        borderRadius: "50%",
        width: px,
        height: px,
        top: 1,
        backgroundColor: hex,
        boxShadow: `0 0 0 ${px / 2}px ${hex}33`,
      }}
    />
  )
}
