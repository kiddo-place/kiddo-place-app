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

## Notes

### On Firebase Usage

The app uses Firebase (Auth, Firestore, Functions) because it was quick to get a prototype up and running. The denormalized data structure of Firestore is a pain and breaks my SQL-heart, but it does the job.

In the future, a nice backend (looking at you, Phoenix + Ash) would be poggers.
