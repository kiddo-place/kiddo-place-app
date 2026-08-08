import { type ComponentType, type ReactNode } from "react"
import { SectionList, StyleSheet, type SectionListProps } from "react-native"
import Animated, {
  createAnimatedComponent,
  type ScrollHandlerProcessed,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated"
import { useSafeAreaInsets } from "react-native-safe-area-context"

const HIDE_DISTANCE = 72
const SCROLL_THRESHOLD = 6
const ANIMATION_DURATION = 180

type ScrollContext = {
  previousY?: number
  hidden?: boolean
}

type AnimatedSectionListProps<ItemT, SectionT> = Omit<
  SectionListProps<ItemT, SectionT>,
  "onScroll"
> & {
  onScroll: ScrollHandlerProcessed<ScrollContext>
}

type AnimatedSectionListComponent = <ItemT = unknown, SectionT = unknown>(
  props: AnimatedSectionListProps<ItemT, SectionT>,
) => ReactNode

const AnimatedSectionList = createAnimatedComponent(
  SectionList as unknown as ComponentType<SectionListProps<unknown, unknown>>,
) as unknown as AnimatedSectionListComponent

type ScrollAwayRenderProps = {
  onScroll: ScrollHandlerProcessed<ScrollContext>
  SectionList: AnimatedSectionListComponent
}

type ScrollAwayProps = {
  children: (props: ScrollAwayRenderProps) => ReactNode
  renderContent: () => ReactNode
}

export function ScrollAway({ children, renderContent }: ScrollAwayProps) {
  const insets = useSafeAreaInsets()
  const visibility = useSharedValue(1)

  const onScroll = useAnimatedScrollHandler<ScrollContext>({
    onScroll: (event, context) => {
      const currentY = Math.max(event.contentOffset.y, 0)
      const previousY = context.previousY ?? currentY
      const delta = currentY - previousY

      if (currentY <= 8 && context.hidden) {
        visibility.value = withTiming(1, { duration: ANIMATION_DURATION })
        context.hidden = false
      } else if (delta > SCROLL_THRESHOLD && !context.hidden) {
        visibility.value = withTiming(0, { duration: ANIMATION_DURATION })
        context.hidden = true
      } else if (delta < -SCROLL_THRESHOLD && context.hidden) {
        visibility.value = withTiming(1, { duration: ANIMATION_DURATION })
        context.hidden = false
      }

      context.previousY = currentY
    },
  })

  const contentStyle = useAnimatedStyle(() => ({
    opacity: visibility.value,
    transform: [{ translateY: (1 - visibility.value) * HIDE_DISTANCE }],
  }))

  return (
    <>
      {children({ onScroll, SectionList: AnimatedSectionList })}
      <Animated.View
        pointerEvents="box-none"
        style={[styles.overlay, { bottom: insets.bottom + 16 }, contentStyle]}
      >
        {renderContent()}
      </Animated.View>
    </>
  )
}

const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    right: 16,
    bottom: 16,
  },
})
