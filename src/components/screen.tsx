import { type PropsWithChildren } from "react"
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextProps,
  View,
} from "react-native"

export function Screen({
  children,
  scroll = true,
}: PropsWithChildren<{ scroll?: boolean }>) {
  const content = <View style={styles.content}>{children}</View>
  return scroll ? (
    <ScrollView contentContainerStyle={styles.scroll}>{content}</ScrollView>
  ) : (
    content
  )
}

type AppTextProps = TextProps & {
  weight?: "regular" | "light" | "medium" | "semibold" | "bold"
}

export function AppText({ weight = "regular", style, ...rest }: AppTextProps) {
  return <Text {...rest} style={[textStyles[weight], style]} />
}

const textStyles = StyleSheet.create({
  regular: {
    color: "#EAF1FB",
    fontFamily: Platform.select({
      android: "Fredoka_400Regular",
      ios: "Fredoka-Regular",
    }),
  },
  light: {
    color: "#EAF1FB",
    fontFamily: Platform.select({
      android: "Fredoka_300Light",
      ios: "Fredoka-Light",
    }),
  },
  medium: {
    color: "#EAF1FB",
    fontFamily: Platform.select({
      android: "Fredoka_500Medium",
      ios: "Fredoka-Medium",
    }),
  },
  semibold: {
    color: "#EAF1FB",
    fontFamily: Platform.select({
      android: "Fredoka_600SemiBold",
      ios: "Fredoka-SemiBold",
    }),
  },
  bold: {
    color: "#EAF1FB",
    fontFamily: Platform.select({
      android: "Fredoka_700Bold",
      ios: "Fredoka-Bold",
    }),
  },
})

export function Title({ children }: PropsWithChildren) {
  return <Text style={styles.title}>{children}</Text>
}

export function SectionTitle({ children }: PropsWithChildren) {
  return <Text style={styles.sectionTitle}>{children}</Text>
}

export function FieldLabel({ children }: PropsWithChildren) {
  return <Text style={styles.label}>{children}</Text>
}

export const styles = StyleSheet.create({
  scroll: { flexGrow: 1 },
  content: { flex: 1, padding: 20, gap: 14 },
  title: { fontSize: 28, fontWeight: "700", marginBottom: 6 },
  sectionTitle: { fontSize: 18, fontWeight: "700", marginTop: 8 },
  label: { fontSize: 14, fontWeight: "600" },
  input: {
    borderWidth: 1,
    borderColor: "#999",
    borderRadius: 6,
    padding: 12,
    fontSize: 16,
  },
  muted: { color: "#666" },
  error: { color: "#b00020" },
  card: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 14,
    gap: 7,
  },
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
    marginVertical: 4,
  },
})
