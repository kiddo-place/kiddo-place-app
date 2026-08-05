# Push Notifications TODO

The app uses React Native Firebase Messaging for FCM transport and Expo
Notifications for permission requests, Android channel setup, and foreground
notification presentation.

## Firebase

- [ ] Use the `kiddoplace-53c0c` Firebase project for the native app and Cloud
      Functions.
- [ ] Register the Android app with package name `place.kiddo.app` in Firebase.
- [ ] Register the iOS app with bundle ID `place.kiddo.app` in Firebase.
- [ ] Download the production `google-services.json` and
      `GoogleService-Info.plist` files from Firebase and place them at the
      repository root. They are gitignored and must not be committed.
- [ ] Confirm Cloud Messaging is enabled for the Firebase project.
- [ ] Confirm the project is on the Blaze plan. Deployed Cloud Functions
      require billing to be enabled.
- [ ] Deploy the notification Functions and Firestore rules:

  ```sh
  pnpm functions:build
  firebase deploy --only functions,firestore:rules --project kiddoplace-53c0c
  ```

- [ ] Verify the deployed Functions include `registerDeviceToken`,
      `unregisterDeviceToken`, `sendFriendRequest`, and `createCheckIn`.

## Apple Push Notifications

- [ ] Enable the Push Notifications capability for the App ID
      `place.kiddo.app` in the Apple Developer portal.
- [ ] Create an APNs authentication key in the Apple Developer portal. Record
      the Apple Team ID and APNs Key ID, and keep the downloaded `.p8` file
      private.
- [ ] Upload the APNs key to Firebase Console under Project settings,
      Cloud Messaging, and the iOS app configuration.
- [ ] Ensure the EAS iOS credentials use the same Apple team and bundle ID.
      The `expo-notifications` config plugin adds the `aps-environment`
      entitlement. Development builds use the development entitlement; EAS
      preview and production builds use the production entitlement.
- [ ] Build on a physical iOS device. iOS Simulator does not provide a usable
      APNs device token for this flow.

## Android

- [ ] Confirm `google-services.json` contains the Android client for
      `place.kiddo.app`.
- [ ] Confirm the Android build uses the same Firebase project as the Cloud
      Functions.
- [ ] Launch the app once so it creates these Android channels automatically:
      `friend-requests` (Friend Requests), `friend-check-ins` (Friend
      Check-ins), and `check-in-reminders` (Your check-in reminders).
- [ ] Verify each Android channel can be enabled or disabled independently in
      the system notification settings. iOS provides app-level notification
      settings, but does not provide Android-style per-channel toggles.
- [ ] On Android 13 or later, grant the notification permission when prompted.
- [ ] Use a physical Android device or an emulator with Google Play services
      for delivery testing.

## Native Builds

- [ ] Rebuild the native app after changing notification dependencies or Expo
      config. Expo Go cannot use this setup.
- [ ] For local development builds, run `pnpm ios` or `pnpm android`.
- [ ] For EAS builds, use a profile with the correct native credentials:

  ```sh
  eas build --profile preview --platform android
  eas build --profile preview --platform ios
  ```

- [ ] Install the resulting build on a physical device and grant notification
      permission.

## Verification

- [ ] Sign in on the test device and confirm a document appears at
      `users/{uid}/notificationTokens/{sha256-token}` in Firestore. Token
      documents are private and are written through callable Functions.
- [ ] With a second account, send a friend request to the test account.
      Confirm a `New friend request` notification is received.
- [ ] With two connected accounts, check in as one account. Confirm the other
      account receives a notification containing the place and selected
      children.
- [ ] Test delivery while the recipient app is foregrounded, backgrounded, and
      terminated.
- [ ] Check Cloud Functions logs if delivery fails:

  ```sh
  firebase functions:log --project kiddoplace-53c0c
  ```

- [ ] Test token cleanup by uninstalling the app, triggering a notification,
      and confirming Firebase reports the token as unregistered. The server
      removes that stale token after the failed send.

## Local Development Limitations

- [ ] Do not use the Firebase Emulator Suite to validate actual FCM/APNs
      delivery. The emulator can exercise token registration and Firestore
      writes, but push delivery must be tested against deployed Functions and
      real Firebase Messaging credentials.
- [ ] Use a physical iOS device for APNs testing; iOS Simulator is not a valid
      end-to-end test for this integration.
