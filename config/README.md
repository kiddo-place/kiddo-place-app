# Config Files

These files are used to build the app locally. Each directory is a release variant:

- `/development`
- `/preview`
- `/production`

You most likely only need development files, for local development builds.
Other environments are usually handled by CI/CD.
However, if you need to build a non-dev release locally, put the files in the
respective directory.

## Files

### `google-services.json`

Firebase SDK file for Android, used so the app can authenticate to firebase (e.g. for notifications and Login with Google).

Download it:

1. go to the Firebase Console
2. Settings
3. General
4. Scroll down to "My Apps"
5. Click on the Android app for the release variant
6. Click the button to download the `google-service.json` file for this release variant

### `GoogleService-Info.plist`

Firebase SDK file for iOS, used so the app can authenticate to firebase (e.g. for notifications and Login with Google).

Download it:

1. go to the Firebase Console
2. Settings
3. General
4. Scroll down to "My Apps"
5. Click on the iOS app for the release variant
6. Click the button to download the `GoogleService-Info.plist` file for this release variant
