import { useEffect, useState } from "react"
import { Text, View, Button } from "react-native"

import { styles } from "@/components/screen"
import { formatAuthError } from "@/lib/auth"
import { checkout, subscribeToFeed } from "@/lib/data"
import type { FeedItem } from "@/lib/types"
import { useAuth } from "@/providers/auth-provider"
import { AppText } from "@/ui/app-text"
import { ScrollScreen } from "@/ui/scroll-screen"

function dateLabel(timestamp: FeedItem["checkedInAt"]) {
  return timestamp?.toDate().toLocaleString() ?? "Just now"
}

export default function Feed() {
  const { firebaseUser } = useAuth()
  const [items, setItems] = useState<FeedItem[]>([])
  const [error, setError] = useState("")

  useEffect(() => {
    if (!firebaseUser) return
    return subscribeToFeed(firebaseUser.uid, setItems)
  }, [firebaseUser])

  async function checkOut(checkInId: string) {
    setError("")
    try {
      await checkout(checkInId)
    } catch (checkoutError) {
      setError(formatAuthError(checkoutError))
    }
  }

  const currentCheckIn = items.find(
    (item) => item.ownerId === firebaseUser?.uid && item.status === "active",
  )
  const activeCheckIns = items.filter(
    (item) => item.status === "active" && item.ownerId !== firebaseUser?.uid,
  )
  const pastCheckIns = items.filter((item) => item.status === "checkedOut")

  return (
    <ScrollScreen>
      <View style={{ gap: 16 }}>
        <View style={{ paddingHorizontal: 20, paddingVertical: 6 }}>
          <AppText weight="semibold" style={{ fontSize: 22 }}>
            <Text style={{ color: "#3DDCFF" }}>kiddo</Text>
            <Text style={{ color: "#FFC93D" }}>.</Text>
            <Text style={{ color: "#6FDC3D" }}>place</Text> Feed
          </AppText>
        </View>
        {!!error && <Text style={styles.error}>{error}</Text>}
        {!!currentCheckIn && (
          <View style={{ paddingHorizontal: 20 }}>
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
              key={currentCheckIn.checkInId}
              item={currentCheckIn}
              currentUserId={firebaseUser?.uid}
              onCheckOut={checkOut}
            />
          </View>
        )}
        {!!activeCheckIns.length && (
          <View style={{ paddingHorizontal: 20 }}>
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
            {activeCheckIns.map((item) => (
              <View key={item.checkInId} style={{ marginBottom: 12 }}>
                <FeedCard item={item} currentUserId={firebaseUser?.uid} />
              </View>
            ))}
          </View>
        )}
        {!!pastCheckIns.length && (
          <View style={{ paddingHorizontal: 20 }}>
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

            {pastCheckIns.map((item) => (
              <View key={item.checkInId} style={{ marginBottom: 12 }}>
                <FeedCard item={item} currentUserId={firebaseUser?.uid} />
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
        borderRadius: 22,
        borderWidth: 1,
        borderColor: item.status === "active" ? "#6FDC3D33" : "#FFFFFF22",
        backgroundColor: "#FFFFFF05",
        padding: 16,
        boxShadow:
          item.status === "active" && isCurrentUser
            ? "0 0 8px 0 #6FDC3D22"
            : undefined,
      }}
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
