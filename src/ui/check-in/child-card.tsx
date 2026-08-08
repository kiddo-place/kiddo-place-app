import { SymbolView } from "expo-symbols"
import { useTranslation } from "react-i18next"
import { Pressable, StyleSheet, View } from "react-native"

import { AppText } from "../app-text"
import { colors } from "../theme"

export function CheckInChildOption({
  name,
  selected = false,
  onPress,
}: {
  name: string
  selected?: boolean
  onPress: () => void
}) {
  const { t } = useTranslation()

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={`${t("check_in.child_not_included")} ${name}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        selected && styles.cardSelected,
        pressed && styles.cardPressed,
      ]}
    >
      <View style={[styles.avatar, selected && styles.avatarSelected]}>
        <AppText weight="bold" style={styles.avatarText}>
          {name.slice(0, 1).toUpperCase()}
        </AppText>
      </View>
      <View style={styles.copy}>
        <AppText weight="semibold" style={styles.name}>
          {name}
        </AppText>
        <AppText style={styles.detail}>
          {selected
            ? t("check_in.child_included")
            : t("check_in.child_not_included")}
        </AppText>
      </View>
      <View style={[styles.checkbox, selected && styles.checkboxSelected]}>
        {selected && (
          <SymbolView
            name={{
              ios: "checkmark",
              android: "check",
              web: "check",
            }}
            size={17}
            tintColor="#10210E"
          />
        )}
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 72,
    padding: 13,
    borderWidth: 1,
    borderColor: "#FFFFFF18",
    borderRadius: 19,
    backgroundColor: "#FFFFFF07",
  },
  cardSelected: {
    borderColor: "#3DDCFF55",
    backgroundColor: "#3DDCFF0D",
  },
  cardPressed: {
    opacity: 0.78,
    transform: [{ scale: 0.99 }],
  },
  avatar: {
    alignItems: "center",
    justifyContent: "center",
    width: 42,
    height: 42,
    borderRadius: 15,
    backgroundColor: "#FFC93D1A",
  },
  avatarSelected: {
    backgroundColor: "#3DDCFF1C",
  },
  avatarText: {
    color: colors.yellow,
    fontSize: 17,
  },
  copy: {
    flex: 1,
    gap: 3,
  },
  name: {
    color: colors.white,
    fontSize: 16,
  },
  detail: {
    color: colors.muted,
    fontSize: 13,
  },
  checkbox: {
    alignItems: "center",
    justifyContent: "center",
    width: 25,
    height: 25,
    borderWidth: 1,
    borderColor: "#FFFFFF3D",
    borderRadius: 8,
  },
  checkboxSelected: {
    borderColor: colors.lime,
    backgroundColor: colors.lime,
  },
})
