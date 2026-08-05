import { useImage } from "expo-image"
import { AppleMaps, CameraMoveEvent, GoogleMaps } from "expo-maps"
import { distanceBetween } from "geofire-common"
import { Platform } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

const googleMapStyle = {
  json: JSON.stringify([
    {
      featureType: "poi",
      stylers: [{ visibility: "off" }],
    },
  ]),
}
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

type NativeMapProps = {
  center?: NativeMapCoordinates
  markers?: NativeMapMarker[]
  selectedMarker?: NativeMapCoordinates
  initialZoom: number
  onMapClick?: (coordinates: NativeMapCoordinates) => void
  onMarkerClick?: (markerId: string) => void
  onCameraMove?: (viewport: NativeMapCameraViewport) => void
}

export function NativeMap({
  center,
  markers = [],
  selectedMarker,
  initialZoom,
  onMapClick,
  onMarkerClick,
  onCameraMove,
}: NativeMapProps) {
  const insets = useSafeAreaInsets()
  const newPlaceMarkerIcon = useImage(
    require("../../assets/images/new-place-marker.png"),
    { maxWidth: 60, maxHeight: 90 },
  )

  const cameraPosition = center
    ? {
        coordinates: center,
        zoom: initialZoom,
      }
    : undefined
  const mapKey = center ? "with-location" : "without-location"

  function handleCameraMove(event: CameraMoveEvent) {
    const { latitude, longitude } = event.coordinates
    if (typeof latitude !== "number" || typeof longitude !== "number") return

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

    // The native marker callback on Apple Maps has a slight delay, so detect
    // taps near an existing marker before treating them as map taps.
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

  if (Platform.OS === "android") {
    return (
      <GoogleMaps.View
        key={mapKey}
        style={{ flex: 1 }}
        cameraPosition={cameraPosition}
        contentPadding={{ top: insets.top }}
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
          isMyLocationEnabled: true,
        }}
        uiSettings={{
          zoomControlsEnabled: false,
          myLocationButtonEnabled: true,
          mapToolbarEnabled: false,
        }}
        onMapClick={handleMapClick}
        onPOIClick={handlePOIClick}
        onMarkerClick={handleMarkerClick}
        onCameraMove={handleCameraMove}
        colorScheme={GoogleMaps.MapColorScheme.DARK}
      />
    )
  }

  return (
    <AppleMaps.View
      key={mapKey}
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
        isMyLocationEnabled: true,
        selectionEnabled: false,
      }}
      onMapClick={handleMapClick}
      onMarkerClick={handleMarkerClick}
      onCameraMove={handleCameraMove}
    />
  )
}
