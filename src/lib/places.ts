import GooglePlacesSDK, {
  PLACE_FIELDS,
  type PlacePrediction,
} from "react-native-google-places-sdk"

import type { Place } from "./types"

const apiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ?? ""
let initialized = false

const fallbackLocations: Place[] = [
  {
    id: "demo-playground",
    name: "Central Playground",
    address: "Nearby playground",
    latitude: 52.52,
    longitude: 13.405,
  },
  {
    id: "demo-park",
    name: "Riverside Park",
    address: "Nearby park",
    latitude: 52.515,
    longitude: 13.39,
  },
  {
    id: "demo-library",
    name: "Kids Corner Library",
    address: "Nearby library",
    latitude: 52.525,
    longitude: 13.415,
  },
]

function fallbackForLocation(latitude?: number, longitude?: number) {
  if (typeof latitude !== "number" || typeof longitude !== "number") {
    return fallbackLocations
  }
  return fallbackLocations.map((location) => ({
    ...location,
    latitude,
    longitude,
  }))
}

export async function getNearbyPlaces(latitude?: number, longitude?: number) {
  if (
    !apiKey ||
    typeof latitude !== "number" ||
    typeof longitude !== "number"
  ) {
    return fallbackForLocation(latitude, longitude)
  }

  if (!initialized) {
    GooglePlacesSDK.initialize(apiKey)
    initialized = true
  }

  const delta = 0.05
  const filters = {
    origin: { latitude, longitude },
    locationBias: {
      northEast: { latitude: latitude + delta, longitude: longitude + delta },
      southWest: { latitude: latitude - delta, longitude: longitude - delta },
    },
  }

  try {
    const predictions = await Promise.all(
      ["playground", "park", "library"].map((term) =>
        GooglePlacesSDK.fetchPredictions(term, filters),
      ),
    )
    const uniquePredictions = new Map<string, PlacePrediction>()
    predictions.flat().forEach((prediction) => {
      if (!uniquePredictions.has(prediction.placeID)) {
        uniquePredictions.set(prediction.placeID, prediction)
      }
    })

    const places = await Promise.all(
      Array.from(uniquePredictions.values())
        .sort((left, right) => left.distanceMeters - right.distanceMeters)
        .slice(0, 10)
        .map((prediction) =>
          GooglePlacesSDK.fetchPlaceByID(prediction.placeID, [
            PLACE_FIELDS.NAME,
            PLACE_FIELDS.PLACE_ID,
            PLACE_FIELDS.COORDINATE,
            PLACE_FIELDS.FORMATTED_ADDRESS,
          ]),
        ),
    )

    const result = places
      .filter((place) => place.name && place.coordinate)
      .map((place) => ({
        id: place.placeID ?? place.name ?? "nearby-place",
        name: place.name ?? "Nearby place",
        address: place.formattedAddress ?? "Nearby",
        latitude: place.coordinate?.latitude ?? latitude,
        longitude: place.coordinate?.longitude ?? longitude,
      }))
    return result.length ? result : fallbackForLocation(latitude, longitude)
  } catch {
    return fallbackForLocation(latitude, longitude)
  }
}
