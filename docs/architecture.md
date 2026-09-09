# Architecture

kiddo.place is a React Native App that uses Expo. It uses native builds, not Expo Go. The only targets for this app are `android` and `ios`, meaning you don't need to consider other targets e.g. when using `Platform.select()`.

The app talks to the kiddo.place JSON:API backend for domain resources. Authentication uses the backend's OAuth-style token endpoints, while JSON:API responses are denormalized with `jsona` in the data layer. Firebase is only used by the app's native installation identifier integration for push notification registration.
