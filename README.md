# kiddo.place

An app that makes it easier to parents to plan playdates for their kids.

See the `docs/` directory for additional docs, reminders, random stuff.

## Getting started

### Setup

This is an expo React Native app.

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

Create a `.env` and set the required env vars. See `.env.example` for more info. You can use the app either against a running development API, or against prod.

Start the expo dev server:

```
pnpm start
```

Then install the app on a simulator/emulator/device.
You only need to run this the first time, or when native dependencies have changes.
You usually notice that native dependencies have changes because the app and dev server logs shows an error.

```
pnpm ios
pnpm android
```

### Clearing and refreshing the generated ios/android folders

This app uses expo's [Continuous Native Generation](https://docs.expo.dev/workflow/continuous-native-generation). This means that native iOS/Android code is generated automatically based on the app config, and doesn't need to be manually managed. The native app code is ephemeral and only generated when it's needed (e.g. during a build).

When you've installed new native libraries, changed app config, or if anything is whack and suddenly broken, it's good to do a prebuild which regenerates the native code:

```sh
pnpm expo prebuild --clean
```

### Running on a real android device

You can run the development build on a real device. Your device needs to be able
to reach the local services. You can do this by forwarding the ports to your machine:

```sh
adb reverse tcp:8081 tcp:8081
adb reverse tcp:9099 tcp:9099
adb reverse tcp:8080 tcp:8080
adb reverse tcp:5001 tcp:5001
adb reverse tcp:4000 tcp:4000
```

## [Releasing](./docs/releasing.md)

## Notes

- [docs/architecture.md](./docs/architecture.md)
- [docs/code-guidelines.md](./docs/code-guidelines.md)
- [docs/decision-log.md](./docs/decision-log.md)
