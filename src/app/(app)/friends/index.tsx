import { useEffect, useState } from "react"
import { Button, Text, TextInput, View } from "react-native"

import { Screen, SectionTitle, Title, styles } from "@/components/screen"
import { formatAuthError } from "@/lib/auth"
import {
  removeFriend,
  respondToFriendRequest,
  sendFriendRequest,
  subscribeToFriendRequests,
  subscribeToFriends,
} from "@/lib/data"
import type { Friend, FriendRequest } from "@/lib/types"
import { useAuth } from "@/providers/auth-provider"

export default function Friends() {
  const { firebaseUser, profile } = useAuth()
  const [friends, setFriends] = useState<Friend[]>([])
  const [requests, setRequests] = useState<FriendRequest[]>([])
  const [code, setCode] = useState("")
  const [error, setError] = useState("")
  const [message, setMessage] = useState("")

  useEffect(() => {
    if (!firebaseUser) return
    const unsubscribeFriends = subscribeToFriends(firebaseUser.uid, setFriends)
    const unsubscribeRequests = subscribeToFriendRequests(
      firebaseUser.uid,
      setRequests,
    )
    return () => {
      unsubscribeFriends()
      unsubscribeRequests()
    }
  }, [firebaseUser])

  async function addFriend() {
    setError("")
    setMessage("")
    try {
      await sendFriendRequest(code)
      setCode("")
      setMessage("Friend request sent.")
    } catch (sendError) {
      setError(formatAuthError(sendError))
    }
  }

  async function respond(requesterId: string, action: "accept" | "ignore") {
    setError("")
    try {
      await respondToFriendRequest(requesterId, action)
    } catch (responseError) {
      setError(formatAuthError(responseError))
    }
  }

  async function remove(friendId: string) {
    setError("")
    try {
      await removeFriend(friendId)
    } catch (removeError) {
      setError(formatAuthError(removeError))
    }
  }

  return (
    <Screen>
      <View style={styles.row}>
        <Title>Friends</Title>
        <View style={{ flex: 1 }} />
      </View>
      <Text>Your friend code: {profile?.friendCode}</Text>
      <Text style={styles.muted}>
        Share it with a parent, or enter theirs below.
      </Text>
      <TextInput
        style={styles.input}
        value={code}
        onChangeText={setCode}
        placeholder="Friend code"
        autoCapitalize="characters"
        autoCorrect={false}
      />
      <Button
        title="Send friend request"
        onPress={addFriend}
        disabled={!code.trim()}
      />
      {!!message && <Text>{message}</Text>}
      {!!error && <Text style={styles.error}>{error}</Text>}

      <SectionTitle>Requests</SectionTitle>
      {!requests.length && (
        <Text style={styles.muted}>No pending requests.</Text>
      )}
      {requests.map((request) => (
        <View key={request.requesterId} style={styles.card}>
          <Text>{request.requesterDisplayName} wants to be friends.</Text>
          <View style={styles.row}>
            <Button
              title="Accept"
              onPress={() => respond(request.requesterId, "accept")}
            />
            <Button
              title="Ignore"
              onPress={() => respond(request.requesterId, "ignore")}
            />
          </View>
        </View>
      ))}

      <SectionTitle>Your friends</SectionTitle>
      {!friends.length && <Text style={styles.muted}>No friends yet.</Text>}
      {friends.map((friend) => (
        <View key={friend.uid} style={styles.card}>
          <Text>{friend.displayName}</Text>
          <Text style={styles.muted}>
            Kids: {friend.children.join(", ") || "Not added"}
          </Text>
          <Button title="Remove friend" onPress={() => remove(friend.uid)} />
        </View>
      ))}
    </Screen>
  )
}
