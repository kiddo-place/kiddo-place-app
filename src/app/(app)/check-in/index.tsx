import { useMutation } from "@tanstack/react-query"
import * as Location from "expo-location"
import { Stack, useIsFocused, useRouter } from "expo-router"
import { SymbolView } from "expo-symbols"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { Platform, StatusBar, StyleSheet, TextInput, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { useReverseGeocode } from "@/data/location"
import { usePlaces, type PlacesViewport } from "@/data/places"
import type {
  CheckInLocationDraft,
  CheckInPlaceDraft,
  Place,
} from "@/lib/types"
import { AppButton } from "@/ui/app-button"
import { AppKeyboardAvoidingView } from "@/ui/app-keyboard-avoiding-view"
import { AppMap } from "@/ui/app-map"
import { AppText } from "@/ui/app-text"
import { CheckInSelectedPlace } from "@/ui/check-in/selected-place"
import { FloatingActionButton } from "@/ui/floating-action-button"
import { icons } from "@/ui/icons"
import { SectionHeader } from "@/ui/section-header"
import { colors } from "@/ui/theme"

const FALLBACK_CENTER = { latitude: 52.52, longitude: 13.405 }

type Coordinates = {
  latitude: number
  longitude: number
}

type NewPlaceDraft = {
  coordinates: Coordinates
  name: string
}

export default function CheckInMap() {
  const { t } = useTranslation()
  const isFocused = useIsFocused()
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null)
  const [newPlaceDraft, setNewPlaceDraft] = useState<NewPlaceDraft | null>(null)
  const [viewport, setViewport] = useState<PlacesViewport>({
    center: FALLBACK_CENTER,
    latitudeDelta: 0.02,
    longitudeDelta: 0.02,
  })
  const placesQuery = usePlaces(viewport)
  const reverseGeocodeQuery = useReverseGeocode(newPlaceDraft?.coordinates)

  const checkInLocation = selectedPlace
    ? ({
        kind: "existing",
        placeId: selectedPlace.id,
      } satisfies CheckInLocationDraft)
    : newPlaceDraft?.name.trim()
      ? ({
          kind: "new",
          name: newPlaceDraft.name.trim(),
          address: reverseGeocodeQuery.data ?? null,
          latitude: newPlaceDraft.coordinates.latitude,
          longitude: newPlaceDraft.coordinates.longitude,
        } satisfies CheckInLocationDraft)
      : null

  const handleContinue = useMutation({
    mutationFn: async () => {
      if (!checkInLocation) throw new Error("No check-in location selected.")

      const address = newPlaceDraft
        ? reverseGeocodeQuery.isLoading
          ? ((await reverseGeocodeQuery.refetch()).data ?? null)
          : (reverseGeocodeQuery.data ?? null)
        : null
      const nextLocation =
        checkInLocation.kind === "new"
          ? { ...checkInLocation, address }
          : checkInLocation

      const place: CheckInPlaceDraft =
        selectedPlace ??
        ({
          id: "new-place",
          name: nextLocation.kind === "new" ? nextLocation.name : "",
          address: nextLocation.kind === "new" ? nextLocation.address : null,
          latitude: nextLocation.kind === "new" ? nextLocation.latitude : 0,
          longitude: nextLocation.kind === "new" ? nextLocation.longitude : 0,
        } satisfies CheckInPlaceDraft)

      return { nextLocation, place }
    },
    onSuccess: ({ nextLocation, place }) => {
      router.push({
        pathname: "/(app)/check-in/details",
        params: {
          location: JSON.stringify(nextLocation),
          place: JSON.stringify(place),
        },
      } as never)
    },
  })

  return (
    <AppKeyboardAvoidingView style={styles.screen}>
      <StatusBar hidden={isFocused} />
      <Stack.Screen
        options={{
          title: t("check_in.screen_title"),
          headerTransparent: true,
          headerTitle: "",
          headerBackground: Platform.select({
            ios: undefined,
            android: () => (
              <View style={{ flex: 1 }}>
                <View
                  style={{
                    position: "absolute",
                    borderRadius: "100%",
                    bottom: 6,
                    left: 6,
                    width: 44,
                    height: 44,
                    backgroundColor: colors.background,
                    shadowColor: "#000000",
                    shadowOpacity: 0.3,
                    shadowRadius: 10,
                    shadowOffset: { width: 0, height: 5 },
                    boxShadow: "0 6px 14px 0 #00000055",
                    elevation: 8,
                  }}
                />
              </View>
            ),
          }),
        }}
      />
      <AppMap
        defaultCenterCurrentLocation
        isFullBleed
        showCurrentLocation
        onMapPress={(coords) => {
          // click somewhere else on the map -> create new place
          setSelectedPlace(null)
          setNewPlaceDraft({
            coordinates: coords,
            name: "",
          })
        }}
        onPoiPress={(name, coords) => {
          // click on poi label -> prefill name in draft trext input
          if (newPlaceDraft) {
            setNewPlaceDraft((prev) => {
              if (!prev) return prev

              // dont prefill the new place name if coords have changed
              if (
                prev.coordinates.latitude !== coords.latitude ||
                prev.coordinates.longitude !== coords.longitude
              ) {
                return prev
              }

              // prefill name based on poi label
              return { ...prev, name }
            })
          }
        }}
        onCurrentLocationPress={(coords) => {
          // click on current location dot in map -> create new place
          // TODO: figure out, when my current location is on top of a marker,
          // if this will create a new marker on top of an existing one?
          setNewPlaceDraft({
            coordinates: coords,
            name: "",
          })
        }}
        onPlacePinPress={(placeId) => {
          // click on existing place pin -> select it
          const place = placesQuery.data?.find((item) => item.id === placeId)
          if (place) setSelectedPlace(place)
        }}
        onViewportChangeSettled={(viewport) => {
          // update the current viewport so we can load the places
          setViewport({
            center: viewport.center,
            latitudeDelta: Math.max(
              Math.abs(viewport.bounds.neLatitude - viewport.bounds.swLatitude),
              0.001,
            ),
            longitudeDelta: Math.max(
              Math.abs(
                viewport.bounds.neLongitude - viewport.bounds.swLongitude,
              ),
              0.001,
            ),
          })
        }}
        placePins={
          placesQuery.data
            ? placesQuery.data.map((place) => ({
                properties: { placeId: place.id, name: place.name },
                coords: {
                  longitude: place.longitude,
                  latitude: place.latitude,
                },
              }))
            : undefined
        }
        activePin={
          selectedPlace
            ? {
                properties: { name: "" },
                coords: {
                  longitude: selectedPlace.longitude,
                  latitude: selectedPlace.latitude,
                },
              }
            : newPlaceDraft
              ? {
                  properties: { name: newPlaceDraft.name },
                  coords: newPlaceDraft.coordinates,
                }
              : undefined
        }
        renderCenterCurrentPosition={({ center }) => (
          <View style={{ position: "absolute", bottom: 38, right: 16 }}>
            <FloatingActionButton
              accessibilityLabel={t("check_in.current_location_action")}
              onPress={() => {
                center()
                setSelectedPlace(null)
                setNewPlaceDraft(null)
              }}
              renderIcon={({ color, size }) => (
                <SymbolView
                  name={icons.currentLocation}
                  size={size}
                  tintColor={color}
                />
              )}
            />
          </View>
        )}
      />

      <View style={[styles.panel, { paddingBottom: insets.bottom ?? 16 }]}>
        {/* Todo: Loading state while we're streaming in new places? */}

        <SectionHeader label={t("check_in.place_section_title")} color="blue" />
        {selectedPlace ? (
          <>
            <CheckInSelectedPlace
              place={selectedPlace}
              selected
              showSelectionIndicator={false}
              showDistance={false}
              onPress={() => undefined}
            />
            <AppText style={styles.hint}>
              {t("check_in.new_place_map_description")}
            </AppText>
          </>
        ) : newPlaceDraft ? (
          <View style={styles.newPlaceCard}>
            <TextInput
              value={newPlaceDraft.name}
              onChangeText={(name) =>
                setNewPlaceDraft((current) =>
                  current ? { ...current, name } : current,
                )
              }
              placeholder={t("check_in.new_place_placeholder")}
              placeholderTextColor={colors.muted}
              maxLength={120}
              autoCorrect={false}
              style={styles.placeNameInput}
            />
            <AppText style={styles.addressText}>
              {reverseGeocodeQuery.isLoading
                ? t("check_in.address_loading")
                : formatAddress(reverseGeocodeQuery.data) ||
                  t("check_in.address_unavailable")}
            </AppText>
            <AppText style={styles.hint}>
              {t("check_in.new_place_description")}
            </AppText>
          </View>
        ) : (
          <View style={styles.inlineEmpty}>
            <AppText style={styles.inlineEmptyText}>
              {t("check_in.empty_place")}
            </AppText>
          </View>
        )}
        <AppButton
          title={t("check_in.continue_action")}
          loading={handleContinue.isPending}
          disabled={!checkInLocation}
          onPress={() => handleContinue.mutate()}
          style={styles.continueButton}
        />
      </View>
    </AppKeyboardAvoidingView>
  )
}

