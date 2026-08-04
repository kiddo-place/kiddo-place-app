# kiddo.place

An invite-only Expo development build where parents can share kid-friendly
check-ins with friends.

## Local development

This app uses React Native Firebase, so use an Expo development build rather
than Expo Go.

1. Install dependencies with `pnpm install`.
2. Add the Firebase native configuration files generated for project
   `kiddoplace-53c0c`: `google-services.json` at the project root and
   `GoogleService-Info.plist` at the project root. The example files show the
   expected shape for a local-only build; real Google and Apple sign-in also
   require the OAuth client values from Firebase Console.
3. Start the Auth, Firestore, Functions, and Emulator UI services with
   `pnpm emulators`. Emulator data is restored from and saved to the local
   `emulator-data/` directory when the process exits.
4. In another terminal, seed the first local invite with
   `pnpm seed:emulators`. This creates the `KIDDO` invite code.
5. Build and run the native development client with `pnpm ios` or `pnpm android`.

The default emulator host is `127.0.0.1` for iOS Simulator and `10.0.2.2` for
Android Emulator. For a physical device, set
`EXPO_PUBLIC_FIREBASE_EMULATOR_HOST` to the computer's LAN address before
starting Expo. Set `EXPO_PUBLIC_USE_FIREBASE_EMULATORS=false` for a production
Firebase project.

## Firebase configuration

The app connects through these React Native Firebase emulator APIs in
`src/lib/firebase.ts`:

- Auth: `connectAuthEmulator`
- Firestore: `connectFirestoreEmulator`
- Functions: `connectFunctionsEmulator`

Google sign-in uses `react-native-nitro-google-signin` and needs
`EXPO_PUBLIC_FIREBASE_WEB_CLIENT_ID` plus the native Firebase OAuth setup. Apple
sign-in is provided by `expo-apple-authentication` and is available on iOS.
Phone sign-in uses the native RNFirebase SMS flow.

Nearby place discovery uses the authenticated `searchPlaces` callable Function,
which calls Google Places API (New) from the server. The function needs a
`GOOGLE_PLACES_API_KEY` secret restricted to Places API (New). For local
Functions emulation, put `GOOGLE_PLACES_API_KEY=...` in
`functions/.secret.local`. Do not commit that file. If Functions are deployed
later, configure the same value with `firebase functions:secrets:set`. The app's
`EXPO_PUBLIC_GOOGLE_MAPS_API_KEY` is only used by `expo-maps` for the Android map
renderer and should remain restricted to the native app identifiers.

## Data model

See [DATA-MODEL.md](./DATA-MODEL.md) for the denormalized feed model and the
read/write strategy. Firestore rules are in `firestore.rules`; all mutations
are performed by callable Functions.
