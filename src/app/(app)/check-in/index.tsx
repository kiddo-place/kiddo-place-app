import BottomSheet, {
  BottomSheetScrollView,
  BottomSheetTextInput,
} from "@gorhom/bottom-sheet"
import { useMutation } from "@tanstack/react-query"
import * as Location from "expo-location"
import { useFocusEffect, useRouter } from "expo-router"
import { useCallback, useEffect, useRef, useState } from "react"
import { Alert, Platform, StyleSheet, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { useLocation } from "@/data/location"
import { usePlaces } from "@/data/places"
import { formatAuthError } from "@/lib/auth"
import { createCheckIn } from "@/lib/data"
import type { CheckInLocation, Place } from "@/lib/types"
import { useAuth } from "@/providers/auth-provider"
import { AppButton } from "@/ui/app-button"
import { AppText } from "@/ui/app-text"
import { CheckInChildCard } from "@/ui/check-in-child-card"
import { CheckInNoteInput } from "@/ui/check-in-note-input"
import { CheckInPlaceCard } from "@/ui/check-in-place-card"
import {
  NativeMap,
  NativeMapCameraViewport,
  NativeMapCoordinates,
} from "@/ui/native-map"
import { SectionHeading } from "@/ui/section-heading"
import { colors } from "@/ui/theme"

type NewPlaceDraft = {
  coordinates: NativeMapCoordinates
  name: string
  address: string
  addressLoading: boolean
}

export default function CheckIn() {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const { profile } = useAuth()
  const sheetRef = useRef<BottomSheet>(null)
  const reverseGeocodeRequest = useRef(0)

  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null)
  const [newPlaceDraft, setNewPlaceDraft] = useState<NewPlaceDraft | null>(null)
  const [selectedChildren, setSelectedChildren] = useState<string[]>(
    profile?.children || [],
  )
  const [note, setNote] = useState("")
  const [cameraCenter, setCameraCenter] = useState<NativeMapCoordinates | null>(
    null,
  )
  const [viewport, setViewport] = useState<NativeMapCameraViewport | null>(null)

  const locationQuery = useLocation()

  useFocusEffect(
    useCallback(
      () => () => {
        setSelectedChildren(profile?.children || [])
        setNote("")
      },
      [profile?.children],
    ),
  )

  useEffect(() => {
    const coords = locationQuery.data?.coords
    if (!coords) return

    setCameraCenter((prev) => prev || coords)
    setViewport(
      (prev) =>
        prev || {
          center: coords,
          zoom: 17,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        },
    )
  }, [locationQuery.data?.coords])

  const placesQuery = usePlaces(viewport ?? undefined)

  function handleMapClick(nextCoordinates: NativeMapCoordinates) {
    const requestId = ++reverseGeocodeRequest.current
    setSelectedPlace(null)
    setNewPlaceDraft({
      coordinates: nextCoordinates,
      name: "",
      address: "",
      addressLoading: true,
    })
    void loadAddress(nextCoordinates, requestId)
  }

  async function loadAddress(
    coordinates: NativeMapCoordinates,
    requestId: number,
  ) {
    try {
      const [address] = await Location.reverseGeocodeAsync(coordinates)
      if (requestId !== reverseGeocodeRequest.current) return

      setNewPlaceDraft((current) => {
        if (
          !current ||
          current.coordinates.latitude !== coordinates.latitude ||
          current.coordinates.longitude !== coordinates.longitude
        ) {
          return current
        }

        return {
          ...current,
          address: formatAddress(address),
          addressLoading: false,
        }
      })
    } catch {
      if (requestId !== reverseGeocodeRequest.current) return
      setNewPlaceDraft((current) =>
        current ? { ...current, addressLoading: false } : current,
      )
    }
  }

  function handleMapCameraMove(nextViewport: NativeMapCameraViewport) {
    if (!cameraCenter && !locationQuery.data) return
    setViewport(nextViewport)
  }

  function handleMarkerClick(markerId: string) {
    const place = placesQuery.data?.find((item) => item.id === markerId)
    if (!place) return

    reverseGeocodeRequest.current += 1
    setNewPlaceDraft(null)
    setSelectedPlace(place)
  }

  function handlePressChild(child: string) {
    setSelectedChildren((current) =>
      current.includes(child)
        ? current.filter((selectedChild) => selectedChild !== child)
        : [...current, child],
    )
  }

  const handleSubmit = useMutation({
    mutationFn: (args: {
      location: CheckInLocation
      children: string[]
      note: string
    }) => createCheckIn(args),
    onSuccess: () => {
      router.replace("/(app)/check-in/success")
    },
    onError: (error) => {
      Alert.alert("Could not check in", formatAuthError(error))
    },
  })

  const checkInLocation = selectedPlace
    ? ({
        kind: "existing",
        placeId: selectedPlace.id,
      } satisfies CheckInLocation)
    : newPlaceDraft?.name.trim()
      ? ({
          kind: "new",
          name: newPlaceDraft.name.trim(),
          address: newPlaceDraft.address,
          latitude: newPlaceDraft.coordinates.latitude,
          longitude: newPlaceDraft.coordinates.longitude,
        } satisfies CheckInLocation)
      : null

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "80%",
        }}
      >
        {locationQuery.permissionGranted === true && (
          <NativeMap
            center={cameraCenter ?? undefined}
            markers={placesQuery.data?.map((place) => ({
              id: place.id,
              coordinates: {
                latitude: place.latitude,
                longitude: place.longitude,
              },
              title: place.name,
              snippet: place.address,
            }))}
            selectedMarker={newPlaceDraft?.coordinates}
            initialZoom={17}
            isMyLocationEnabled
            onMapClick={handleMapClick}
            onMarkerClick={handleMarkerClick}
            onCameraMove={handleMapCameraMove}
          />
        )}
      </View>

      <BottomSheet
        ref={sheetRef}
        index={1}
        style={styles.sheetContainer}
        snapPoints={["30%", "50%", "85%"]}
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
            {selectedPlace ? (
              <>
                <CheckInPlaceCard
                  place={selectedPlace}
                  selected
                  showSelectionIndicator={false}
                  showDistance={false}
                  onPress={() => undefined}
                />
                <AppText style={styles.sectionHint}>
                  To create a new kiddo place that&apos;s not on the map, tap
                  somewhere else on the map.
                </AppText>
              </>
            ) : newPlaceDraft ? (
              <View style={styles.newPlaceCard}>
                <BottomSheetTextInput
                  value={newPlaceDraft.name}
                  onChangeText={(name) =>
                    setNewPlaceDraft((current) =>
                      current ? { ...current, name } : current,
                    )
                  }
                  placeholder="Name this new kiddo place"
                  placeholderTextColor={colors.muted}
                  maxLength={120}
                  autoCorrect={false}
                  style={styles.placeNameInput}
                />
                <AppText style={styles.addressText}>
                  {newPlaceDraft.addressLoading
                    ? "Finding the address..."
                    : newPlaceDraft.address || "Address unavailable"}
                </AppText>
                <AppText style={styles.sectionHint}>
                  We&apos;ll create this place when you check in. All users can
                  use this new place.
                </AppText>
              </View>
            ) : (
              <View style={styles.inlineEmpty}>
                <AppText style={styles.inlineEmptyText}>
                  Tap a place marker or tap anywhere else on the map to create a
                  new Kiddo Place.
                </AppText>
              </View>
            )}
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
                  No children added yet to your profile. You can still check in
                  without children.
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
                  : newPlaceDraft?.name.trim()
                    ? `Check in at ${newPlaceDraft.name.trim()}`
                    : "Select a place to check in"
            }
            loading={handleSubmit.isPending}
            disabled={!checkInLocation}
            onPress={() => {
              if (checkInLocation) {
                handleSubmit.mutate({
                  location: checkInLocation,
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

function formatAddress(address?: Location.LocationGeocodedAddress) {
  if (!address) return ""

  const street = [address.streetNumber, address.street]
    .filter((part): part is string => !!part)
    .join(" ")
  const locality = [address.postalCode, address.city]
    .filter((part): part is string => !!part)
    .join(" ")

  return (
    [street, locality].filter((part): part is string => !!part).join(", ") ||
    address.formattedAddress ||
    ""
  )
}

const styles = StyleSheet.create({
  sheetContainer: {
    zIndex: 1,
    elevation: 1,
  },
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
  newPlaceCard: {
    gap: 10,
    padding: 13,
    borderWidth: 1,
    borderColor: "#3DDCFF55",
    borderRadius: 19,
    backgroundColor: "#3DDCFF0D",
  },
  placeNameInput: {
    minHeight: 50,
    padding: 13,
    borderWidth: 1,
    borderColor: "#FFFFFF22",
    borderRadius: 14,
    color: colors.white,
    fontSize: 16,
    fontFamily: Platform.select({
      android: "Fredoka_400Regular",
      ios: "Fredoka-Regular",
    }),
    backgroundColor: "#FFFFFF08",
  },
  addressText: {
    color: colors.white,
    fontSize: 14,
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