function formatAddress(address?: Location.LocationGeocodedAddress | null) {
  if (!address) return ""

  const street = [address.street, address.streetNumber]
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
  screen: {
    flex: 1,
    backgroundColor: colors.mapLoading,
  },
  map: {
    flex: 1,
  },
  mapLoading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    paddingHorizontal: 24,
    backgroundColor: colors.mapLoading,
  },
  mapErrorText: {
    color: colors.soft,
    fontSize: 15,
    textAlign: "center",
  },
  locationButton: {
    width: 44,
    height: 44,
    borderWidth: 1,
    borderColor: "#3DDCFF55",
    borderRadius: "100%",
    backgroundColor: "#0D1526DD",
    position: "absolute",
    right: 0,
    top: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  locationButtonDisabled: {
    opacity: 0.4,
  },
  buttonPressed: {
    opacity: 0.78,
    transform: [{ scale: 0.97 }],
  },
  panel: {
    gap: 13,
    zIndex: 1,
    marginTop: -26,
    padding: 16,
    borderTopWidth: 1,
    borderColor: "#FFFFFF1C",
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    backgroundColor: colors.background,
    boxShadow: "0 -8px 24px 0 #00000055",
    elevation: 8,
  },
  hint: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 18,
  },
  newPlaceCard: {
    gap: 9,
    padding: 11,
    borderWidth: 1,
    borderColor: "#3DDCFF55",
    borderRadius: 18,
    backgroundColor: "#3DDCFF0D",
  },
  placeNameInput: {
    minHeight: 48,
    padding: 12,
    borderWidth: 1,
    borderColor: "#FFFFFF22",
    borderRadius: 13,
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
    padding: 14,
    borderWidth: 1,
    borderColor: "#FFFFFF14",
    borderRadius: 17,
    backgroundColor: "#FFFFFF06",
  },
  inlineEmptyText: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 19,
  },
  continueButton: {
    marginTop: 1,
  },
})
