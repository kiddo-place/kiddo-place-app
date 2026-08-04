import BottomSheet, { BottomSheetScrollView } from "@gorhom/bottom-sheet"
import { useMutation } from "@tanstack/react-query"
import { useRouter } from "expo-router"
import { useEffect, useRef, useState } from "react"
import { Alert, StyleSheet, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { useLocation } from "@/data/location"
import { usePlaces } from "@/data/places"
import { formatAuthError } from "@/lib/auth"
import { createCheckIn } from "@/lib/data"
import type { Place } from "@/lib/types"
import { useAuth } from "@/providers/auth-provider"
import { AppButton } from "@/ui/app-button"
import { AppText } from "@/ui/app-text"
import { CheckInChildCard } from "@/ui/check-in-child-card"
import { CheckInNoteInput } from "@/ui/check-in-note-input"
import { CheckInPlaceList } from "@/ui/check-in-place-list"
import { CheckInSearchInput } from "@/ui/check-in-search-input"
import {
  NativeMap,
  NativeMapCameraViewport,
  NativeMapController,
  NativeMapCoordinates,
} from "@/ui/native-map"
import { SectionHeading } from "@/ui/section-heading"
import { colors } from "@/ui/theme"

export default function CheckIn() {
  const router = useRouter()
  const insets = useSafeAreaInsets()

  const { profile } = useAuth()

  const sheetRef = useRef<BottomSheet>(null)

  const [searchQuery, setSearchQuery] = useState("")
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null)
  const [selectedChildren, setSelectedChildren] = useState<string[]>(
    profile?.children || [],
  )
  const [note, setNote] = useState("")

  const mapRef = useRef<NativeMapController>(null)
  const cameraZoom = useRef(17)
  const [coordinates, setCoordinates] = useState<NativeMapCoordinates | null>(
    null,
  )
  const [cameraCenter, setCameraCenter] = useState<NativeMapCoordinates | null>(
    null,
  )

  const locationQuery = useLocation()

  useEffect(() => {
    const coords = locationQuery.data?.coords
    if (coords) {
      setCoordinates((prev) => prev || coords)
      setCameraCenter((prev) => prev || coords)
    }
  }, [locationQuery.data?.coords])

  const placesQuery = usePlaces(
    { searchQuery, coordinates: coordinates ?? undefined },
    { enabled: !selectedPlace },
  )

  function handleSearchChange(value: string) {
    setSearchQuery(value)
    setSelectedPlace(null)
  }

  function handleMapClick(nextCoordinates: NativeMapCoordinates) {
    setCoordinates(nextCoordinates)
    setSearchQuery("")
    setSelectedPlace(null)
  }

  function handleMapCameraMove(nextViewport: NativeMapCameraViewport) {
    cameraZoom.current = nextViewport.zoom
  }

  function moveMapToCoordinates(coordinates: NativeMapCoordinates) {
    mapRef.current?.setCameraPosition({
      coordinates: coordinates,
      zoom: 17,
      duration: 350,
    })
  }

  function handleSelectPlace(place: Place) {
    const nextCoordinates = {
      latitude: place.latitude,
      longitude: place.longitude,
    }

    setSelectedPlace(place)
    setCoordinates(nextCoordinates)
    setSearchQuery("")
    moveMapToCoordinates(nextCoordinates)
  }

  function handlePressChild(child: string) {
    // toggle selected children
    setSelectedChildren((current) =>
      current.includes(child)
        ? current.filter((selectedChild) => selectedChild !== child)
        : [...current, child],
    )
  }

  const handleSubmit = useMutation({
    mutationFn: (args: {
      location: Place
      children: string[]
      note: string
    }) => {
      return createCheckIn(args)
    },
    onSuccess: () => {
      router.replace("/(app)/check-in/success")
    },
    onError: (error) => {
      Alert.alert("Could not check in", formatAuthError(error))
    },
  })

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "60%",
        }}
      >
        <NativeMap
          ref={mapRef}
          center={cameraCenter ?? coordinates ?? undefined}
          selectedMarker={coordinates ?? undefined}
          zoom={cameraZoom.current}
          onMapClick={handleMapClick}
          onCameraMove={handleMapCameraMove}
        />
      </View>

      <BottomSheet
        ref={sheetRef}
        index={0}
        snapPoints={["50%", "85%"]}
        enableDynamicSizing={false}
        enablePanDownToClose={false}
        backgroundStyle={styles.sheet}
        handleStyle={styles.handle}
        handleIndicatorStyle={styles.handleIndicator}
      >
        <BottomSheetScrollView
          contentContainerStyle={[
            styles.content,
            { paddingBottom: 24 + insets.bottom },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.section}>
            <SectionHeading label="Choose a place" color="blue" />
            <CheckInSearchInput
              value={searchQuery}
              isFetching={placesQuery.isFetching}
              onChangeText={handleSearchChange}
            />
            <CheckInPlaceList
              places={placesQuery.data}
              isLoading={placesQuery.isLoading}
              selectedPlaceId={selectedPlace?.id}
              onSelect={handleSelectPlace}
            />
          </View>

          <View style={styles.section}>
            <SectionHeading
              label="Who's coming?"
              color="green"
              count={selectedChildren.length}
            />
            {profile?.children.length ? (
              <View style={styles.cardList}>
                {profile.children.map((child) => (
                  <CheckInChildCard
                    key={child}
                    name={child}
                    selected={selectedChildren.includes(child)}
                    onPress={() => handlePressChild(child)}
                  />
                ))}
              </View>
            ) : (
              <View style={styles.inlineEmpty}>
                <AppText style={styles.inlineEmptyText}>
                  No children added yet. You can still check in.
                </AppText>
              </View>
            )}
          </View>

          <View style={styles.section}>
            <SectionHeading label="Leave a note" color="blue" />
            <AppText style={styles.sectionHint}>
              Optional details for friends who might join you.
            </AppText>
            <CheckInNoteInput value={note} onChangeText={setNote} />
          </View>

          <AppButton
            title={
              handleSubmit.isPending
                ? "Checking in"
                : selectedPlace
                  ? `Check in at ${selectedPlace.name}`
                  : "Select a place to check in"
            }
            loading={handleSubmit.isPending}
            disabled={!selectedPlace}
            onPress={() => {
              if (selectedPlace) {
                handleSubmit.mutate({
                  location: selectedPlace,
                  children: selectedChildren,
                  note,
                })
              }
            }}
            style={styles.submit}
          />
        </BottomSheetScrollView>
      </BottomSheet>
    </View>
  )
}

const styles = StyleSheet.create({
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: "#111D31",
  },
  handle: {
    paddingTop: 10,
    paddingBottom: 5,
  },
  handleIndicator: {
    width: 42,
    backgroundColor: "#8B98B2",
  },
  content: {
    gap: 22,
    padding: 16,
    paddingTop: 10,
  },
  section: {
    gap: 12,
  },
  cardList: {
    gap: 10,
  },
  sectionHint: {
    marginTop: -4,
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
  },
  inlineEmpty: {
    padding: 15,
    borderWidth: 1,
    borderColor: "#FFFFFF14",
    borderRadius: 17,
    backgroundColor: "#FFFFFF06",
  },
  inlineEmptyText: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
  },
  submit: {
    marginTop: -4,
  },
})
