import { AppleMaps, CameraMoveEvent, GoogleMaps } from "expo-maps"
import { forwardRef, useImperativeHandle, useRef } from "react"
import { Platform } from "react-native"

export type NativeMapCoordinates = {
  latitude: number
  longitude: number
}

export type NativeMapCameraViewport = {
  center: NativeMapCoordinates
  zoom: number
  latitudeDelta: number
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
  selectedMarker?: NativeMapCoordinates
  zoom: number
  onMapClick?: (coordinates: NativeMapCoordinates) => void
  onCameraMove?: (viewport: NativeMapCameraViewport) => void
}

export const NativeMap = forwardRef<NativeMapController, NativeMapProps>(
  function NativeMap(
    { center, selectedMarker, zoom, onMapClick, onCameraMove },
    ref,
  ) {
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
      onCameraMove?.({
        center: { latitude, longitude },
        zoom: event.zoom,
        latitudeDelta: event.latitudeDelta,
      })
    }

    function handleMapClick(event: {
      coordinates: { latitude?: number; longitude?: number }
    }) {
      const { latitude, longitude } = event.coordinates
      if (typeof latitude !== "number" || typeof longitude !== "number") return
      onMapClick?.({ latitude, longitude })
    }

    const cameraPosition = initialCameraPosition.current
    if (!cameraPosition) return null

    if (Platform.OS === "android") {
      return (
        <GoogleMaps.View
          ref={googleMapRef}
          style={{ flex: 1 }}
          cameraPosition={cameraPosition}
          markers={
            selectedMarker
              ? [
                  {
                    id: "selected-location",
                    coordinates: selectedMarker,
                    zIndex: 100,
                  },
                ]
              : []
          }
          onMapClick={handleMapClick}
          onCameraMove={handleCameraMove}
        />
      )
    }

    return (
      <AppleMaps.View
        ref={appleMapRef}
        style={{ flex: 1 }}
        cameraPosition={cameraPosition}
        markers={
          selectedMarker
            ? [
                {
                  id: "selected-location",
                  coordinates: selectedMarker,
                  systemImage: "mappin",
                },
              ]
            : []
        }
        properties={{ selectionEnabled: false }}
        onMapClick={handleMapClick}
        onCameraMove={handleCameraMove}
      />
    )
  },
)
