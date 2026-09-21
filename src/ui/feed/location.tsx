import { SymbolView } from "expo-symbols"
import { useTranslation } from "react-i18next"
import { StyleSheet, View } from "react-native"

import { formatAddress } from "@/lib/address"
import { ApiPlaceSnapshot } from "@/lib/models"

import { AppText } from "../app-text"
import { icons } from "../icons"
import { colors } from "../theme"

export function FeedLocation({
  place,
  active,
}: {
  place: ApiPlaceSnapshot
  active: boolean
}) {
  const { t } = useTranslation()

  return (
    <View>
      <View style={styles.label}>
        <SymbolView name={icons.location} size={16} tintColor={colors.cyan} />
        <AppText weight="semibold" style={styles.locationKicker}>
          {active
            ? t("feed.location_active_label")
            : t("feed.location_ended_label")}
        </AppText>
      </View>
      <AppText weight="bold" style={styles.locationName}>
        {place.name}
      </AppText>
      <AppText style={styles.address}>{formatAddress(place.address)}</AppText>
    </View>
  )
}

const styles = StyleSheet.create({
  label: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  locationKicker: {
    color: "#8DEBFF",
    fontSize: 11,
    letterSpacing: 1.1,
  },
  locationName: {
    marginTop: 4,
    color: colors.white,
    fontSize: 24,
    lineHeight: 29,
  },
  address: {
    marginTop: 3,
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
  },
})
