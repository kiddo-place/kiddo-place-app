# kiddo.place

An app that makes it easier to parents to plan playdates for their kids.

See the `docs/` directory for additional docs, reminders, random stuff.

## Getting started

### Setup

This is an expo React Native app. It uses Firebase, with Firebase's local emulator.

You need:

- A new version of Node.js
- pnpm (you can install it by running `corepack enable` in the current dir)
- Xcode for iOS development and iOS Simulators
- Android SDKs for Android development and Android emulators

Setup:

```
pnpm install
```

Duplicate `.env.example` to `.env`.

Then put the `google-services.json` and `GoogleService-Info.plist` into the `config/development` dir.
Instructions to obtain them are in the `config/` directory.

### Local development

Start the firebase emulator. Run it in a separate tab, background, or whatever you fancy:

```
pnpm emulators
```

To seed some data initially into the database, run:

```
pnpm seed:emulators
```

Then you can run the native development client. I'd recommend to start the expo dev server in a separate shell:

```
pnpm start
```

And finally, install the app on a simulator/emulator/device.
You only need to run this the first time, or when native dependencies have changes.
You usually notice that native dependencies have changes because the app and dev server logs shows an error.

```
pnpm ios
pnpm android
```

### Running on a real android device

You can run the development build on a real device. Your device needs to be able
to reach the firebase emulators. You can do this by forwarding the ports to your machine:

```sh
adb reverse tcp:8081 tcp:8081
adb reverse tcp:9099 tcp:9099
adb reverse tcp:8080 tcp:8080
adb reverse tcp:5001 tcp:5001
```

## Releasing

### Release an app OTA update

Build a new version of the app's JavaScript bundle. The app checks for the latest bundle on start and downloads the new bundle. This makes it possible to release updates without building a new native app bundle.

OTA updates work when only JavaScript was changed, no native code was changed (e.g. no native settings or packages). According to store guidelines, OTA updates should not include any major new functionality, because it would circumvent the store review process.

```sh
pnpm deploy:app:ota
```

### Build a new native app bundle

Builds a new native and signed production bundle, ready for submission to stores. Building can take a long time (30mins or more).

To build a new version using expo's remote build machines:

```sh
pnpm deploy:app:build
```

Or to build a new version locally:

```sh
pnpm expo prebuild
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

## Notes

- [docs/architecture.md](./docs/architecture.md)
- [docs/code-guidelines.md](./docs/code-guidelines.md)
- [docs/decision-log.md](./docs/decision-log.md)
