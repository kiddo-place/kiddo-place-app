import BottomSheet, {
  BottomSheetScrollView,
  BottomSheetTextInput,
} from "@gorhom/bottom-sheet"
import { useMutation } from "@tanstack/react-query"
import { useRouter } from "expo-router"
import { useEffect, useRef, useState } from "react"
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  View,
} from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { useLocation } from "@/data/location"
import { usePlaces } from "@/data/places"
import { formatAuthError } from "@/lib/auth"
import { createCheckIn } from "@/lib/data"
import type { Place } from "@/lib/types"
import { useAuth } from "@/providers/auth-provider"
import { AppText } from "@/ui/app-text"
import { Checkbox } from "@/ui/checkbox"
import {
  NativeMap,
  NativeMapCameraViewport,
  NativeMapController,
  NativeMapCoordinates,
} from "@/ui/native-map"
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
        backgroundStyle={{ backgroundColor: colors.background }}
        handleIndicatorStyle={{ backgroundColor: "#8B98B2" }}
      >
        <BottomSheetScrollView
          contentContainerStyle={[
            { padding: 20, paddingTop: 16 },
            { paddingBottom: 20 + insets.bottom },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 10,
              borderRadius: 14,
              borderWidth: 1,
              borderColor: "#FFFFFF22",
              backgroundColor: "#FFFFFF08",
              paddingRight: 14,
            }}
          >
            <BottomSheetTextInput
              value={searchQuery}
              onChangeText={handleSearchChange}
              placeholder="Search near this location..."
              placeholderTextColor="#8B98B2"
              style={{
                flex: 1,
                minHeight: 52,
                paddingHorizontal: 16,
                color: colors.white,
                fontSize: 16,
                fontFamily: Platform.select({
                  android: "Fredoka_400Regular",
                  ios: "Fredoka-Regular",
                }),
              }}
              returnKeyType="search"
              autoCorrect={false}
            />
            {placesQuery.isFetching && Boolean(searchQuery.trim()) && (
              <ActivityIndicator color="#6FDC3D" />
            )}
          </View>

          <AppText
            weight="semibold"
            style={{ paddingTop: 24, paddingBottom: 16 }}
          >
            Nearby places
          </AppText>

          {placesQuery.isLoading && (
            <AppText style={{ color: "#8B98B2" }}>
              Finding places near you...
            </AppText>
          )}

          {!placesQuery.isLoading && !placesQuery.data?.length && (
            <AppText style={{ color: "#8B98B2" }}>
              No nearby places match your search.
            </AppText>
          )}

          <View style={{ gap: 8 }}>
            {placesQuery.data?.map((place) => {
              const selected = selectedPlace?.id === place.id

              return (
                <Pressable
                  key={place.id}
                  onPress={() => handleSelectPlace(place)}
                  style={[
                    {
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 12,
                      borderRadius: 16,
                      borderWidth: 1,
                      borderColor: "#FFFFFF18",
                      backgroundColor: "#FFFFFF05",
                      padding: 14,
                    },
                    selected && {
                      borderColor: "#6FDC3D88",
                      backgroundColor: "#6FDC3D12",
                    },
                  ]}
                >
                  <View style={{ flex: 1, gap: 4 }}>
                    <AppText weight="medium">{place.name}</AppText>
                    <AppText style={{ color: "#8B98B2" }}>
                      {place.address}
                    </AppText>
                  </View>
                  <AppText style={{ color: "#8B98B2" }}>
                    {formatDistance(place.distanceMeters)}
                  </AppText>
                </Pressable>
              )
            })}
          </View>

          <AppText
            weight="semibold"
            style={{ paddingTop: 24, paddingBottom: 16 }}
          >
            Who&apos;s with you?
          </AppText>

          <View style={{ gap: 8 }}>
            {profile?.children.map((child) => {
              return (
                <Checkbox
                  key={child}
                  selected={selectedChildren.includes(child)}
                  onPress={() => handlePressChild(child)}
                >
                  {child}
                </Checkbox>
              )
            })}
          </View>

          {!profile?.children.length && (
            <AppText style={{ color: "#8B98B2" }}>
              No children added yet.
            </AppText>
          )}

          <AppText
            weight="semibold"
            style={{ paddingTop: 24, paddingBottom: 16 }}
          >
            Add a note (optional)
          </AppText>
          <BottomSheetTextInput
            value={note}
            onChangeText={setNote}
            placeholder="Add a note..."
            placeholderTextColor="#8B98B2"
            multiline
            maxLength={240}
            style={{
              minHeight: 88,
              borderRadius: 14,
              borderWidth: 1,
              borderColor: "#FFFFFF22",
              padding: 14,
              color: colors.white,
              fontSize: 16,
              textAlignVertical: "top",
              fontFamily: Platform.select({
                android: "Fredoka_400Regular",
                ios: "Fredoka-Regular",
              }),
            }}
            autoCorrect={false}
          />

          <View style={{ height: 20 }} />

          <Pressable
            disabled={!selectedPlace || handleSubmit.isPending}
            onPress={() => {
              if (selectedPlace) {
                handleSubmit.mutate({
                  location: selectedPlace,
                  children: selectedChildren,
                  note,
                })
              }
            }}
            style={[
              {
                minHeight: 54,
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 16,
                backgroundColor: "#6FDC3D",
                paddingHorizontal: 18,
              },
              (!selectedPlace || handleSubmit.isPending) && {
                backgroundColor: "#FFFFFF18",
              },
            ]}
          >
            <AppText
              weight="semibold"
              style={[
                { color: "#10210E", textAlign: "center" },
                (!selectedPlace || handleSubmit.isPending) && {
                  color: colors.background,
                },
              ]}
            >
              {handleSubmit.isPending
                ? "Checking in..."
                : selectedPlace
                  ? `Check in at ${selectedPlace.name}`
                  : "Select a place to check in"}
            </AppText>
          </Pressable>
        </BottomSheetScrollView>
      </BottomSheet>
    </View>
  )
}

function formatDistance(distanceMeters?: number) {
  if (typeof distanceMeters !== "number") return ""
  if (distanceMeters < 1000) return `${Math.round(distanceMeters)} m`
  return `${(distanceMeters / 1000).toFixed(1)} km`
}
