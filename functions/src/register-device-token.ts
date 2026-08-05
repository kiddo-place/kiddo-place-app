import { FieldValue } from "firebase-admin/firestore"
import { onCall } from "firebase-functions/v2/https"
import * as v from "valibot"

import { requireAuth } from "./lib/auth"
import { validateBody } from "./lib/body"
import { db } from "./lib/db"
import { notificationTokenId } from "./lib/notifications"

const registerDeviceTokenSchema = v.object({
  token: v.pipe(v.string(), v.trim(), v.minLength(1), v.maxLength(4096)),
  platform: v.picklist(["ios", "android"]),
})

export const registerDeviceToken = onCall(async (request) => {
  requireAuth(request)
  const { token, platform } = validateBody(request, registerDeviceTokenSchema)

  await db
    .collection("users")
    .doc(request.auth.uid)
    .collection("notificationTokens")
    .doc(notificationTokenId(token))
    .set({
      token,
      platform,
      updatedAt: FieldValue.serverTimestamp(),
    })

  return { registered: true }
})
