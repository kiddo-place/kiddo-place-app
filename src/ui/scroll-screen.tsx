import { type PropsWithChildren } from "react"
import { ScrollView, type ScrollViewProps } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

export function ScrollScreen({
  children,
  contentContainerStyle,
  style,
  ...props
}: PropsWithChildren<ScrollViewProps>) {
  const insets = useSafeAreaInsets()

  return (
    <ScrollView
      {...props}
      style={[{ flex: 1 }, style]}
      contentContainerStyle={[
        contentContainerStyle,
        { paddingBottom: insets.bottom + 24 },
      ]}
    >
      {children}
    </ScrollView>
  )
}
