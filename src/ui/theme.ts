import { DarkTheme } from "expo-router"

export const colors = {
  white: "#EAF1FB",
  background: "#0d1526",
  mapLoading: "#09101D",
  cyan: "#3DDCFF",
  cyanLight: "#8DEBFF",
  cyanDark: "#0284c7",
  lime: "#6FDC3D",
  limeLight: "#A9F27E",
  yellow: "#FFC93D",
  muted: "#8B98B2",
  soft: "#C8D3E7",
  card: "#FFFFFF08",
}

export const darkTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: colors.background,
    card: "#1B1510",
    text: "#FFF8F0",
    border: "#493326",
  },
}
