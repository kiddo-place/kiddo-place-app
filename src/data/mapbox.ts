import Mapbox from "@rnmapbox/maps"
import { queryOptions, useQuery } from "@tanstack/react-query"

import { api } from "@/lib/api"
import { ApiRemoteConfig } from "@/lib/models"

import { useSession } from "./session"

async function getMapboxToken() {
  const response = await api
    .get("remote_config/mapbox-api-token")
    .json<ApiRemoteConfig>()

  return response
}

const mapboxTokenQueryOptions = () =>
  queryOptions({
    queryKey: ["app-config", "mapbox"],
    queryFn: async () => {
      const config = await getMapboxToken()
      // if (typeof config.value !== "string" || !config.value.trim()) {
      //   throw new Error("Mapbox access token is missing")
      // }

      const token = config.value.token.trim()
      await Mapbox.setAccessToken(token)
      return token
    },
    staleTime: 15 * 60_000,
  })

export function useMapboxAccessToken() {
  const sessionQuery = useSession()
  const user = sessionQuery?.data?.user

  const query = useQuery({
    ...mapboxTokenQueryOptions(),
    enabled: !!user,
  })

  return query
}
