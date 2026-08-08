import { Stack } from "expo-router"
import { useHeaderHeight } from "expo-router/react-navigation"
import { useState } from "react"
import { Alert, ScrollView, StyleSheet, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { debugCheckInPlaces } from "@/lib/mock-data"
import { AppButton } from "@/ui/app-button"
import { AppText } from "@/ui/app-text"
import { CheckInChildOption } from "@/ui/check-in/child-card"
import { CheckInSelectedPlace } from "@/ui/check-in/selected-place"
import { SectionHeader } from "@/ui/section-header"
import { colors } from "@/ui/theme"

const debugChildren = ["Mia", "Leo", "Nora"]

export default function DebugCheckIn() {
  const headerHeight = useHeaderHeight()
  const insets = useSafeAreaInsets()
  const [selectedPlaceId, setSelectedPlaceId] = useState(
    debugCheckInPlaces[0]?.id,
  )
  const [selectedChildren, setSelectedChildren] = useState<string[]>(["Mia"])

  if (!__DEV__) return null

  function toggleChild(child: string) {
    setSelectedChildren((current) =>
      current.includes(child)
        ? current.filter((selectedChild) => selectedChild !== child)
        : [...current, child],
    )
  }

  const selectedPlace = debugCheckInPlaces.find(
    (place) => place.id === selectedPlaceId,
  )

  return (
    <View style={styles.screen}>
      <Stack.Screen
        options={{ title: "Check-in Preview", headerTitle: "Check-in Preview" }}
      />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: headerHeight + 16, paddingBottom: insets.bottom + 28 },
        ]}
      >
        <View style={styles.section}>
          <SectionHeader label="Choose a place" color="blue" />
          <View style={styles.list}>
            {debugCheckInPlaces.map((place) => (
              <CheckInSelectedPlace
                key={place.id}
                place={place}
                selected={selectedPlaceId === place.id}
                onPress={() => setSelectedPlaceId(place.id)}
              />
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <SectionHeader
            label="Who's coming?"
            color="green"
            count={selectedChildren.length}
          />
          <View style={styles.list}>
            {debugChildren.map((child) => (
              <CheckInChildOption
                key={child}
                name={child}
                selected={selectedChildren.includes(child)}
                onPress={() => toggleChild(child)}
              />
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <SectionHeader label="Leave a note" color="blue" />
          <AppText style={styles.hint}>
            Optional details for friends who might join you.
          </AppText>
          <View style={styles.notePreview}>
            <AppText style={styles.placeholder}>
              Anything your friends should know?
            </AppText>
          </View>
        </View>

        <AppButton
          title={
            selectedPlace
              ? `Check in at ${selectedPlace.name}`
              : "Select a place to check in"
          }
          disabled={!selectedPlace}
          onPress={() =>
            Alert.alert("Preview only", "Check-in is disabled here.")
          }
        />
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    gap: 22,
    paddingHorizontal: 16,
  },
  section: {
    gap: 12,
  },
  list: {
    gap: 10,
  },
  hint: {
    marginTop: -4,
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
  },
  notePreview: {
    minHeight: 96,
    padding: 14,
    borderWidth: 1,
    borderColor: "#FFFFFF22",
    borderRadius: 17,
    backgroundColor: "#FFFFFF08",
  },
  placeholder: {
    color: colors.muted,
    fontSize: 16,
  },
})
