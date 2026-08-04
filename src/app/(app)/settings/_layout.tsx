import { BlurView } from "expo-blur"
import { Stack } from "expo-router"
import { Text, View, StyleSheet } from "react-native"

import { AppText } from "@/ui/app-text"
import { colors } from "@/ui/theme"

export default function SettingsLayout() {
  return (
    <Stack
      screenOptions={{
        headerTitle: () => <HeaderTitle />,
        headerTransparent: true,
        headerBackButtonDisplayMode: "minimal",
        headerBackground: () => (
          <View
            style={[
              StyleSheet.absoluteFill,
              { borderBottomWidth: 1, borderColor: "#FFFFFF11" },
            ]}
          >
            <BlurView
              tint="dark"
              intensity={50}
              style={StyleSheet.absoluteFill}
            />
            <View
              style={[
                StyleSheet.absoluteFill,
                { backgroundColor: colors.background, opacity: 0.3 },
              ]}
            />
          </View>
        ),
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="debug" options={{ headerShown: false }} />
      <Stack.Screen
        name="add"
        options={{
          presentation: "modal",
        }}
      />
    </Stack>
  )
}

function HeaderTitle() {
  return (
    <AppText weight="semibold" style={{ fontSize: 22 }}>
      <Text style={{ color: "#3DDCFF" }}>kiddo</Text>
      <Text style={{ color: "#FFC93D" }}>.</Text>
      <Text style={{ color: "#6FDC3D" }}>place</Text> Settings
    </AppText>
  )
}
