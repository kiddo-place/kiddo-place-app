import { storeTokenResponse } from "@/lib/auth"

export async function authenticate() {
  await storeTokenResponse({
    accessToken: "access-token",
    refreshToken: "refresh-token",
    expiresIn: 3_600,
    refreshTokenExpiresIn: 86_400,
    tokenType: "Bearer",
  })
}
