import Mapbox from "@rnmapbox/maps"
import { queryOptions, useQuery } from "@tanstack/react-query"
import { useEffect } from "react"

import { api } from "@/lib/api"
import { ApiRemoteConfig } from "@/lib/models"
import { useAuth } from "@/providers/auth-provider"

async function getMapboxToken() {
  const response = await api
    .get("remove_config/mapbox-api-token")
    .json<ApiRemoteConfig>()

  return response
}

const mapboxTokenQueryOptions = () =>
  queryOptions({
    queryKey: ["app-config", "mapbox"],
    queryFn: async () => {
      const config = await getMapboxToken()
      if (typeof config.value !== "string" || !config.value.trim()) {
        throw new Error("Mapbox access token is missing")
      }

      const token = config.value.trim()
      await Mapbox.setAccessToken(token)
      return token
    },
    staleTime: 15 * 60_000,
  })

export function useMapboxAccessToken() {
  const { user } = useAuth()
  const query = useQuery({
    ...mapboxTokenQueryOptions(),
    enabled: !!user,
  })

  useEffect(() => {
    if (!query.data) return
    void Mapbox.setAccessToken(query.data)
  }, [query.data])

  return query
}
