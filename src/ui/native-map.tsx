import { useImage } from "expo-image"
import { AppleMaps, CameraMoveEvent, GoogleMaps } from "expo-maps"
import { distanceBetween } from "geofire-common"
import { forwardRef, useImperativeHandle, useRef } from "react"
import { Platform } from "react-native"

const googleMapStyle = {
  json: JSON.stringify([
    {
      featureType: "poi",
      stylers: [{ visibility: "off" }],
    },
  ]),
}
const MIN_MAP_ZOOM = 12

export type NativeMapCoordinates = {
  latitude: number
  longitude: number
}

export type NativeMapCameraViewport = {
  center: NativeMapCoordinates
  zoom: number
  latitudeDelta: number
  longitudeDelta: number
}

export type NativeMapMarker = {
  id: string
  coordinates: NativeMapCoordinates
  title?: string
  snippet?: string
}

export type NativeMapController = {
  setCameraPosition: (config: {
    coordinates: NativeMapCoordinates
    zoom: number
    duration?: number
  }) => void
}

type NativeMapProps = {
  center?: NativeMapCoordinates
  markers?: NativeMapMarker[]
  selectedMarker?: NativeMapCoordinates
  zoom: number
  onMapClick?: (coordinates: NativeMapCoordinates) => void
  onMarkerClick?: (markerId: string) => void
  onCameraMove?: (viewport: NativeMapCameraViewport) => void
}

export const NativeMap = forwardRef<NativeMapController, NativeMapProps>(
  function NativeMap(
    {
      center,
      markers = [],
      selectedMarker,
      zoom,
      onMapClick,
      onMarkerClick,
      onCameraMove,
    },
    ref,
  ) {
    const newPlaceMarkerIcon = useImage(
      require("../../assets/images/new-place-marker.svg"),
      { maxWidth: 48, maxHeight: 64 },
    )
    const googleMapRef = useRef<GoogleMaps.MapView | null>(null)
    const appleMapRef = useRef<AppleMaps.MapView | null>(null)
    const initialCameraPosition = useRef<{
      coordinates: NativeMapCoordinates
      zoom: number
    } | null>(null)

    useImperativeHandle(
      ref,
      () => ({
        setCameraPosition(config) {
          if (Platform.OS === "android") {
            googleMapRef.current?.setCameraPosition(config)
            return
          }

          const { duration: _duration, ...appleConfig } = config
          appleMapRef.current?.setCameraPosition(appleConfig)
        },
      }),
      [],
    )

    const mapCenter = center

    if (!initialCameraPosition.current && mapCenter) {
      initialCameraPosition.current = {
        coordinates: mapCenter,
        zoom,
      }
    }

    function handleCameraMove(event: CameraMoveEvent) {
      const { latitude, longitude } = event.coordinates
      if (typeof latitude !== "number" || typeof longitude !== "number") return

      if (event.zoom < MIN_MAP_ZOOM) {
        const coordinates = { latitude, longitude }
        if (Platform.OS === "android") {
          googleMapRef.current?.setCameraPosition({
            coordinates,
            zoom: MIN_MAP_ZOOM,
          })
        } else {
          appleMapRef.current?.setCameraPosition({
            coordinates,
            zoom: MIN_MAP_ZOOM,
          })
        }
        return
      }

      onCameraMove?.({
        center: { latitude, longitude },
        zoom: event.zoom,
        latitudeDelta: event.latitudeDelta,
        longitudeDelta: event.longitudeDelta,
      })
    }

    function handleMapClick(event: {
      coordinates: { latitude?: number; longitude?: number }
    }) {
      const { latitude, longitude } = event.coordinates
      if (typeof latitude !== "number" || typeof longitude !== "number") return

      // the native onMarkerClick on apple maps has a bit of a delay before it fires.
      // this workaround tries to detect if a user clicked very close to a marker and then
      // fires the onMarkerClick so the marker is selected.
      if (Platform.OS === "ios") {
        const marker = markers.find(
          (item) =>
            distanceBetween(
              [latitude, longitude],
              [item.coordinates.latitude, item.coordinates.longitude],
            ) *
              1000 <=
            25,
        )
        if (marker) {
          onMarkerClick?.(marker.id)
          return
        }
      }

      onMapClick?.({ latitude, longitude })
    }

    function handlePOIClick(event: {
      coordinates: { latitude?: number; longitude?: number }
    }) {
      handleMapClick(event)
    }

    function handleMarkerClick(event: { id?: string }) {
      if (event.id) onMarkerClick?.(event.id)
    }

    const cameraPosition = initialCameraPosition.current
    if (!cameraPosition) return null

    if (Platform.OS === "android") {
      return (
        <GoogleMaps.View
          ref={googleMapRef}
          style={{ flex: 1 }}
          cameraPosition={cameraPosition}
          markers={[
            ...markers.map((marker) => ({
              ...marker,
              showCallout: false,
            })),
            ...(selectedMarker
              ? [
                  {
                    id: "draft-location",
                    coordinates: selectedMarker,
                    icon: newPlaceMarkerIcon ?? undefined,
                    zIndex: 100,
                  },
                ]
              : []),
          ]}
          properties={{
            mapStyleOptions: googleMapStyle,
            minZoomPreference: MIN_MAP_ZOOM,
          }}
          onMapClick={handleMapClick}
          onPOIClick={handlePOIClick}
          onMarkerClick={handleMarkerClick}
          onCameraMove={handleCameraMove}
        />
      )
    }

    return (
      <AppleMaps.View
        ref={appleMapRef}
        style={{ flex: 1 }}
        cameraPosition={cameraPosition}
        markers={[
          ...markers.map((marker) => ({
            id: marker.id,
            coordinates: marker.coordinates,
            title: marker.title,
            systemImage: "mappin",
          })),
          ...(selectedMarker
            ? [
                {
                  id: "draft-location",
                  coordinates: selectedMarker,
                  systemImage: "plus",
                  tintColor: "#2E7D32",
                },
              ]
            : []),
        ]}
        properties={{
          pointsOfInterest: { including: [] },
          selectionEnabled: false,
        }}
        onMapClick={handleMapClick}
        onMarkerClick={handleMarkerClick}
        onCameraMove={handleCameraMove}
      />
    )
  },
)
