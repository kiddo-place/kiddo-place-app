# How to release

We're using Expo's build service to build the app. https://expo.dev/accounts/synpro/projects/kiddoplace

This is basically CI/CD for Expo + React Native. You can also build a production release of the apps locally, but the build service guarantees repeatable builds and no missing local dependencies.

## Release an app OTA update

This build a new version of the app's **JavaScript bundle**. The app checks for the latest bundle on start, downloads the new bundle and shows a banner to the user to restart the app. This makes it possible to release updates without building a new native app bundle.

OTA updates work when only JavaScript was changed, not when native code was changed (e.g. no native settings or packages). According to store guidelines, OTA updates should not include any major new functionality, because it would circumvent the store review process.

```sh
pnpm deploy:app:ota
```

### Build a new native app bundle

Builds a new native and signed production bundle, ready for submission to stores. Building can take a long time (30mins or more).

**Important:** Bump `version` in `app.config.ts` when publishing a new user-facing version. This is especially important for OTA updates. OTA updates are scoped to the visible app version (e.g. `1.0.0`). An OTA update for `1.0.1` will not be loaded for apps running version `1.0.0`. If you don't bump the version properly, the app will download an OTA update that might be incompatible with the native dependencies in the app. (For example, when a native package was installed, the JavaScript code would reference this native package, and old apps would break.) Luckily Expo doesn't use an OTA update if the app would otherwise crash, and falls back to the embedded version.

To build a new version using expo's remote build machines:

```sh
pnpm deploy:app:build
```

Or to build a new version locally:

```sh
APP_VARIANT=production pnpm expo prebuild --clean
pnpm deploy:app:build-local
```

### Submit a build to stores

Uploads the built app bundle to Play Store / App Store. This does not yet submit it to review. Releasing it is managed in the Play Store / App Store consoles themselves.

```sh
pnpm deploy:app:submit
```

### Deploy firebase firestore

Deploys stuff like firestore rules and indexes.

```sh
pnpm deploy:firestore
```

### Deploy firebase cloud functions

Deploys cloud functions.

```sh
pnpm deploy:functions
```
