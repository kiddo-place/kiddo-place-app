import { authClient, requestToken, storeTokenResponse } from "@/lib/auth"

type VerificationResponse = {
  data: {
    id: string
    status: "pending"
    expiresAt: string
  }
}

export async function requestPhoneCode(recipient: string) {
  const response = await authClient
    .post("auth/verifications", {
      headers: {
        "content-type": "application/json",
      },
      json: { recipient },
    })
    .json<VerificationResponse>()

  return response.data
}

export async function verifyPhoneCode(verificationId: string, code: string) {
  const response = await requestToken({
    grant_type: "https://api.kiddo.place/auth/grant-type/otp-verification",
    verification_id: verificationId,
    code,
  })

  await storeTokenResponse(response)
}

let pendingDisplayName: string | undefined

export async function exchangeIdentityToken(
  subjectToken: string,
  nonce: string,
  displayName?: string | null,
) {
  const response = await requestToken({
    grant_type: "urn:ietf:params:oauth:grant-type:token-exchange",
    subject_token_type: "urn:ietf:params:oauth:token-type:id_token",
    subject_token: subjectToken,
    nonce,
  })

  pendingDisplayName = displayName?.trim() || undefined
  await storeTokenResponse(response)
}

export function getPendingDisplayName() {
  return pendingDisplayName
}

export function clearPendingDisplayName() {
  pendingDisplayName = undefined
}
