# Architecture

kiddo.place is a React Native App that uses Expo. It uses native builds, not Expo Go. The only targets for this app are `android` and `ios`, meaning you don't need to consider other targets e.g. when using `Platform.select()`.

For the backend, it uses firebase: firestore as database, Cloud Functions as API. If you need to learn more about the database data model, look at DATA-MODEL.md.
