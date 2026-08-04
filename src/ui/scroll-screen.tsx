import { useState, type PropsWithChildren } from "react"
import { ScrollView, type ScrollViewProps } from "react-native"

export function ScrollScreen({
  children,
  contentContainerStyle,
  style,
  ...props
}: PropsWithChildren<ScrollViewProps>) {
  const [viewportHeight, setViewportHeight] = useState(0)

  return (
    <ScrollView
      {...props}
      style={[{ flex: 1 }, style]}
      contentContainerStyle={[
        { minHeight: viewportHeight },
        contentContainerStyle,
      ]}
      onLayout={(event) => setViewportHeight(event.nativeEvent.layout.height)}
    >
      {children}
    </ScrollView>
  )
}
