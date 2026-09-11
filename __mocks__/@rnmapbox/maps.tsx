import { View } from "react-native"

const MapView = ({ children }: { children?: React.ReactNode }) => (
  <View testID="map-view">{children}</View>
)
const Camera = ({ children }: { children?: React.ReactNode }) => (
  <View>{children}</View>
)
const UserLocation = ({ children }: { children?: React.ReactNode }) => (
  <View>{children}</View>
)
const ShapeSource = ({ children }: { children?: React.ReactNode }) => (
  <View>{children}</View>
)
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
