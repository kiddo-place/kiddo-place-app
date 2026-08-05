import { CallableRequest, HttpsError } from "firebase-functions/v2/https"
import * as v from "valibot"

export function validateBody<TSchema extends v.GenericSchema>(
  request: CallableRequest<unknown>,
  schema: TSchema,
) {
  const result = v.safeParse(schema, request.data)

  if (!result.success) {
    throw new HttpsError("invalid-argument", "Body data malformed")
  }

  return result.output
}
