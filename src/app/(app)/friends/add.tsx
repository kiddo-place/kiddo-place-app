import { useMutation } from "@tanstack/react-query"
import { Stack, useRouter } from "expo-router"
import { useHeaderHeight } from "expo-router/react-navigation"
import { SymbolView } from "expo-symbols"
import { useState } from "react"
import { Alert, Pressable, ScrollView, StyleSheet, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { formatAuthError } from "@/lib/auth"
import { sendFriendRequest } from "@/lib/data"
import { AddFriendIntro } from "@/ui/add-friend-intro"
import { AppText } from "@/ui/app-text"
import { FriendCodeForm } from "@/ui/friend-code-form"
import { icons } from "@/ui/icons"
import { colors } from "@/ui/theme"

export default function AddFriend() {
  const [code, setCode] = useState("")
  const router = useRouter()
  const headerHeight = useHeaderHeight()
  const insets = useSafeAreaInsets()

  const handleAddFriends = useMutation({
    mutationFn: (friendCode: string) => sendFriendRequest(friendCode),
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
    <View style={styles.screen}>
      <Stack.Screen
        options={{
          headerTitle: "Add friend",
          headerBackVisible: false,
          headerRight: () => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close add friend"
              hitSlop={8}
              onPress={() => router.back()}
            >
              <SymbolView
                name={{
                  ios: "xmark.circle.fill",
                  android: "cancel",
                  web: "cancel",
                }}
                size={24}
                tintColor={colors.white}
              />
            </Pressable>
          ),
        }}
      />

      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          { paddingTop: headerHeight, paddingBottom: insets.bottom + 32 },
        ]}
      >
        <AddFriendIntro />

        {!handleAddFriends.isSuccess && (
          <FriendCodeForm
            code={code}
            onChangeCode={setCode}
            busy={handleAddFriends.isPending}
            onSubmit={(friendCode) => handleAddFriends.mutate(friendCode)}
          />
        )}

        <View style={styles.infoCard}>
          <SymbolView name={icons.people} size={20} tintColor={colors.cyan} />
          <View style={styles.infoCopy}>
            <AppText weight="semibold" style={styles.infoTitle}>
              What happens next?
            </AppText>
            <AppText style={styles.infoText}>
              They will get a request and appear in your friends list after they
              accept it.
            </AppText>
          </View>
        </View>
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
    gap: 16,
  },
  infoCard: {
    marginHorizontal: 16,
    flexDirection: "row",
    gap: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#3DDCFF1F",
    borderRadius: 19,
    backgroundColor: "#3DDCFF08",
  },
  infoCopy: {
    flex: 1,
    gap: 4,
  },
  infoTitle: {
    color: colors.white,
    fontSize: 15,
  },
  infoText: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
  },
})
