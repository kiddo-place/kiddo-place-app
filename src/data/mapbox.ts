import { doc, getDoc } from "@react-native-firebase/firestore"
import Mapbox from "@rnmapbox/maps"
import { queryOptions, useQuery } from "@tanstack/react-query"
import { useEffect } from "react"

import { firebaseFirestore } from "@/lib/firebase"
import { useAuth } from "@/providers/auth-provider"

const mapboxTokenQueryOptions = () =>
  queryOptions({
    queryKey: ["app-config", "mapbox"],
    queryFn: async () => {
      const snapshot = await getDoc(
        doc(firebaseFirestore, "appConfig", "mapbox"),
      )
      const accessToken = snapshot.data()?.accessToken
      if (typeof accessToken !== "string" || !accessToken.trim()) {
        throw new Error("Mapbox access token is missing")
      }

      const token = accessToken.trim()
      await Mapbox.setAccessToken(token)
      console.log({ token })
      return token
    },
    staleTime: 15 * 60_000,
  })

export function useMapboxAccessToken() {
  const { firebaseUser } = useAuth()
  const query = useQuery({
    ...mapboxTokenQueryOptions(),
    enabled: !!firebaseUser,
  })

  useEffect(() => {
    if (!query.data) return
    void Mapbox.setAccessToken(query.data)
  }, [query.data])

  return query
}
