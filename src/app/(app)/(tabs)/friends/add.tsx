import { useMutation } from "@tanstack/react-query"
import { Stack, useRouter } from "expo-router"
import { useHeaderHeight } from "expo-router/react-navigation"
import { SymbolView } from "expo-symbols"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { Alert, Pressable, ScrollView, StyleSheet, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { sendFriendRequest } from "@/data/friendRequests"
import { formatAuthError } from "@/lib/auth"
import { AppKeyboardAvoidingView } from "@/ui/app-keyboard-avoiding-view"
import { AppText } from "@/ui/app-text"
import { FriendCodeForm } from "@/ui/friends/friend-code-form"
import { icons } from "@/ui/icons"
import { colors } from "@/ui/theme"

export default function AddFriend() {
  const { t } = useTranslation()
  const [code, setCode] = useState("")
  const router = useRouter()
  const headerHeight = useHeaderHeight()
  const insets = useSafeAreaInsets()

  const handleAddFriends = useMutation({
    mutationFn: (friendCode: string) => sendFriendRequest(friendCode),
    onSuccess: () => {
      Alert.alert(
        t("friends.request_sent_title"),
        t("friends.request_sent_description"),
        [
          {
            text: t("common.ok"),
            style: "default",
            onPress: () => router.back(),
          },
        ],
      )
    },
    onError: (error) => {
      Alert.alert(t("errors.friend_add_failed"), formatAuthError(error))
    },
  })

  return (
    <AppKeyboardAvoidingView style={styles.screen}>
      <Stack.Screen
        options={{
          title: t("friends.add_friend_action"),
          headerBackVisible: false,
          headerTitle: () => (
            <AppText weight="semibold" style={{ fontSize: 18 }}>
              {t("friends.add_friend_action")}
            </AppText>
          ),
          headerRight: () => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("friends.close_add_friend_label")}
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
          { paddingTop: headerHeight + 16, paddingBottom: insets.bottom + 32 },
        ]}
      >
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
              {t("friends.request_next_steps_title")}
            </AppText>
            <AppText style={styles.infoText}>
              {t("friends.request_next_steps_description")}
            </AppText>
          </View>
        </View>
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
