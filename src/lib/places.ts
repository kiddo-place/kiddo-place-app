import { callFunction } from "./firebase"
import type { Place } from "./types"

type SearchPlacesInput = {
  query: string
  latitude: number
  longitude: number
}

type SearchPlacesOutput = {
  places: Place[]
}

export async function searchPlaces(
  query: string,
  latitude?: number,
  longitude?: number,
) {
  if (typeof latitude !== "number" || typeof longitude !== "number") {
    return []
  }

  const result = await callFunction<SearchPlacesInput, SearchPlacesOutput>(
    "searchPlaces",
    {
      query: query.trim().slice(0, 120),
      latitude,
      longitude,
    },
  )

  return result.places
}

export function getNearbyPlaces(latitude?: number, longitude?: number) {
  return searchPlaces("", latitude, longitude)
}
