import { ApiAddress } from "./models"

export function formatAddress(address: ApiAddress) {
  const street = [address.street, address.streetNumber]
    .filter(Boolean)
    .join(" ")
  const city = [address.postalCode, address.city].filter(Boolean).join(" ")
  const full = [street, city].filter(Boolean).join(", ")
  return full
}
