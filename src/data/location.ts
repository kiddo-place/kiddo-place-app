import { queryOptions, useQuery } from "@tanstack/react-query"
import * as Location from "expo-location"
import { useIsFocused } from "expo-router"

const locationQueryOptions = () =>
  queryOptions({
    queryKey: ["location", "current"],
    queryFn: async () => {
      const granted = await requestLocationPermission()
      if (!granted) {
        return { permissionGranted: false, location: null } as const
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      })

      return { location, permissionGranted: true } as const
    },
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

  return useQuery({
    ...locationQueryOptions(),
    ...queryOpts,
    enabled: shouldLoadLocation,
  })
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
