# Production Auth TODO

This app uses React Native Firebase Auth with native Google and Apple sign-in.
Production builds must use the production Firebase project and real native
configuration files. Expo Go is not supported.

## Project And Build Configuration

- [ ] Confirm the production Firebase project. The current project ID is
      `kiddoplace-53c0c`.
- [ ] Confirm the production app identifiers remain `place.kiddo.app` for both
      the iOS bundle ID and Android package name.
- [ ] Set `EXPO_PUBLIC_FIREBASE_WEB_CLIENT_ID` in the EAS production
      environment. This must be the Google **Web application** OAuth client ID.
- [ ] Set `EXPO_PUBLIC_USE_FIREBASE_EMULATORS=false` for any production-like
      development build. Release builds never connect to emulators because
      `__DEV__` is false.
- [ ] Provision production `google-services.json` and
      `GoogleService-Info.plist` for EAS builds. Both files are gitignored, so
      confirm they are available to the remote build, for example through EAS
      file environment variables and `app.config.js`.
- [ ] Do not allow a production build to use
      `google-services.json.example` or `GoogleService-Info.plist.example`.
      `app.config.js` currently falls back to those files when the real files
      are absent.
- [ ] Rebuild the development, preview, and production clients after changing
      native configuration. These auth libraries do not work in Expo Go.
- [ ] Confirm the EAS production build uses the expected signing credentials
      and that the final app identifiers match the OAuth registrations.

## Google Sign-In

- [ ] Enable Google under Firebase Console > Authentication > Sign-in method.
- [ ] Configure and publish the production Google OAuth consent screen, or add
      the required production accounts as test users while it remains testing.
- [ ] Create or verify the Google Web OAuth client used by
      `EXPO_PUBLIC_FIREBASE_WEB_CLIENT_ID`.
- [ ] Create or verify an Android OAuth client for package
      `place.kiddo.app`.
- [ ] Add the SHA-1 certificate fingerprints for every distribution path:
      the EAS Android keystore and the Google Play App Signing certificate.
      Add the SHA-256 fingerprints too wherever Google Cloud requests them.
- [ ] Download the production `google-services.json` after the Android OAuth
      client and fingerprints are configured.
- [ ] Create or verify an iOS OAuth client for bundle ID `place.kiddo.app`.
- [ ] Download the production `GoogleService-Info.plist` and verify that it
      contains the iOS client ID, `REVERSED_CLIENT_ID`, and the correct bundle
      ID.
- [ ] Confirm the `react-native-nitro-google-signin` config plugin remains in
      `app.json`. It applies the Google Services configuration and iOS reversed
      client ID URL scheme during the native auth build. The app uses a custom
      branded button that forwards to the existing Firebase flow.
- [ ] Keep the current Firebase flow: the page obtains the Google ID token,
      creates a `GoogleAuthProvider` credential, and calls
      `signInWithCredential`.
- [ ] Do not rely on `EXPO_PUBLIC_FIREBASE_IOS_CLIENT_ID` or
      `EXPO_PUBLIC_FIREBASE_ANDROID_CLIENT_ID` unless the app code is changed
      to read them. The current native setup uses the service files and the
      explicit web client ID.

## Sign in with Apple

- [ ] In Apple Developer, enable Sign in with Apple for the App ID
      `place.kiddo.app`.
- [ ] Create a Sign in with Apple **Services ID** and associate it with the
      `place.kiddo.app` App ID.
- [ ] Register this Firebase return URL on the Services ID:
      `https://kiddoplace-53c0c.firebaseapp.com/__/auth/handler`
- [ ] Create a Sign in with Apple private key with the Sign in with Apple
      capability. Record the Apple Team ID and key ID, and securely retain the
      downloaded `.p8` file.
- [ ] In Firebase Console > Authentication > Sign-in method, enable Apple and
      configure the Services ID, Apple Team ID, key ID, and private key.
- [ ] Never commit the Apple `.p8` file or put its contents in an
      `EXPO_PUBLIC_*` variable.
- [ ] Configure Apple’s private email relay if Firebase will send emails to
      users who choose Hide My Email. Register the Firebase sender address or
      the custom email-template domain with Apple.
- [ ] Keep `ios.usesAppleSignIn: true` and the `expo-apple-authentication`
      plugin in `app.json`. The plugin adds the Apple Sign In entitlement; the
      app uses a custom branded button that forwards to the existing Firebase
      flow.
- [ ] Test the production Apple flow with a physical iOS device. Test both a
      normal email and Hide My Email.
- [ ] Test first authorization separately from subsequent authorization. Apple
      only returns the name and requested profile data on the first
      authorization, and the app passes the full name into the Firebase
      credential at that point.

## Release Verification

- [ ] Verify Google and Apple are enabled in the same Firebase project used by
      the release build.
- [ ] Sign in, sign out, relaunch, and sign in again with both providers.
- [ ] Verify the same provider returns the same Firebase user after relaunch.
- [ ] Verify Google works in an Android build signed with the release
      certificate, not only a debug build.
- [ ] Verify Google works in the iOS release build with the production URL
      scheme.
- [ ] Verify Apple works after revoking the app under Apple Account settings
      and authorizing again.
- [ ] Confirm the release build does not connect to Firebase emulators and that
      the production Firebase Auth provider configuration is live before App
      Review.
