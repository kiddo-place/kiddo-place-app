import * as Device from "expo-device"
import { Platform } from "react-native"

const defaultApiUrl = "http://localhost:4000"

export const apiBaseUrl = normalizeApiBaseUrl(
  process.env.EXPO_PUBLIC_API_URL ?? defaultApiUrl,
)

export function normalizeApiBaseUrl(value: string) {
  const normalized = value.replace(/\/+$/, "").replace(/\/v1$/, "")

  if (Platform.OS === "android" && !Device.isDevice) {
    return normalized.replace(/^(https?:\/\/)localhost(?=[:/]|$)/, "$110.0.2.2")
  }

  return normalized
}
