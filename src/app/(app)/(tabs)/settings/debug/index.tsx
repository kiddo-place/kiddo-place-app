import { Stack, useRouter } from "expo-router"
import { useHeaderHeight } from "expo-router/react-navigation"
import { SymbolView } from "expo-symbols"
import { Pressable, ScrollView, StyleSheet, View } from "react-native"

import { AppText } from "@/ui/app-text"
import { colors } from "@/ui/theme"

type DebugEntry = {
  label: string
  route: string
}

const entries: DebugEntry[] = [
  {
    label: "Feed preview",
    route: "/(app)/(tabs)/settings/debug/feed",
  },
  {
    label: "Components preview",
    route: "/(app)/(tabs)/settings/debug/components",
  },
  {
    label: "Friends preview",
    route: "/(app)/(tabs)/settings/debug/friends",
  },
  {
    label: "Check-in preview",
    route: "/(app)/(tabs)/settings/debug/check-in",
  },
]

export default function DebugMenu() {
  const router = useRouter()
  const headerHeight = useHeaderHeight()

  if (!__DEV__) return null

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ title: "Debug", headerTitle: "Debug" }} />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: headerHeight + 16 },
        ]}
      >
        <AppText weight="bold" style={styles.title}>
          Visual previews
        </AppText>
        <AppText style={styles.subtitle}>
          Browse mocked states without changing your real account or feed.
        </AppText>

        <View style={styles.list}>
          {entries.map((entry) => (
            <Pressable
              key={entry.route}
              accessibilityRole="button"
              accessibilityLabel={entry.label}
              onPress={() => router.push(entry.route as never)}
              style={({ pressed }) => [
                styles.entry,
                pressed && styles.entryPressed,
              ]}
            >
              <View style={styles.entryCopy}>
                <AppText weight="semibold" style={styles.entryLabel}>
                  {entry.label}
                </AppText>
              </View>
              <SymbolView
                name={{
                  ios: "chevron.right",
                  android: "chevron_right",
                  web: "chevron_right",
                }}
                size={18}
                tintColor="#8B98B2"
              />
            </Pressable>
          ))}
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
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  title: {
    color: colors.white,
    fontSize: 28,
  },
  subtitle: {
    maxWidth: 330,
    marginTop: 6,
    color: "#AAB8D0",
    fontSize: 16,
    lineHeight: 23,
  },
  list: {
    gap: 10,
    marginTop: 24,
  },
  entry: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    borderRadius: 18,
    backgroundColor: "#FFFFFF08",
  },
  entryPressed: {
    backgroundColor: "#FFFFFF14",
    transform: [{ scale: 0.99 }],
  },
  entryCopy: {
    flex: 1,
    gap: 3,
  },
  entryLabel: {
    color: colors.white,
    fontSize: 16,
  },
})
