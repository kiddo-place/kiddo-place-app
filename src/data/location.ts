import { queryOptions, useQuery } from "@tanstack/react-query"
import * as Location from "expo-location"
import { useIsFocused } from "expo-router"
import { useEffect, useState } from "react"

const locationQueryOptions = () =>
  queryOptions({
    queryKey: ["location", "current"],
    queryFn: () =>
      Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      }),
    staleTime: Infinity,
  })

type UseLocationOptions = Omit<
  ReturnType<typeof locationQueryOptions>,
  "queryKey" | "queryFn"
> & {
  loadOnFocus?: boolean
}

export function useLocation(opts: UseLocationOptions = {}) {
  const isFocused = useIsFocused()
  const { loadOnFocus = true, ...queryOpts } = opts
  const shouldLoadLocation = Boolean(
    queryOpts.enabled || (loadOnFocus && isFocused),
  )
  const [permissionGranted, setPermissionGranted] = useState<boolean | null>(
    null,
  )

  useEffect(() => {
    if (!shouldLoadLocation) return

    let cancelled = false
    void requestLocationPermission().then((granted) => {
      if (!cancelled) setPermissionGranted(granted)
    })

    return () => {
      cancelled = true
    }
  }, [shouldLoadLocation])

  const query = useQuery({
    ...locationQueryOptions(),
    ...queryOpts,
    enabled: shouldLoadLocation && permissionGranted === true,
  })

  return { ...query, permissionGranted }
}

type ReverseGeocodeCoordinates = Pick<
  Location.LocationObjectCoords,
  "latitude" | "longitude"
>

export function useReverseGeocode(
  coordinates?: ReverseGeocodeCoordinates | null,
) {
  return useQuery({
    ...reverseGeocodeQueryOptions(coordinates),
    enabled: Boolean(coordinates),
  })
}

const reverseGeocodeQueryOptions = (
  coordinates?: ReverseGeocodeCoordinates | null,
) =>
  queryOptions({
    queryKey: ["location", "reverse-geocode", coordinates],
    queryFn: async () => {
      if (!coordinates) return null
      const [address] = await Location.reverseGeocodeAsync(coordinates)
      return address ?? null
    },
    staleTime: 5 * 60_000,
  })

async function requestLocationPermission() {
  const existingPermission = await Location.getForegroundPermissionsAsync()
  if (existingPermission.status === "granted") return true

  const permission = await Location.requestForegroundPermissionsAsync()
  return permission.status === "granted"
}
