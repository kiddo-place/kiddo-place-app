import Mapbox from "@rnmapbox/maps"
import * as Location from "expo-location"
import { Stack, useRouter } from "expo-router"
import { SymbolView } from "expo-symbols"
import { distanceBetween } from "geofire-common"
import { useEffect, useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import {
  ActivityIndicator,
  Alert,
  Platform,
  StyleSheet,
  TextInput,
  View,
} from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { useLocation, useReverseGeocode } from "@/data/location"
import { useMapboxAccessToken } from "@/data/mapbox"
import { usePlaces, type PlacesViewport } from "@/data/places"
import type {
  CheckInLocationDraft,
  CheckInPlaceDraft,
  Place,
} from "@/lib/types"
import { AppButton } from "@/ui/app-button"
import { AppText } from "@/ui/app-text"
import { CheckInPlaceCard } from "@/ui/check-in-place-card"
import { FloatingActionButton } from "@/ui/floating-action-button"
import { icons } from "@/ui/icons"
import { SectionHeading } from "@/ui/section-heading"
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

type PlaceMarkerProperties = {
  placeId: string
  name: string
}

export default function CheckInMap() {
  const { t } = useTranslation()
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const locationQuery = useLocation()
  const mapboxTokenQuery = useMapboxAccessToken()
  const mapRef = useRef<Mapbox.MapView>(null)
  const cameraRef = useRef<Mapbox.Camera>(null)
  const mapPressRequest = useRef(0)
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null)
  const [newPlaceDraft, setNewPlaceDraft] = useState<NewPlaceDraft | null>(null)
  const [viewport, setViewport] = useState<PlacesViewport>({
    center: FALLBACK_CENTER,
    latitudeDelta: 0.02,
    longitudeDelta: 0.02,
  })
  const placesQuery = usePlaces(viewport)
  const reverseGeocodeQuery = useReverseGeocode(newPlaceDraft?.coordinates)
  const didInitialCenter = useRef(false)

  useEffect(() => {
    const coords = locationQuery.data?.coords
    if (!coords) return
    if (didInitialCenter.current) return

    didInitialCenter.current = true

    const nextCenter = {
      latitude: coords.latitude,
      longitude: coords.longitude,
    }
    centerMapAt({ latitude: coords.latitude, longitude: coords.longitude })
    setViewport((current) => ({ ...current, center: nextCenter }))
  }, [locationQuery.data?.coords])

  async function handleMapPress(
    event: GeoJSON.Feature<GeoJSON.Point, Mapbox.ScreenPointPayload>,
  ) {
    const requestId = ++mapPressRequest.current
    const [longitude, latitude] = event.geometry.coordinates
    if (typeof latitude !== "number" || typeof longitude !== "number") return

    const nearbyPlace = placesQuery.data?.find(
      (place) =>
        distanceBetween(
          [latitude, longitude],
          [place.latitude, place.longitude],
        ) *
          1000 <=
        30,
    )
    if (nearbyPlace) {
      selectPlace(nearbyPlace)
      return
    }

    const name = await findPointOfInterestName(event)
    if (requestId !== mapPressRequest.current) return
    startNewPlace({ latitude, longitude }, name)
  }

  function handleMarkerPress(event: {
    features: GeoJSON.Feature[]
    coordinates: { latitude: number; longitude: number }
  }) {
    const placeId = event.features[0]?.properties?.placeId
    if (typeof placeId !== "string") return

    const place = placesQuery.data?.find((item) => item.id === placeId)
    if (place) selectPlace(place)
  }

  function selectPlace(place: Place) {
    mapPressRequest.current += 1
    centerMapAt({ latitude: place.latitude, longitude: place.longitude })
    setNewPlaceDraft(null)
    setSelectedPlace(place)
  }

  function startNewPlace(coordinates: Coordinates, name = "") {
    centerMapAt(coordinates)
    setSelectedPlace(null)
    setNewPlaceDraft({
      coordinates,
      name,
    })
  }

  function centerMapAt(coordinates: Coordinates) {
    cameraRef.current?.flyTo([coordinates.longitude, coordinates.latitude], 650)
  }

  async function findPointOfInterestName(
    event: GeoJSON.Feature<GeoJSON.Point, Mapbox.ScreenPointPayload>,
  ) {
    try {
      const features = await mapRef.current?.queryRenderedFeaturesAtPoint(
        [event.properties.screenPointX, event.properties.screenPointY],
        [],
        ["poi-label", "natural-label"],
      )
      const name = features?.features.find(
        (feature) => typeof feature.properties?.name === "string",
      )?.properties?.name

      return typeof name === "string" ? name : ""
    } catch {
      return ""
    }
  }

  function handleMapIdle(state: Mapbox.MapState) {
    const [longitude, latitude] = state.properties.center
    const [neLongitude, neLatitude] = state.properties.bounds.ne
    const [swLongitude, swLatitude] = state.properties.bounds.sw
    if (
      typeof latitude !== "number" ||
      typeof longitude !== "number" ||
      typeof neLatitude !== "number" ||
      typeof neLongitude !== "number" ||
      typeof swLatitude !== "number" ||
      typeof swLongitude !== "number"
    ) {
      return
    }

    setViewport({
      center: { latitude, longitude },
      latitudeDelta: Math.max(Math.abs(neLatitude - swLatitude), 0.001),
      longitudeDelta: Math.max(Math.abs(neLongitude - swLongitude), 0.001),
    })
  }

  function handleCenterLocation() {
    if (locationQuery.data) {
      centerMapAt({
        latitude: locationQuery.data.coords.latitude,
        longitude: locationQuery.data.coords.longitude,
      })
      setSelectedPlace(null)
      setNewPlaceDraft(null)
    } else {
      Alert.alert("Location unknown", "Could not get your current location")
    }
  }

  function handleCurrentLocationPress() {
    const coords = locationQuery.data?.coords
    if (!coords) return

    startNewPlace({
      latitude: coords.latitude,
      longitude: coords.longitude,
    })
  }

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

  async function handleContinue() {
    if (!checkInLocation) return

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

    router.push({
      pathname: "/(app)/check-in/details",
      params: {
        location: JSON.stringify(nextLocation),
        place: JSON.stringify(place),
      },
    } as never)
  }

  const markerShape: GeoJSON.FeatureCollection<
    GeoJSON.Point,
    PlaceMarkerProperties
  > = {
    type: "FeatureCollection",
    features: (placesQuery.data ?? []).map((place) => ({
      type: "Feature",
      id: place.id,
      properties: { placeId: place.id, name: place.name },
      geometry: {
        type: "Point",
        coordinates: [place.longitude, place.latitude],
      },
    })),
  }

  const selectedMarkerShape = selectedPlace
    ? markerFeature(selectedPlace)
    : null
  const draftMarkerShape = newPlaceDraft
    ? {
        type: "Feature" as const,
        properties: null,
        geometry: {
          type: "Point" as const,
          coordinates: [
            newPlaceDraft.coordinates.longitude,
            newPlaceDraft.coordinates.latitude,
          ],
        },
      }
    : null

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ headerTransparent: true, headerTitle: "" }} />
      {mapboxTokenQuery.isSuccess ? (
        <View style={{ flex: 1 }}>
          <Mapbox.MapView
            ref={mapRef}
            style={styles.map}
            styleURL={Mapbox.StyleURL.SatelliteStreet}
            compassEnabled
            scaleBarEnabled={false}
            logoEnabled={false}
            attributionEnabled={false}
            onPress={handleMapPress}
            onMapIdle={handleMapIdle}
          >
            <Mapbox.Camera
              ref={cameraRef}
              defaultSettings={{
                centerCoordinate: locationQuery.data
                  ? [
                      locationQuery.data.coords.longitude,
                      locationQuery.data.coords.latitude,
                    ]
                  : undefined,
                zoomLevel: 16,
              }}
            />
            {locationQuery.permissionGranted === true && (
              <Mapbox.UserLocation
                visible
                onPress={handleCurrentLocationPress}
              />
            )}
            <Mapbox.ShapeSource
              id="places"
              shape={markerShape}
              hitbox={{ width: 44, height: 44 }}
              onPress={handleMarkerPress}
            >
              <Mapbox.SymbolLayer
                id="place-labels"
                aboveLayerID="poi-label"
                style={{
                  textAnchor: "top",
                  textColor: "#FFFFFF",
                  textField: ["get", "name"],
                  textFont: ["DIN Pro Bold", "Arial Unicode MS Bold"],
                  textHaloColor: colors.background,
                  textHaloWidth: 1.5,
                  textOffset: [0, 1],
                  textSize: 12,
                }}
              />
              <Mapbox.CircleLayer
                id="place-markers"
                style={{
                  circleColor: colors.cyan,
                  circleRadius: 8,
                  circleStrokeColor: colors.background,
                  circleStrokeWidth: 3,
                }}
              />
            </Mapbox.ShapeSource>
            {selectedMarkerShape && (
              <Mapbox.ShapeSource
                id="selected-place"
                shape={selectedMarkerShape}
              >
                <Mapbox.CircleLayer
                  id="selected-place-marker"
                  style={{
                    circleColor: colors.lime,
                    circleRadius: 11,
                    circleStrokeColor: colors.background,
                    circleStrokeWidth: 3,
                  }}
                />
              </Mapbox.ShapeSource>
            )}
            {draftMarkerShape && (
              <Mapbox.ShapeSource id="draft-place" shape={draftMarkerShape}>
                <Mapbox.CircleLayer
                  id="draft-place-marker"
                  style={{
                    circleColor: colors.yellow,
                    circleRadius: 11,
                    circleStrokeColor: colors.background,
                    circleStrokeWidth: 3,
                  }}
                />
              </Mapbox.ShapeSource>
            )}
          </Mapbox.MapView>
          <View style={{ position: "absolute", bottom: 38, right: 16 }}>
            <FloatingActionButton
              accessibilityLabel={t("checkIn.currentLocation")}
              onPress={() => handleCenterLocation()}
              renderIcon={({ color, size }) => (
                <SymbolView
                  name={icons.currentLocation}
                  size={size}
                  tintColor={color}
                />
              )}
            />
          </View>
        </View>
      ) : (
        <View style={styles.mapLoading}>
          {mapboxTokenQuery.isPending ? (
            <ActivityIndicator size="large" color={colors.cyan} />
          ) : (
            <>
              <AppText style={styles.mapErrorText}>
                {t("errors.generic")}
              </AppText>
              <AppButton
                title={t("common.retry")}
                variant="outline"
                onPress={() => void mapboxTokenQuery.refetch()}
              />
            </>
          )}
        </View>
      )}

      <View style={[styles.panel, { paddingBottom: insets.bottom ?? 16 }]}>
        <SectionHeading label={t("checkIn.choosePlace")} color="blue" />
        {selectedPlace ? (
          <>
            <CheckInPlaceCard
              place={selectedPlace}
              selected
              showSelectionIndicator={false}
              showDistance={false}
              onPress={() => undefined}
            />
            <AppText style={styles.hint}>
              {t("checkIn.createPlaceMapHint")}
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
              placeholder={t("checkIn.newPlacePlaceholder")}
              placeholderTextColor={colors.muted}
              maxLength={120}
              autoCorrect={false}
              style={styles.placeNameInput}
            />
            <AppText style={styles.addressText}>
              {reverseGeocodeQuery.isLoading
                ? t("checkIn.addressLoading")
                : formatAddress(reverseGeocodeQuery.data) ||
                  t("checkIn.addressUnavailable")}
            </AppText>
            <AppText style={styles.hint}>
              {t("checkIn.createPlaceHint")}
            </AppText>
          </View>
        ) : (
          <View style={styles.inlineEmpty}>
            <AppText style={styles.inlineEmptyText}>
              {t("checkIn.emptyPlace")}
            </AppText>
          </View>
        )}
        <AppButton
          title={t("common.continue")}
          disabled={!checkInLocation}
          onPress={handleContinue}
          style={styles.continueButton}
        />
      </View>
    </View>
  )
}

function markerFeature(place: Place) {
  return {
    type: "Feature" as const,
    properties: null,
    geometry: {
      type: "Point" as const,
      coordinates: [place.longitude, place.latitude],
    },
  }
}

function formatAddress(address?: Location.LocationGeocodedAddress | null) {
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
