import { CallableRequest, HttpsError } from "firebase-functions/v2/https"

type AuthenticatedRequest<T = unknown> = CallableRequest<T> & {
  auth: NonNullable<CallableRequest<T>["auth"]>
}

export function requireAuth(
  request: CallableRequest<unknown>,
): asserts request is AuthenticatedRequest {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "You must be signed in.")
  }
}
