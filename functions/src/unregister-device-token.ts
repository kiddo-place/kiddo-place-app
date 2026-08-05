import { onCall } from "firebase-functions/v2/https"
import * as v from "valibot"

import { requireAuth } from "./lib/auth"
import { validateBody } from "./lib/body"
import { db } from "./lib/db"
import { notificationTokenId } from "./lib/notifications"

const unregisterDeviceTokenSchema = v.object({
  token: v.pipe(v.string(), v.trim(), v.minLength(1), v.maxLength(4096)),
})

export const unregisterDeviceToken = onCall(async (request) => {
  requireAuth(request)
  const { token } = validateBody(request, unregisterDeviceTokenSchema)

  await db
    .collection("users")
    .doc(request.auth.uid)
    .collection("notificationTokens")
    .doc(notificationTokenId(token))
    .delete()

  return { unregistered: true }
})
