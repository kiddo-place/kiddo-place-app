import { HttpsError, onCall } from "firebase-functions/v2/https"
import * as v from "valibot"

import { requireAuth } from "./lib/auth"
import { validateBody } from "./lib/body"
import { GOOGLE_PLACES_API_KEY } from "./lib/config"
import {
  GooglePlace,
  nearyGooglePlaces,
  searchGooglePlaces,
} from "./lib/google-places"
import { consumePlacesRequest } from "./lib/rate-limit"

const bodySchema = v.object({
  query: v.pipe(
    v.string(),
    v.trim(),
    v.maxLength(80),
    v.check(
      (query: string) => query.length === 0 || query.length >= 2,
      "Search query must be empty or at least 2 characters.",
    ),
  ),
  latitude: v.pipe(
    v.number(),
    v.check(
      (latitude: number) => Number.isFinite(latitude),
      "Latitude must be finite.",
    ),
    v.toMinValue(-90),
    v.toMaxValue(90),
  ),
  longitude: v.pipe(
    v.number(),
    v.check(
      (longitude: number) => Number.isFinite(longitude),
      "Longitude must be finite.",
    ),
    v.toMinValue(-180),
    v.toMaxValue(180),
  ),
})

export const searchPlaces = onCall(
  {
    secrets: [GOOGLE_PLACES_API_KEY],
    enforceAppCheck: process.env.FUNCTIONS_EMULATOR !== "true",
  },
  async (request) => {
    requireAuth(request)
    const body = validateBody(request, bodySchema)
    await consumePlacesRequest(request.auth.uid)

    const places = body.query
      ? await searchGooglePlaces({
          query: body.query,
          latitude: body.latitude,
          longitude: body.longitude,
        }).catch((error) => {
          console.error(error)
          throw new HttpsError("internal", "Places search failed")
        })
      : await nearyGooglePlaces({
          latitude: body.latitude,
          longitude: body.longitude,
        }).catch((error) => {
          console.error(error)
          throw new HttpsError("internal", "Places nearby failed")
        })

    const normalizedPlaces = places.map((place) =>
      normalizeGooglePlace(place, {
        latitude: body.latitude,
        longitude: body.longitude,
      }),
    )

    return {
      places: normalizedPlaces,
    }
  },
)

function normalizeGooglePlace(
  place: GooglePlace,
  origin: { latitude: number; longitude: number },
) {
  return {
    id: place.id,
    name: place.displayName.text,
    address: place.formattedAddress,
    shortAddress: place.shortFormattedAddress,
    latitude: place.location.latitude,
    longitude: place.location.longitude,
    distanceMeters: distanceInMeters(origin, place.location),
  }
}

function distanceInMeters(
  first: { latitude: number; longitude: number },
  second: { latitude: number; longitude: number },
) {
  const earthRadius = 6_371_000
  const latitudeDelta = ((second.latitude - first.latitude) * Math.PI) / 180
  const longitudeDelta = ((second.longitude - first.longitude) * Math.PI) / 180
  const firstLatitude = (first.latitude * Math.PI) / 180
  const secondLatitude = (second.latitude * Math.PI) / 180
  const value =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.sin(longitudeDelta / 2) ** 2 *
      Math.cos(firstLatitude) *
      Math.cos(secondLatitude)

  return Math.round(
    2 * earthRadius * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value)),
  )
}
