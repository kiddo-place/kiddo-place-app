import { Text, TextProps, StyleSheet, Platform } from "react-native"

import { colors } from "./theme"

type AppTextProps = TextProps & {
  weight?: "regular" | "light" | "medium" | "semibold" | "bold"
}

export function AppText({ weight = "regular", style, ...rest }: AppTextProps) {
  return <Text {...rest} style={[textStyles[weight], style]} />
}

const textStyles = StyleSheet.create({
  regular: {
    color: colors.white,
    fontFamily: Platform.select({
      android: "Fredoka_400Regular",
      ios: "Fredoka-Regular",
    }),
  },
  light: {
    color: colors.white,
    fontFamily: Platform.select({
      android: "Fredoka_300Light",
      ios: "Fredoka-Light",
    }),
  },
  medium: {
    color: colors.white,
    fontFamily: Platform.select({
      android: "Fredoka_500Medium",
      ios: "Fredoka-Medium",
    }),
  },
  semibold: {
    color: colors.white,
    fontFamily: Platform.select({
      android: "Fredoka_600SemiBold",
      ios: "Fredoka-SemiBold",
    }),
  },
  bold: {
    color: colors.white,
    fontFamily: Platform.select({
      android: "Fredoka_700Bold",
      ios: "Fredoka-Bold",
    }),
  },
})
