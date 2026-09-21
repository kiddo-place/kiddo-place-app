export const reverseGeocodeAsync = jest.fn().mockResolvedValue([
  {
    city: null,
    district: null,
    streetNumber: null,
    street: null,
    region: null,
    subregion: null,
    country: null,
    postalCode: null,
    name: null,
    isoCountryCode: null,
    timezone: null,
    formattedAddress: null,
  },
])

export const getForegroundPermissionsAsync = jest.fn().mockResolvedValue({
  status: "granted",
  granted: true,
})

export const requestForegroundPermissionsAsync = jest.fn().mockResolvedValue({
  status: "granted",
  granted: true,
})

export const getCurrentPositionAsync = jest.fn().mockResolvedValue({
  coords: { latitude: 51, longitude: 7 },
  timestamp: new Date().getTime(),
})

export const Accuracy = {
  Lowest: 1,
  Low: 2,
  Balanced: 3,
  High: 4,
  Highest: 5,
  BestForNavigation: 6,
}
