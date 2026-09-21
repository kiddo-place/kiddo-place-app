import * as RNMapbox from "@rnmapbox/maps"
import { useEffect, useImperativeHandle, useState } from "react"
import { Pressable, Text, View } from "react-native"

const MapView = ({
  children,
  onMapIdle,
  onPress,
}: {
  children?: React.ReactNode
  onMapIdle?: React.ComponentProps<typeof RNMapbox.MapView>["onMapIdle"]
  onPress?: React.ComponentProps<typeof RNMapbox.MapView>["onPress"]
}) => {
  useEffect(() => {
    onMapIdle?.({
      properties: {
        center: [7, 51],
        bounds: { ne: [6.99, 50.99], sw: [7.01, 51.01] },
      },
    } as any)
    // oxlint-disable-next-line react/exhaustive-deps
  }, [])

  return (
    <View testID="map-view">
      <Pressable
        accessibilityRole="button"
        testID="map-view-somewhere"
        onPress={() =>
          onPress?.({
            geometry: {
              type: "Point",
              coordinates: [6.99, 50.99],
            },
            properties: {
              screenPointX: 10,
              screenPointY: 10,
            },
            type: "Feature",
          })
        }
      />
      {children}
    </View>
  )
}

const Camera = ({
  children,
  defaultSettings,
  ref,
}: {
  children?: React.ReactNode
  defaultSettings?: RNMapbox.CameraStop
  ref?: React.Ref<any>
}) => {
  const [coordinates, setCoordinates] = useState<[number, number] | null>(null)

  const settings = {
    ...defaultSettings,
    coordinates: coordinates ?? defaultSettings?.centerCoordinate,
  }

  useImperativeHandle(ref, () => {
    return {
      flyTo(coords: [number, number], _duration: number) {
        setCoordinates(coords)
      },
    }
  }, [])

  return (
    <View testID="map-camera">
      <Text testID="map-camera-settings">{JSON.stringify(settings)}</Text>
      {children}
    </View>
  )
}
const UserLocation = ({
  onPress,
  onUpdate,
}: {
  onPress?: React.ComponentProps<typeof RNMapbox.UserLocation>["onPress"]
  onUpdate?: React.ComponentProps<typeof RNMapbox.UserLocation>["onUpdate"]
}) => {
  return (
    <>
      <Pressable
        accessibilityRole="button"
        testID="map-user-location"
        onPress={() => onPress?.()}
      />
      <Pressable
        testID="map-user-location-update"
        onPress={() =>
          onUpdate?.({
            coords: { latitude: 52, longitude: 8 },
            timestamp: new Date().getTime(),
          } as any)
        }
      />
    </>
  )
}
const ShapeSource = ({
  children,
  shape,
  onPress,
}: {
  children?: React.ReactNode
  shape: React.ComponentProps<typeof RNMapbox.ShapeSource>["shape"]
  onPress?: React.ComponentProps<typeof RNMapbox.ShapeSource>["onPress"]
}) => {
  const featureShape =
    shape && "type" in shape && shape.type === "Feature" && shape
  const featureCollectionShape =
    shape && "type" in shape && shape.type === "FeatureCollection" && shape

  return (
    <View>
      {featureShape && (
        <Text
          testID="map-pin"
          onPress={() => {
            onPress?.({
              features: [featureShape],
              coordinates: (featureShape?.geometry as any)?.coordinates,
            } as any)
          }}
        >
          {JSON.stringify(featureShape)}
        </Text>
      )}
      {featureCollectionShape &&
        featureCollectionShape.features.map((feature, i) => (
          <Text
            testID="map-pin"
            key={i}
            onPress={() => {
              onPress?.({
                features: [feature],
                coordinates: (feature?.geometry as any)?.coordinates,
              } as any)
            }}
          >
            {JSON.stringify(feature)}
          </Text>
        ))}
      {children}
    </View>
  )
}
const SymbolLayer = ({ children }: { children?: React.ReactNode }) => (
  <View>{children}</View>
)
const CircleLayer = ({ children }: { children?: React.ReactNode }) => (
  <View>{children}</View>
)
const setAccessToken = () => Promise.resolve()

const StyleURL = {
  SatelliteStreet: "mapbox://styles/mapbox/satellite-streets-v11",
}

export default {
  MapView,
  Camera,
  UserLocation,
  ShapeSource,
  SymbolLayer,
  CircleLayer,
  setAccessToken,
  StyleURL,
}
