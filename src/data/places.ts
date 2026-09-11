import { keepPreviousData, queryOptions, useQuery } from "@tanstack/react-query"

import { api } from "@/lib/api"
import { ApiPlace } from "@/lib/models"
import { useDebouncedValue } from "@/lib/useDebounceValue"

export type PlacesViewport = {
  center: { latitude: number; longitude: number }
  latitudeDelta: number
  longitudeDelta: number
}

const placesQueryOptions = (viewport?: PlacesViewport | null) =>
  queryOptions({
    queryKey: ["places", viewport],
    queryFn: () => (viewport ? getPlacesInViewport(viewport) : []),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  })

export function usePlaces(viewport?: PlacesViewport | null) {
  const debouncedViewport = useDebouncedValue(viewport, 350)

  return useQuery({
    ...placesQueryOptions(debouncedViewport),
    enabled: !!debouncedViewport,
  })
}

async function getPlacesInViewport(viewport: PlacesViewport) {
  const radiusMeters = viewportRadiusMeters(viewport)
  const response = await api
    .get("places", {
      searchParams: {
        latitude: String(viewport.center.latitude),
        longitude: String(viewport.center.longitude),
        radius_meters: String(Math.ceil(radiusMeters)),
      },
    })
    .json<ApiPlace[]>()

  return response
}

function viewportRadiusMeters(viewport: PlacesViewport) {
  const latitudeRadius = Math.abs(viewport.latitudeDelta) * 111_320 * 0.5
  const longitudeRadius =
    Math.abs(viewport.longitudeDelta) *
    111_320 *
    Math.cos((viewport.center.latitude * Math.PI) / 180) *
    0.5

  return Math.max(
    250,
    Math.sqrt(latitudeRadius ** 2 + longitudeRadius ** 2) * 1.35,
  )
}

// function _distanceBetweenMeters(
//   latitudeA: number,
//   longitudeA: number,
//   latitudeB: number,
//   longitudeB: number,
// ) {
//   const earthRadiusMeters = 6_371_000
//   const latitudeDelta = degreesToRadians(latitudeB - latitudeA)
//   const longitudeDelta = degreesToRadians(longitudeB - longitudeA)
//   const latitudeARadians = degreesToRadians(latitudeA)
//   const latitudeBRadians = degreesToRadians(latitudeB)
//   const haversine =
//     Math.sin(latitudeDelta / 2) ** 2 +
//     Math.cos(latitudeARadians) *
//       Math.cos(latitudeBRadians) *
//       Math.sin(longitudeDelta / 2) ** 2

//   return 2 * earthRadiusMeters * Math.asin(Math.sqrt(haversine))
// }

// function degreesToRadians(value: number) {
//   return (value * Math.PI) / 180
// }
