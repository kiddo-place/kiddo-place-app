import { ActivityIndicator, StyleSheet, View } from "react-native"

import type { Place } from "@/lib/types"

import { AppText } from "./app-text"
import { CheckInPlaceCard } from "./check-in-place-card"
import { colors } from "./theme"

export function CheckInPlaceList({
  places,
  isLoading,
  selectedPlaceId,
  onSelect,
}: {
  places?: Place[]
  isLoading: boolean
  selectedPlaceId?: string
  onSelect: (place: Place) => void
}) {
  if (isLoading) {
    return (
      <View style={styles.status}>
        <ActivityIndicator color={colors.cyan} />
        <AppText style={styles.statusText}>Finding places near you...</AppText>
      </View>
    )
  }

  if (!places?.length) {
    return (
      <View style={styles.empty}>
        <AppText weight="semibold" style={styles.emptyTitle}>
          No places found
        </AppText>
        <AppText style={styles.emptyText}>
          Try a different search or move the map to explore another area.
        </AppText>
      </View>
    )
  }

  return (
    <View style={styles.list}>
      {places.map((place) => (
        <CheckInPlaceCard
          key={place.id}
          place={place}
          selected={selectedPlaceId === place.id}
          onPress={() => onSelect(place)}
        />
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  list: {
    gap: 10,
  },
  status: {
    alignItems: "center",
    gap: 9,
    paddingVertical: 25,
  },
  statusText: {
    color: colors.muted,
    fontSize: 14,
  },
  empty: {
    padding: 16,
    borderWidth: 1,
    borderColor: "#FFFFFF14",
    borderRadius: 17,
    backgroundColor: "#FFFFFF06",
  },
  emptyTitle: {
    color: colors.white,
    fontSize: 15,
  },
  emptyText: {
    marginTop: 4,
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
  },
})
