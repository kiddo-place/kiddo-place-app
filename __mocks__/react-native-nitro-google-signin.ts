export const GoogleOneTapSignIn = {
  configure: jest.fn(() => {}),
  checkPlayServices: jest.fn(() => Promise.resolve()),
  signIn: jest.fn(() =>
    Promise.resolve({
      data: {
        idToken: "google-id-token",
        user: {
          name: "Google User",
        },
      },
    }),
  ),
}

export const isNoSavedCredentialFoundResponse = jest.fn(() => false)
export const isSuccessResponse = jest.fn(() => true)
