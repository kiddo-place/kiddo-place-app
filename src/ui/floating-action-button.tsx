import { type ReactNode } from "react"
import { Pressable, StyleSheet } from "react-native"
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated"

import { colors } from "./theme"

const FAB_SIZE = 48

type FloatingActionButtonProps = {
  accessibilityLabel: string
  onPress: () => void
  renderIcon: (props: { color: string; size: number }) => ReactNode
}

export function FloatingActionButton({
  accessibilityLabel,
  onPress,
  renderIcon,
}: FloatingActionButtonProps) {
  const scale = useSharedValue(1)
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }))

  return (
    <Animated.View style={[styles.fab, animatedStyle]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        android_ripple={{ color: "#0D152633", borderless: true }}
        hitSlop={8}
        onPress={onPress}
        onPressIn={() => {
          scale.value = withTiming(0.94, { duration: 70 })
        }}
        onPressOut={() => {
          scale.value = withTiming(1, { duration: 100 })
        }}
        style={styles.button}
      >
        {renderIcon({ color: colors.white, size: 24 })}
      </Pressable>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  fab: {
    width: FAB_SIZE,
    height: FAB_SIZE,
    borderRadius: FAB_SIZE / 2,
    backgroundColor: colors.cyanDark,
    shadowColor: "#000000",
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    boxShadow: "0 6px 14px 0 #00000055",
    elevation: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  button: {
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    height: "100%",
    borderRadius: FAB_SIZE / 2,
  },
})
