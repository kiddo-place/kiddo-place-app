import { keepPreviousData, queryOptions, useQuery } from "@tanstack/react-query"
import { useIsFocused } from "expo-router"

import { getNearbyPlaces, searchPlaces } from "@/lib/places"
import { Place } from "@/lib/types"
import { useDebouncedValue } from "@/lib/useDebounceValue"

type Coordinates = { latitude: number; longitude: number }

const placesQueryOptions = (searchQuery?: string, coordinates?: Coordinates) =>
  queryOptions({
    queryKey: ["places", searchQuery, coordinates],
    queryFn: async () => {
      if (!coordinates) return Promise.resolve<Place[]>([])

      return searchQuery
        ? searchPlaces(searchQuery, coordinates.latitude, coordinates.longitude)
        : getNearbyPlaces(coordinates.latitude, coordinates.longitude)
    },
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  })

type UsePlacesOptions = Omit<
  ReturnType<typeof placesQueryOptions>,
  "queryKey" | "queryFn"
>

export function usePlaces(
  args: { searchQuery?: string; coordinates?: Coordinates },
  opts: UsePlacesOptions = {},
) {
  const isFocused = useIsFocused()
  const debouncedSearchQuery = useDebouncedValue(args.searchQuery?.trim(), 250)

  const query = useQuery({
    ...placesQueryOptions(debouncedSearchQuery, args.coordinates),
    ...opts,
    enabled: isFocused && args.coordinates !== null && opts.enabled !== false,
  })

  return query
}
