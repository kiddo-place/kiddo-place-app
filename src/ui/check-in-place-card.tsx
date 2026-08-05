import { SymbolView } from "expo-symbols"
import { Pressable, StyleSheet, View } from "react-native"

import type { Place } from "@/lib/types"

import { AppText } from "./app-text"
import { icons } from "./icons"
import { colors } from "./theme"

export function CheckInPlaceCard({
  place,
  selected = false,
  showSelectionIndicator = true,
  showDistance = true,
  onPress,
}: {
  place: Place
  selected?: boolean
  showSelectionIndicator?: boolean
  showDistance?: boolean
  onPress: () => void
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={`Check in at ${place.name}`}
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
        <AppText weight="semibold" style={styles.name} numberOfLines={1}>
          {place.name}
        </AppText>
        <AppText style={styles.address} numberOfLines={1}>
          {place.address}
        </AppText>
        {!!place.attribution?.trim() && (
          <AppText style={styles.attribution} numberOfLines={1}>
            Provided by: {place.attribution}
          </AppText>
        )}
      </View>
      <View
        style={[
          styles.trailing,
          !showSelectionIndicator && styles.trailingWithoutIndicator,
        ]}
      >
        {showDistance && !!place.distanceMeters && (
          <AppText style={styles.distance}>
            {formatDistance(place.distanceMeters)}
          </AppText>
        )}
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

function formatDistance(distanceMeters: number) {
  if (distanceMeters < 1000) return `${Math.round(distanceMeters)} m`
  return `${(distanceMeters / 1000).toFixed(1)} km`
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
