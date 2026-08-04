import { BottomSheetTextInput } from "@gorhom/bottom-sheet"
import { SymbolView } from "expo-symbols"
import { ActivityIndicator, Platform, StyleSheet, View } from "react-native"

import { icons } from "./icons"
import { colors } from "./theme"

export function CheckInSearchInput({
  value,
  isFetching,
  onChangeText,
}: {
  value: string
  isFetching: boolean
  onChangeText: (value: string) => void
}) {
  return (
    <View style={styles.wrapper}>
      <SymbolView name={icons.search} size={19} tintColor={colors.muted} />
      <BottomSheetTextInput
        value={value}
        onChangeText={onChangeText}
        placeholder="Search nearby places"
        placeholderTextColor={colors.muted}
        style={styles.input}
        returnKeyType="search"
        autoCorrect={false}
      />
      {isFetching && Boolean(value.trim()) && (
        <ActivityIndicator color={colors.lime} />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minHeight: 54,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: "#FFFFFF22",
    borderRadius: 17,
    backgroundColor: "#FFFFFF08",
  },
  input: {
    flex: 1,
    minHeight: 52,
    color: colors.white,
    fontSize: 16,
    letterSpacing: 0,
    fontFamily: Platform.select({
      android: "Fredoka_400Regular",
      ios: "Fredoka-Regular",
    }),
  },
})
