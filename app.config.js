const fs = require("node:fs")

const baseConfig = require("./app.json")

const notificationMode =
  process.env.EAS_BUILD_PROFILE &&
  process.env.EAS_BUILD_PROFILE !== "development"
    ? "production"
    : "development"

const plugins = baseConfig.expo.plugins.map((plugin) =>
  plugin === "expo-notifications"
    ? ["expo-notifications", { mode: notificationMode }]
    : plugin,
)

function serviceFile(actualFile, exampleFile) {
  return fs.existsSync(actualFile) ? actualFile : exampleFile
}

const iosGoogleServicesFile =
  process.env.GOOGLE_SERVICE_INFO_PLIST ??
  serviceFile(
    "./GoogleService-Info.plist",
    "./GoogleService-Info.plist.example",
  )
const androidGoogleServicesFile =
  process.env.GOOGLE_SERVICES_JSON ??
  serviceFile("./google-services.json", "./google-services.json.example")

module.exports = {
  ...baseConfig,
  expo: {
    ...baseConfig.expo,
    plugins,
    extra: {
      ...baseConfig.expo.extra,
      firestoreDatabaseId: process.env.FIRESTORE_DATABASE_ID,
    },
    ios: {
      ...baseConfig.expo.ios,
      googleServicesFile: iosGoogleServicesFile,
    },
    android: {
      ...baseConfig.expo.android,
      googleServicesFile: androidGoogleServicesFile,
      config: {
        ...baseConfig.expo.android.config,
        googleMaps: {
          apiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ?? "",
        },
      },
    },
  },
}
