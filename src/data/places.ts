import {
  collection,
  endAt,
  getDocs,
  orderBy,
  query,
  startAt,
  where,
} from "@react-native-firebase/firestore"
import { keepPreviousData, queryOptions, useQuery } from "@tanstack/react-query"
import { distanceBetween, geohashQueryBounds } from "geofire-common"

import { firebaseFirestore } from "@/lib/firebase"
import type { Place } from "@/lib/types"
import { useDebouncedValue } from "@/lib/useDebounceValue"

export type PlacesViewport = {
  center: { latitude: number; longitude: number }
  latitudeDelta: number
  longitudeDelta: number
}

const placesQueryOptions = (viewport?: PlacesViewport) =>
  queryOptions({
    queryKey: ["places", viewport],
    queryFn: () => (viewport ? getPlacesInViewport(viewport) : []),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  })

export function usePlaces(viewport?: PlacesViewport) {
  const debouncedViewport = useDebouncedValue(viewport, 350)

  return useQuery({
    ...placesQueryOptions(debouncedViewport),
    enabled: !!debouncedViewport,
  })
}

async function getPlacesInViewport(viewport: PlacesViewport) {
  const radiusMeters = viewportRadiusMeters(viewport)
  const bounds = geohashQueryBounds(
    [viewport.center.latitude, viewport.center.longitude],
    radiusMeters,
  )
  const places = collection(firebaseFirestore, "places")
  const snapshots = await Promise.all(
    bounds.map(([start, end]) =>
      getDocs(
        query(
          places,
          where("status", "==", "published"),
          orderBy("geohash"),
          startAt(start),
          endAt(end),
        ),
      ),
    ),
  )
  const uniquePlaces = new Map<string, Place>()

  for (const snapshot of snapshots) {
    for (const document of snapshot.docs) {
      const data = document.data()
      if (
        typeof data.name !== "string" ||
        typeof data.address !== "string" ||
        typeof data.latitude !== "number" ||
        typeof data.longitude !== "number"
      ) {
        continue
      }

      const distanceMeters =
        distanceBetween(
          [viewport.center.latitude, viewport.center.longitude],
          [data.latitude, data.longitude],
        ) * 1000

      if (distanceMeters <= radiusMeters) {
        const attribution =
          typeof data.attribution === "string" ? data.attribution.trim() : ""
        uniquePlaces.set(document.id, {
          id: document.id,
          name: data.name,
          address: data.address,
          ...(attribution ? { attribution } : {}),
          latitude: data.latitude,
          longitude: data.longitude,
          distanceMeters: Math.round(distanceMeters),
        })
      }
    }
  }

  return [...uniquePlaces.values()]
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
