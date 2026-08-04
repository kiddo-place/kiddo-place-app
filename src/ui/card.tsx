import { View } from "react-native"

export function Card({
  children,
  variant = "gray",
}: {
  children: React.ReactNode
  variant: "gray" | "highlight" | "glow"
}) {
  return (
    <View
      style={{
        borderRadius: 22,
        borderWidth: 1,
        borderColor: variant !== "gray" ? "#6FDC3D33" : "#FFFFFF22",
        backgroundColor: "#FFFFFF05",
        padding: 16,
        boxShadow: variant === "glow" ? "0 0 8px 0 #6FDC3D22" : undefined,
      }}
    >
      {children}
    </View>
  )
}
