export const isAvailableAsync = jest.fn(() => Promise.resolve(true))
export const signInAsync = jest.fn(() =>
  Promise.resolve({
    identityToken: "apple-id-token",
    fullName: {
      givenName: "Apple",
      familyName: "User",
    },
  }),
)

export const AppleAuthenticationScope = {
  FULL_NAME: 0,
  EMAIL: 1,
}
