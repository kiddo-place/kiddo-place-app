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
import { AppButton } from "@/ui/app-button"
import { AppText } from "@/ui/app-text"
import { AppTextInput } from "@/ui/app-text-input"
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

  const canSubmit = Boolean(code.trim())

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
          <View style={styles.formCard}>
            <View style={styles.formHeading}>
              <View style={styles.formIcon}>
                <SymbolView
                  name={icons.code}
                  size={19}
                  tintColor={colors.yellow}
                />
              </View>
              <View style={styles.formHeadingCopy}>
                <AppText weight="semibold" style={styles.formTitle}>
                  Enter their code
                </AppText>
                <AppText style={styles.formSubtitle}>
                  Ask your friend to share their kiddo.place code.
                </AppText>
              </View>
            </View>

            <AppTextInput
              value={code}
              onChangeText={setCode}
              placeholder="KIDDO7"
              placeholderTextColor="#60708D"
              autoCapitalize="characters"
              keyboardType="default"
              autoCorrect={false}
              maxLength={12}
              returnKeyType="send"
              onSubmitEditing={() => {
                if (canSubmit && !handleAddFriends.isPending) {
                  handleAddFriends.mutate(code.trim())
                }
              }}
              style={styles.input}
            />

            <AppButton
              title="Send friend request"
              icon={icons.send}
              loading={handleAddFriends.isPending}
              accessibilityLabel="Send friend request"
              disabled={!canSubmit || handleAddFriends.isPending}
              onPress={() => handleAddFriends.mutate(code.trim())}
              style={styles.submitButton}
            />
          </View>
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
  formCard: {
    marginHorizontal: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: "#FFFFFF1C",
    borderRadius: 23,
    backgroundColor: "#FFFFFF08",
  },
  formHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  formIcon: {
    alignItems: "center",
    justifyContent: "center",
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#FFC93D18",
  },
  formHeadingCopy: {
    flex: 1,
    gap: 3,
  },
  formTitle: {
    color: colors.white,
    fontSize: 18,
  },
  formSubtitle: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 19,
  },
  input: {
    minHeight: 58,
    marginTop: 20,
    borderColor: "#3DDCFF55",
    borderRadius: 16,
    backgroundColor: "#0D1526",
    fontSize: 22,
    letterSpacing: 2.5,
    textAlign: "center",
  },
  submitButton: {
    marginTop: 14,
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
