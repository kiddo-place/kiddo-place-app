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

const bodySchema = v.object({
  query: v.pipe(v.string(), v.trim()),
  latitude: v.pipe(v.number(), v.toMinValue(-90), v.toMaxValue(90)),
  longitude: v.pipe(v.number(), v.toMinValue(-180), v.toMaxValue(180)),
})

export const searchPlaces = onCall(
  { secrets: [GOOGLE_PLACES_API_KEY] },
  async (request) => {
    requireAuth(request)
    const body = validateBody(request, bodySchema)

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
