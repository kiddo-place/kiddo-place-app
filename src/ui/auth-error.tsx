import { StyleSheet, View } from "react-native"

import { AppText } from "./app-text"

export function AuthError({ message }: { message: string }) {
  if (!message) return null

  return (
    <View style={styles.error}>
      <AppText style={styles.text}>{message}</AppText>
    </View>
  )
}

const styles = StyleSheet.create({
  error: {
    padding: 13,
    borderWidth: 1,
    borderColor: "#FF7A8A3D",
    borderRadius: 15,
    backgroundColor: "#FF7A8A0D",
  },
  text: {
    color: "#FFB3BC",
    fontSize: 14,
    lineHeight: 20,
  },
})
