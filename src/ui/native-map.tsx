import { useImage } from "expo-image"
import { AppleMaps, CameraMoveEvent, GoogleMaps } from "expo-maps"
import { AppleMapsMarker } from "expo-maps/build/apple/AppleMaps.types"
import { GoogleMapsMarker } from "expo-maps/build/google/GoogleMaps.types"
import { distanceBetween } from "geofire-common"
import { useEffect, useMemo, useRef, useState } from "react"
import { ActivityIndicator, Platform, StyleSheet, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { colors } from "@/ui/theme"

const googleMapStyle = {
  json: JSON.stringify([
    {
      featureType: "poi",
      stylers: [{ visibility: "off" }],
    },
    {
      featureType: "transit",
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
  isMyLocationEnabled?: boolean
  onMapClick?: (coordinates: NativeMapCoordinates) => void
  onMarkerClick?: (markerId: string) => void
  onCameraMove?: (viewport: NativeMapCameraViewport) => void
}

export function NativeMap({
  center,
  markers = [],
  selectedMarker,
  initialZoom,
  isMyLocationEnabled = false,
  onMapClick,
  onMarkerClick,
  onCameraMove,
}: NativeMapProps) {
  const insets = useSafeAreaInsets()
  const googleMapRef = useRef<GoogleMaps.MapView>(null)
  const appleMapRef = useRef<AppleMaps.MapView>(null)
  const previousCenter = useRef<NativeMapCoordinates | null>(null)
  const cameraZoom = useRef(initialZoom)
  const hasCameraCenter = useRef(Boolean(center))
  const programmaticGoogleMarkers = useRef(new Set<string>())
  const [cameraTarget, setCameraTarget] = useState(center)
  const [mapLoaded, setMapLoaded] = useState(false)
  const newPlaceMarkerIcon = useImage(
    require("../../assets/images/new-place-marker.png"),
    { maxWidth: 60, maxHeight: 90 },
  )

  const cameraPosition = useMemo(
    () =>
      cameraTarget
        ? {
            coordinates: cameraTarget,
            zoom: cameraZoom.current,
          }
        : undefined,
    [cameraTarget],
  )

  function moveCameraTo(coordinates: NativeMapCoordinates) {
    setCameraTarget(coordinates)
    if (Platform.OS === "android") return

    appleMapRef.current?.setCameraPosition({
      coordinates,
      zoom: cameraZoom.current,
    })
  }

  useEffect(() => {
    if (!center) {
      previousCenter.current = null
      hasCameraCenter.current = false
      return
    }

    const previous = previousCenter.current
    const didCenterChange =
      previous &&
      (previous.latitude !== center.latitude ||
        previous.longitude !== center.longitude)
    previousCenter.current = center

    if (didCenterChange || !previous) {
      if (!previous) cameraZoom.current = initialZoom
      hasCameraCenter.current = true
      setCameraTarget(center)
      if (Platform.OS === "ios") moveCameraTo(center)
    }
  }, [center, initialZoom])

  function handleCameraMove(event: CameraMoveEvent) {
    const { latitude, longitude } = event.coordinates
    if (typeof latitude !== "number" || typeof longitude !== "number") return

    setMapLoaded(true)
    if (hasCameraCenter.current) cameraZoom.current = event.zoom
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

  function handleMarkerClick(event: GoogleMapsMarker | AppleMapsMarker) {
    if (
      Platform.OS === "android" &&
      event.id &&
      programmaticGoogleMarkers.current.delete(event.id)
    ) {
      return
    }

    const coordinates =
      markers.find((marker) => marker.id === event.id)?.coordinates ??
      event.coordinates
    const { latitude, longitude } = coordinates ?? {}

    if (typeof latitude === "number" && typeof longitude === "number") {
      if (
        Platform.OS === "android" &&
        event.id &&
        animateGoogleMarker(event.id)
      ) {
        onMarkerClick?.(event.id)
        return
      }
      moveCameraTo({ latitude, longitude })
    }

    if (event.id) onMarkerClick?.(event.id)
  }

  function animateGoogleMarker(markerId: string) {
    if (!googleMapRef.current) return false

    programmaticGoogleMarkers.current.add(markerId)
    const animation = googleMapRef.current.selectMarker(markerId, {
      moveCamera: true,
      zoom: cameraZoom.current,
    })
    void animation
      .catch(() => undefined)
      .finally(() => {
        void googleMapRef.current
          ?.selectMarker(undefined, { moveCamera: false })
          .catch(() => undefined)
        setTimeout(() => {
          programmaticGoogleMarkers.current.delete(markerId)
        }, 500)
      })
    return true
  }

  function handleGoogleMapLoaded() {
    setMapLoaded(true)
  }

  if (Platform.OS === "android") {
    return (
      <>
        <GoogleMaps.View
          ref={googleMapRef}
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
            mapType: GoogleMaps.MapType.HYBRID,
            ...(isMyLocationEnabled ? { isMyLocationEnabled: true } : {}),
          }}
          uiSettings={{
            zoomControlsEnabled: false,
            myLocationButtonEnabled: isMyLocationEnabled,
            mapToolbarEnabled: false,
          }}
          onMapClick={handleMapClick}
          onPOIClick={handlePOIClick}
          onMarkerClick={handleMarkerClick}
          onCameraMove={handleCameraMove}
          onMapLoaded={handleGoogleMapLoaded}
          colorScheme={GoogleMaps.MapColorScheme.DARK}
        />
        {!mapLoaded && <MapLoadingOverlay />}
      </>
    )
  }

  return (
    <>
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
          ...(isMyLocationEnabled ? { isMyLocationEnabled: true } : {}),
          selectionEnabled: false,
          mapType: AppleMaps.MapType.HYBRID,
        }}
        onMapClick={handleMapClick}
        onMarkerClick={handleMarkerClick}
        onCameraMove={handleCameraMove}
      />
      {!mapLoaded && <MapLoadingOverlay />}
    </>
  )
}

function MapLoadingOverlay() {
  return (
    <View pointerEvents="none" style={styles.loadingOverlay}>
      <ActivityIndicator size="large" color={colors.cyan} />
    </View>
  )
}

const styles = StyleSheet.create({
  loadingOverlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.mapLoading,
  },
})
