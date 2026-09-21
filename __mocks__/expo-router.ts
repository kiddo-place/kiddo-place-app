import { createElement, type ReactNode } from "react"
import { View } from "react-native"

type StackProps = {
  children?: ReactNode
}

export const Stack = Object.assign(
  ({ children }: StackProps) => createElement(View, null, children),
  {
    Protected: ({ guard, children }: StackProps & { guard: boolean }) =>
      guard ? children : null,
    Screen: ({ name }: { name: string }) =>
      createElement(View, { testID: `screen-${name}` }),
  },
)

export const DarkTheme = { colors: {} }

export function ThemeProvider({ children }: StackProps) {
  return children
}

export function useRootNavigationState() {
  return { key: "root" }
}

export const router = {
  navigate: jest.fn(),
  back: jest.fn(),
}

export function useRouter() {
  return router
}

export const useLocalSearchParams = jest.fn(() => {})

export const useIsFocused = () => true

export const useFocusEffect = () => {}
