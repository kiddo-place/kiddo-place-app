import { View } from "react-native"

export const SafeAreaProvider = ({
  children,
}: {
  children: React.ReactNode
}) => {
  return <View>{children}</View>
}

export const SafeAreaView = ({ children }: { children: React.ReactNode }) => {
  return <View>{children}</View>
}

export const useSafeAreaInsets = () => {
  return { top: 0, bottom: 0, left: 0, right: 0 }
}
