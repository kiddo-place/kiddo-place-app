import { SymbolView } from "expo-symbols"
import { useTranslation } from "react-i18next"
import { Pressable, StyleSheet, View } from "react-native"

import { formatAddress } from "@/lib/address"
import { ApiPlace } from "@/lib/models"

import { AppText } from "../app-text"
import { icons } from "../icons"
import { colors } from "../theme"

export function CheckInSelectedPlace({
  place,
  selected = false,
  showSelectionIndicator = true,
  onPress,
}: {
  place: ApiPlace
  selected?: boolean
  showSelectionIndicator?: boolean
  onPress: () => void
}) {
  const { t } = useTranslation()

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={t("check_in.submit_action", { place: place.name })}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        selected && styles.cardSelected,
        pressed && styles.cardPressed,
      ]}
    >
      <View style={[styles.icon, selected && styles.iconSelected]}>
        <SymbolView
          name={icons.location}
          size={20}
          tintColor={selected ? colors.limeLight : colors.cyanLight}
        />
      </View>
      <View style={styles.copy}>
        <AppText weight="semibold" style={styles.name}>
          {place.name}
        </AppText>
        <AppText style={styles.address}>{formatAddress(place.address)}</AppText>
        {!!place.attribution?.trim() && (
          <AppText style={styles.attribution}>
            {t("check_in.place_attribution", {
              attribution: place.attribution,
            })}
          </AppText>
        )}
      </View>
      <View
        style={[
          styles.trailing,
          !showSelectionIndicator && styles.trailingWithoutIndicator,
        ]}
      >
        {showSelectionIndicator && (
          <View
            style={[styles.indicator, selected && styles.indicatorSelected]}
          >
            {selected && (
              <SymbolView
                name={{
                  ios: "checkmark",
                  android: "check",
                  web: "check",
                }}
                size={15}
                tintColor="#10210E"
              />
            )}
          </View>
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
    minHeight: 76,
    padding: 13,
    borderWidth: 1,
    borderColor: "#FFFFFF18",
    borderRadius: 19,
    backgroundColor: "#FFFFFF07",
  },
  cardSelected: {
    borderColor: "#6FDC3D66",
    backgroundColor: "#6FDC3D12",
    boxShadow: "0 5px 14px 0 #6FDC3D12",
  },
  cardPressed: {
    opacity: 0.78,
    transform: [{ scale: 0.99 }],
  },
  icon: {
    alignItems: "center",
    justifyContent: "center",
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#3DDCFF12",
  },
  iconSelected: {
    backgroundColor: "#6FDC3D1D",
  },
  copy: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  name: {
    color: colors.white,
    fontSize: 16,
  },
  address: {
    color: colors.muted,
    fontSize: 13,
  },
  attribution: {
    color: colors.muted,
    fontSize: 12,
  },
  trailing: {
    alignItems: "flex-end",
    gap: 7,
  },
  trailingWithoutIndicator: {
    minWidth: 0,
  },
  distance: {
    color: colors.muted,
    fontSize: 12,
  },
  indicator: {
    alignItems: "center",
    justifyContent: "center",
    width: 23,
    height: 23,
    borderWidth: 1,
    borderColor: "#FFFFFF3D",
    borderRadius: 8,
  },
  indicatorSelected: {
    borderColor: colors.lime,
    backgroundColor: colors.lime,
  },
})
