import { BlurView } from "expo-blur"
import { Stack } from "expo-router"
import { Text, StyleSheet, View } from "react-native"

import { AppText } from "@/ui/app-text"
import { colors } from "@/ui/theme"

export default function DebugLayout() {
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
    />
  )
}

function HeaderTitle() {
  return (
    <AppText weight="semibold" style={{ fontSize: 22 }}>
      <Text style={{ color: "#3DDCFF" }}>kiddo</Text>
      <Text style={{ color: "#FFC93D" }}>.</Text>
      <Text style={{ color: "#6FDC3D" }}>place</Text> Debug
    </AppText>
  )
}
