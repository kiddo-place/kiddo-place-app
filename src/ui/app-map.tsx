import Mapbox from "@rnmapbox/maps"
import { useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import { ActivityIndicator, Platform, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { useLocation } from "@/data/location"
import { useMapboxAccessToken } from "@/data/mapbox"

import { AppButton } from "./app-button"
import { AppText } from "./app-text"
import { colors } from "./theme"

type Coords = {
  latitude: number
  longitude: number
}

export type AppMapViewport = {
  center: Coords
  bounds: {
    neLongitude: number
    neLatitude: number
    swLongitude: number
    swLatitude: number
  }
}

export type AppMapCoords = {
  latitude: number
  longitude: number
}

type PlacePinProperties = {
  placeId: string
  name: string
}

type PlacePin = {
  properties: PlacePinProperties
  coords: Coords
}

type ActivePin = {
  properties: { name: string | null }
  coords: Coords
}

export function AppMap({
  onViewportChangeSettled,
  onMapPress,
  onPoiPress,
  onCurrentLocationPress,
  onPlacePinPress,
  showCurrentLocation,
  defaultCenter,
  defaultZoom = 16,
  isFullBleed,
  defaultCenterCurrentLocation = false,
  placePins,
  activePin,
  renderCenterCurrentPosition,
}: {
  onViewportChangeSettled?: (viewport: AppMapViewport) => void
  onCurrentLocationPress?: (coords: Coords) => void
  onMapPress?: (coords: Coords) => void
  onPoiPress?: (name: string, coords: Coords) => void
  onPlacePinPress?: (placeId: string) => void
  defaultCenter?: AppMapCoords
  defaultZoom?: number
  isFullBleed?: boolean
  defaultCenterCurrentLocation?: boolean
  showCurrentLocation?: boolean
  placePins?: PlacePin[]
  activePin?: ActivePin
  renderCenterCurrentPosition?: (opts: {
    center: () => void
  }) => React.ReactNode
}) {
  const { t } = useTranslation()
  const insets = useSafeAreaInsets()
  const mapboxTokenQuery = useMapboxAccessToken()
  const needsCurrentLocation = Boolean(
    showCurrentLocation || defaultCenterCurrentLocation,
  )
  const locationQuery = useLocation({
    enabled: needsCurrentLocation,
    loadOnFocus: needsCurrentLocation,
  })
  const currentLocation = locationQuery.data?.location
  const [liveLocation, setLiveLocation] = useState<Coords | null>(null)
  const currentLocationCoords = liveLocation ?? currentLocation?.coords
  const waitingForInitialLocation =
    needsCurrentLocation && locationQuery.isPending
  const mapReady = mapboxTokenQuery.isSuccess && !waitingForInitialLocation

  const mapRef = useRef<Mapbox.MapView>(null)
  const cameraRef = useRef<Mapbox.Camera>(null)

  function handleMapIdle(state: Mapbox.MapState) {
    const [longitude, latitude] = state.properties.center
    const [neLongitude, neLatitude] = state.properties.bounds.ne
    const [swLongitude, swLatitude] = state.properties.bounds.sw

    onViewportChangeSettled?.({
      center: { latitude, longitude },
      bounds: { neLongitude, neLatitude, swLatitude, swLongitude },
    })
  }

  function centerMapAt(coords: Coords) {
    cameraRef.current?.flyTo([coords.longitude, coords.latitude], 650)
  }

  async function handleMapPress(
    event: GeoJSON.Feature<GeoJSON.Point, Mapbox.ScreenPointPayload>,
  ) {
    const [longitude, latitude] = event.geometry.coordinates

    // trigger regular map press
    onMapPress?.({ latitude, longitude })

    // look for pressed POI labels and fire additional event
    if (onPoiPress && mapRef.current) {
      const queryResult = await mapRef.current
        .queryRenderedFeaturesAtPoint(
          [event.properties.screenPointX, event.properties.screenPointY],
          [],
          ["poi-label", "natural-label"],
        )
        .catch(() => ({ features: [] }))

      const poiName = queryResult?.features.find(
        (feature) => typeof feature.properties?.name === "string",
      )?.properties?.name

      if (typeof poiName === "string") {
        onPoiPress(poiName, { latitude, longitude })
      }
    }
  }

  function handleCurrentLocationPress() {
    if (!currentLocationCoords) return

    if (onCurrentLocationPress) {
      onCurrentLocationPress({
        latitude: currentLocationCoords.latitude,
        longitude: currentLocationCoords.longitude,
      })
      centerMapAt(currentLocationCoords)
    }
  }

  function handlePlaceMarkerPress(event: {
    features: GeoJSON.Feature[]
    coordinates: Coords
  }) {
    const placeId = event.features[0]?.properties?.placeId
    if (typeof placeId !== "string") return

    if (onPlacePinPress) {
      onPlacePinPress(placeId)
      centerMapAt(event.coordinates)
    }
  }

  function handleCenterLocation(coords: Coords) {
    centerMapAt(coords)
  }

  const activeMarkerShape = activePin
    ? {
        type: "Feature" as const,
        properties: { name: activePin.properties.name ?? "" },
        geometry: {
          type: "Point" as const,
          coordinates: [activePin.coords.longitude, activePin.coords.latitude],
        },
      }
    : null

  const placeMarkerShape: GeoJSON.FeatureCollection<
    GeoJSON.Point,
    PlacePinProperties
  > | null = placePins
    ? {
        type: "FeatureCollection",
        features: placePins.map((placePin) => ({
          type: "Feature",
          id: placePin.properties.placeId,
          properties: placePin.properties,
          geometry: {
            type: "Point",
            coordinates: [placePin.coords.longitude, placePin.coords.latitude],
          },
        })),
      }
    : null

  return (
    <View style={{ flex: 1, backgroundColor: colors.mapLoading }}>
      {mapReady && (
        <>
          <Mapbox.MapView
            ref={mapRef}
            style={{ flex: 1 }}
            styleURL={Mapbox.StyleURL.SatelliteStreet}
            requestDisallowInterceptTouchEvent={Platform.OS === "android"}
            compassEnabled
            compassFadeWhenNorth
            compassPosition={
              Platform.OS === "android" && isFullBleed
                ? { top: insets.top + 16, right: 16 }
                : undefined
            }
            scaleBarEnabled={false}
            logoEnabled={false}
            attributionEnabled={false}
            onPress={handleMapPress}
            onMapIdle={handleMapIdle}
          >
            <Mapbox.Camera
              ref={cameraRef}
              defaultSettings={{
                centerCoordinate: defaultCenter
                  ? [defaultCenter.longitude, defaultCenter.latitude]
                  : defaultCenterCurrentLocation && currentLocation
                    ? [
                        currentLocation.coords.longitude,
                        currentLocation.coords.latitude,
                      ]
                    : undefined,
                zoomLevel: defaultZoom,
              }}
            />

            {showCurrentLocation &&
              locationQuery.data?.permissionGranted === true && (
                <Mapbox.UserLocation
                  visible
                  minDisplacement={5}
                  onUpdate={(location) => {
                    setLiveLocation({
                      latitude: location.coords.latitude,
                      longitude: location.coords.longitude,
                    })
                  }}
                  onPress={handleCurrentLocationPress}
                />
              )}

            {placeMarkerShape && (
              <Mapbox.ShapeSource
                id="places"
                shape={placeMarkerShape}
                hitbox={{ width: 44, height: 44 }}
                onPress={handlePlaceMarkerPress}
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
            )}

            {activeMarkerShape && (
              <Mapbox.ShapeSource id="selected-place" shape={activeMarkerShape}>
                <Mapbox.SymbolLayer
                  id="selected-label"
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
          </Mapbox.MapView>
          {currentLocationCoords &&
            renderCenterCurrentPosition?.({
              center: () => handleCenterLocation(currentLocationCoords),
            })}
        </>
      )}

      {(mapboxTokenQuery.isLoading || waitingForInitialLocation) && (
        <View
          style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
        >
          <ActivityIndicator size="large" color={colors.cyan} />
        </View>
      )}

      {mapboxTokenQuery.isError && (
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            gap: 16,
            padding: 20,
          }}
        >
          <AppText
            style={{ color: colors.soft, fontSize: 11, textAlign: "center" }}
          >
            {t("errors.generic")}
          </AppText>
          <AppButton
            title={t("common.retry")}
            variant="outline"
            loading={mapboxTokenQuery.isRefetching}
            disabled={mapboxTokenQuery.isRefetching}
            onPress={() => void mapboxTokenQuery.refetch()}
          />
        </View>
      )}
    </View>
  )
}
