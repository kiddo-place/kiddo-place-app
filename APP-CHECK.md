# Firebase App Check

The app uses App Check for the deployed `searchPlaces` callable. Local
Functions emulator requests do not require App Check.

## Firebase Console

Register both Firebase apps in App Check:

- iOS bundle ID: `place.kiddo.app`, using App Attest with DeviceCheck fallback
- Android package: `place.kiddo.app`, using Play Integrity

Enable enforcement for the Functions resource after valid tokens are visible in
the App Check metrics.

## Development

Development builds use the App Check debug provider. Register the debug token
shown by the native logs in Firebase Console, then provide it when starting or
building the app:

```sh
EXPO_PUBLIC_FIREBASE_APP_CHECK_DEBUG_TOKEN="..." pnpm start
```

Expo Go is not supported for this integration. Use the Expo development client
or another native build.

## Release

Release builds automatically use Play Integrity on Android and App Attest with
DeviceCheck fallback on iOS. The native apps must be registered with those
providers before Functions App Check enforcement is enabled.
