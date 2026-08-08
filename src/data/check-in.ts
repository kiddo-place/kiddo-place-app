import { queryOptions, useQuery } from "@tanstack/react-query"

import { getCheckIn } from "@/lib/data"
import { useAuth } from "@/providers/auth-provider"

const checkInQueryOptions = (uid?: string, checkInId?: string) =>
  queryOptions({
    queryKey: ["check-in", uid ?? "anonymous", checkInId ?? "unknown"],
    queryFn: () => getCheckIn(uid || "", checkInId || ""),
  })

export function useCheckIn(checkInId?: string) {
  const { firebaseUser } = useAuth()
  const uid = firebaseUser?.uid

  return useQuery({
    ...checkInQueryOptions(uid, checkInId),
    enabled: Boolean(uid && checkInId),
  })
}
