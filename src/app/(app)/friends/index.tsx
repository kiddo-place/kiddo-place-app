import { useMutation } from "@tanstack/react-query"
import { Stack, useRouter } from "expo-router"
import { SymbolView } from "expo-symbols"
import { Alert, Button, Pressable, RefreshControl, View } from "react-native"

import { useFriends } from "@/data/friends"
import { formatAuthError } from "@/lib/auth"
import { removeFriend, respondToFriendRequest } from "@/lib/data"
import { useAuth } from "@/providers/auth-provider"
import { AppText } from "@/ui/app-text"
import { Card } from "@/ui/card"
import { ScrollScreen } from "@/ui/scroll-screen"
import { colors } from "@/ui/theme"

export default function Friends() {
  const { profile } = useAuth()
  const router = useRouter()

  const friendsQuery = useFriends()

  const handleRequestRespond = useMutation({
    mutationFn: (opts: { requesterId: string; action: "accept" | "ignore" }) =>
      respondToFriendRequest(opts.requesterId, opts.action),
    onSuccess: () => friendsQuery.refetch(),
    onError: (error) => {
      Alert.alert("Could not respond to friend request", formatAuthError(error))
    },
  })

  const handleRemoveFriend = useMutation({
    mutationFn: (opts: { friendId: string }) => removeFriend(opts.friendId),
    onSuccess: () => friendsQuery.refetch(),
    onError: (error) => {
      Alert.alert("Could not remove friend", formatAuthError(error))
    },
  })

  function confirmIgnoreRequest(requesterId: string) {
    Alert.alert(
      "Ignore friend request?",
      "This friend request will be removed. The friend can send you a request again. They won't be notified that you ignored.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Ignore",
          style: "destructive",
          onPress: () =>
            handleRequestRespond.mutate({
              requesterId,
              action: "ignore",
            }),
        },
      ],
    )
  }

  function confirmRemoveFriend(friendId: string) {
    Alert.alert(
      "Remove friend?",
      "This friend will be removed. You can't see their checkins anymore, and they can't see yours anymore. They won't see you as a friend anymore.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Remove friend",
          style: "destructive",
          onPress: () =>
            handleRemoveFriend.mutate({
              friendId,
            }),
        },
      ],
    )
  }

  return (
    <ScrollScreen
      refreshControl={
        <RefreshControl
          refreshing={friendsQuery.isRefetching}
          onRefresh={() => void friendsQuery.refetch()}
        />
      }
    >
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Add friend"
              hitSlop={8}
              onPress={() => router.push("/(app)/friends/add")}
            >
              <SymbolView
                name={{
                  ios: "person.badge.plus",
                  android: "person_add",
                }}
                size={24}
                tintColor={colors.white}
              />
            </Pressable>
          ),
        }}
      />
      <View
        style={{ padding: 16, borderBottomWidth: 1, borderColor: "#FFFFFF11" }}
      >
        <AppText weight="semibold" style={{ fontSize: 17 }}>
          Your friend code
        </AppText>
        <AppText
          weight="semibold"
          style={{ fontSize: 36, textAlign: "center", paddingVertical: 22 }}
        >
          {profile?.friendCode}
        </AppText>
        <AppText weight="medium" style={{ color: "#7D8BAB" }}>
          Share your code with someone so they can add you as a friend, or
          invite them with your friend code to kiddo.place.
        </AppText>
      </View>

      <View
        style={{ padding: 16, borderBottomWidth: 1, borderColor: "#FFFFFF11" }}
      >
        <AppText weight="semibold" style={{ fontSize: 17, paddingBottom: 22 }}>
          Friend Requests
        </AppText>
        {!friendsQuery.data?.friendRequests.length && (
          <AppText weight="medium" style={{ color: "#7D8BAB" }}>
            No pending friend requests.
          </AppText>
        )}
        <View style={{ gap: 16 }}>
          {friendsQuery.data?.friendRequests.map((request) => (
            <Card variant="highlight" key={request.requesterId}>
              <AppText>
                <AppText weight="semibold">
                  {request.requesterDisplayName}
                </AppText>
                {!!request.requesterChildren.length && (
                  <>
                    <AppText style={{ color: "#7D8BAB" }}> with </AppText>
                    <AppText weight="semibold">
                      {request.requesterChildren.join(", ")}
                    </AppText>
                  </>
                )}
                <AppText style={{ color: "#7D8BAB" }}>
                  {" "}
                  wants to be friends.
                </AppText>
              </AppText>
              <View style={{ flexDirection: "row", gap: 8 }}>
                <Button
                  title="Accept"
                  onPress={() =>
                    handleRequestRespond.mutate({
                      requesterId: request.requesterId,
                      action: "accept",
                    })
                  }
                />
                <Button
                  title="Ignore"
                  onPress={() => confirmIgnoreRequest(request.requesterId)}
                />
              </View>
            </Card>
          ))}
        </View>
      </View>

      <View
        style={{ padding: 16, borderBottomWidth: 1, borderColor: "#FFFFFF11" }}
      >
        <AppText weight="semibold" style={{ fontSize: 17, paddingBottom: 22 }}>
          Your Friends
        </AppText>
        {!friendsQuery.data?.friends.length && (
          <AppText weight="medium" style={{ color: "#7D8BAB" }}>
            You don't have any kiddo.place friends yet. Invite someone with your
            friend code!
          </AppText>
        )}
        <View style={{ gap: 16 }}>
          {friendsQuery.data?.friends.map((friend) => (
            <Card variant="gray" key={friend.uid}>
              <AppText>
                <AppText weight="semibold">{friend.displayName}</AppText>
                {!!friend.children.length && (
                  <>
                    <AppText style={{ color: "#7D8BAB" }}> with </AppText>
                    <AppText weight="semibold">
                      {friend.children.join(", ")}
                    </AppText>
                  </>
                )}
              </AppText>
              <View style={{ flexDirection: "row", gap: 8 }}>
                <Button
                  title="Remove friend"
                  onPress={() => confirmRemoveFriend(friend.uid)}
                />
              </View>
            </Card>
          ))}
        </View>
      </View>
    </ScrollScreen>
  )
}
