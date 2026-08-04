import { queryOptions, useQuery } from "@tanstack/react-query"
import * as Location from "expo-location"
import { useIsFocused } from "expo-router"

const locationQueryOptions = () =>
  queryOptions({
    queryKey: ["location", "current"],
    queryFn: async () => {
      const permission = await Location.requestForegroundPermissionsAsync()
      if (permission.status !== "granted") return

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      })

      return position
    },
  })

type useLocationOptions = Omit<
  ReturnType<typeof locationQueryOptions>,
  "queryKey" | "queryFn"
>

export function useLocation(opts: useLocationOptions = {}) {
  const isFocused = useIsFocused()

  const query = useQuery({
    ...locationQueryOptions(),
    ...opts,
    enabled: opts.enabled || isFocused,
  })

  return query
}
