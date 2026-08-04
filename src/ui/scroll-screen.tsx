import { ScrollView } from "react-native"

export function ScrollScreen({ children }: { children: React.ReactNode }) {
  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1 }}>
      {children}
    </ScrollView>
  )
}
