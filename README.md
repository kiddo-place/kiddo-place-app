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

Push notifications require a rebuilt development or release client; they do not
work in Expo Go. Android uses the FCM configuration in `google-services.json`.
For iOS, add an APNs authentication key or certificate to Firebase Cloud
Messaging and configure the corresponding push credentials for the EAS project.
The app registers one FCM token per signed-in device under the user's private
Firestore record. Test iOS delivery on a physical device rather than an iOS
simulator.

The default emulator host is `127.0.0.1` for iOS Simulator and `10.0.2.2` for
Android Emulator. For a physical device, set
`EXPO_PUBLIC_FIREBASE_EMULATOR_HOST` to the computer's LAN address before
starting or restarting Expo. The Firebase emulators are configured to listen on
all interfaces so that a device on the same network can reach them. Set
`EXPO_PUBLIC_USE_FIREBASE_EMULATORS=false` for a production Firebase project.

For an Android device connected over USB, use `127.0.0.1` instead and forward
the ports to the computer. The Android development build also enables
React Native Firebase's `android_bypass_emulator_url_remap` setting so that
`127.0.0.1` is not rewritten to the Android Emulator address:

```sh
adb reverse tcp:8081 tcp:8081
adb reverse tcp:9099 tcp:9099
adb reverse tcp:8080 tcp:8080
adb reverse tcp:5001 tcp:5001
```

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

Nearby Kiddo Places are read directly from Firestore for the current map
viewport. The app's `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY` is only used by
`expo-maps` for the Android map renderer. The key must have Maps SDK for
Android enabled and an Android application restriction for package
`place.kiddo.app` plus the SHA-1 certificate of the build being run. Debug and
EAS/Play builds use different certificates.

To import the Cologne playground dataset into the running Firestore emulator:

```sh
pnpm import:places -- --target=emulator --dry-run
pnpm import:places -- --target=emulator
```

The same importer can write to a real Firebase project, but requires explicit
confirmation and Firebase Admin credentials, for example through
`GOOGLE_APPLICATION_CREDENTIALS`:

```sh
GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account.json \
  pnpm import:places -- \
  --target=production \
  --project=kiddoplace-53c0c \
  --confirm-production
```

The importer upserts stable `places/nrw-koeln-{objectid}` documents in batches.

## Data model

See [DATA-MODEL.md](./DATA-MODEL.md) for the denormalized feed model and the
read/write strategy. Firestore rules are in `firestore.rules`; all mutations
are performed by callable Functions.
