import ky from "ky"

import { GOOGLE_PLACES_API_KEY } from "./config"

export type GooglePlace = {
  id: string
  displayName: { text: string }
  formattedAddress: string
  shortFormattedAddress: string
  location: { latitude: number; longitude: number }
  types: string[]
}

export async function searchGooglePlaces(opts: {
  query: string
  latitude: number
  longitude: number
}) {
  const json = await ky
    .post<{ places: GooglePlace[] }>(
      "https://places.googleapis.com/v1/places:searchText",
      {
        headers: {
          "X-Goog-Api-Key": GOOGLE_PLACES_API_KEY.value(),
          "X-Goog-FieldMask":
            "places.id,places.displayName,places.formattedAddress,places.shortFormattedAddress,places.location,places.types",
        },
        json: {
          textQuery: opts.query,
          languageCode: "de",
          regionCode: "de",
          maxResultCount: 10,
          rankPreference: "DISTANCE",
          locationRestriction: {
            rectangle: rectangleAround({
              latitude: opts.latitude,
              longitude: opts.longitude,
              radiusMeters: 1000,
            }),
          },
        },
      },
    )
    .json()

  return json.places ?? []
}

export async function nearyGooglePlaces(opts: {
  latitude: number
  longitude: number
}) {
  const json = await ky
    .post<{ places: GooglePlace[] }>(
      "https://places.googleapis.com/v1/places:searchNearby",
      {
        headers: {
          "X-Goog-Api-Key": GOOGLE_PLACES_API_KEY.value(),
          "X-Goog-FieldMask":
            "places.id,places.displayName,places.shortFormattedAddress,places.formattedAddress,places.location,places.types",
        },
        json: {
          // TODO: included/excluded types wären hier ganz gut
          // see: https://developers.google.com/maps/documentation/places/web-service/nearby-search?hl=de#fieldmask
          languageCode: "de",
          regionCode: "de",
          maxResultCount: 10,
          rankPreference: "DISTANCE",
          locationRestriction: {
            circle: {
              center: { latitude: opts.latitude, longitude: opts.longitude },
              radius: 500,
            },
          },
        },
      },
    )
    .json()

  return json.places ?? []
}

function rectangleAround({
  latitude,
  longitude,
  radiusMeters,
}: {
  latitude: number
  longitude: number
  radiusMeters: number
}) {
  const EARTH_RADIUS_METERS = 6_371_000
  const latitudeRadians = (latitude * Math.PI) / 180
  const latitudeDelta = (radiusMeters / EARTH_RADIUS_METERS) * (180 / Math.PI)
  const longitudeDelta =
    (radiusMeters / (EARTH_RADIUS_METERS * Math.cos(latitudeRadians))) *
    (180 / Math.PI)

  return {
    low: {
      latitude: latitude - latitudeDelta,
      longitude: longitude - longitudeDelta,
    },
    high: {
      latitude: latitude + latitudeDelta,
      longitude: longitude + longitudeDelta,
    },
  }
}
