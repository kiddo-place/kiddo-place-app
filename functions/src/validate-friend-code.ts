import { HttpsError, onCall } from "firebase-functions/v2/https"
import * as v from "valibot"

import { requireAuth } from "./lib/auth"
import { validateBody } from "./lib/body"
import { db } from "./lib/db"

const validateFriendCodeSchema = v.object({
  code: v.pipe(v.string(), v.trim(), v.toUpperCase(), v.minLength(1)),
})

export const validateFriendCode = onCall(async (request) => {
  requireAuth(request)
  const body = validateBody(request, validateFriendCodeSchema)

  const snapshot = await db.collection("friendCodes").doc(body.code).get()
  if (!snapshot.exists) {
    throw new HttpsError("not-found", "That friend code was not found.")
  }

  return {
    valid: true,
  }
})
