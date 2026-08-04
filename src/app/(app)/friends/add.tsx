import { useMutation } from "@tanstack/react-query"
import { Link, Stack, useRouter } from "expo-router"
import { SymbolView } from "expo-symbols"
import { useState } from "react"
import { Alert, Button, Pressable, View } from "react-native"

import { formatAuthError } from "@/lib/auth"
import { sendFriendRequest } from "@/lib/data"
import { AppText } from "@/ui/app-text"
import { AppTextInput } from "@/ui/app-text-input"
import { ScrollScreen } from "@/ui/scroll-screen"
import { colors } from "@/ui/theme"

export default function AddFriend() {
  const [code, setCode] = useState("")
  const router = useRouter()

  const handleAddFriends = useMutation({
    mutationFn: (code: string) => sendFriendRequest(code),
    onSuccess: () => {
      Alert.alert(
        "Friend request sent!",
        "We sent them a notification. You will see them in your friend list once they accept your request.",
        [
          {
            text: "OK",
            style: "default",
            onPress: () => router.push("../"),
          },
        ],
      )
    },
    onError: (error) => {
      Alert.alert("Could not add friend", formatAuthError(error))
    },
  })

  return (
    <ScrollScreen>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Add friend"
              hitSlop={8}
              onPress={() => router.push("../")}
            >
              <SymbolView
                name={{
                  ios: "xmark.circle.fill",
                  android: "cancel",
                }}
                size={24}
                tintColor={colors.white}
              />
            </Pressable>
          ),
        }}
      />

      <View style={{ padding: 16 }}>
        <AppText weight="semibold" style={{ fontSize: 17, paddingBottom: 16 }}>
          Add a friend
        </AppText>

        {!handleAddFriends.isSuccess && (
          <View>
            <AppText
              weight="medium"
              style={{ color: "#7D8BAB", paddingBottom: 16 }}
            >
              Enter someone's friend code to send them a friend request.
            </AppText>
            <AppTextInput
              value={code}
              onChangeText={setCode}
              placeholder="Friend Code"
              autoCapitalize="characters"
              keyboardType="default"
              autoCorrect={false}
            />
            <View style={{ height: 16 }} />
            <Button
              title="Send friend request"
              onPress={() => handleAddFriends.mutate(code.trim())}
              disabled={!code.trim()}
            />
          </View>
        )}
      </View>
    </ScrollScreen>
  )
}
