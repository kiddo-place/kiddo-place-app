# Maps

The app uses Mapbox on both iOS and Android through `@rnmapbox/maps`. The
public access token is read from the `appConfig/mapbox` Firestore document's
`accessToken` field. Only signed-in users can read this document; writes remain
disabled in Firestore rules.
