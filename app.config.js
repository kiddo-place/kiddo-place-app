const fs = require("node:fs")

const baseConfig = require("./app.json")

function serviceFile(actualFile, exampleFile) {
  return fs.existsSync(actualFile) ? actualFile : exampleFile
}

module.exports = {
  ...baseConfig,
  expo: {
    ...baseConfig.expo,
    ios: {
      ...baseConfig.expo.ios,
      googleServicesFile: serviceFile(
        "./GoogleService-Info.plist",
        "./GoogleService-Info.plist.example",
      ),
    },
    android: {
      ...baseConfig.expo.android,
      googleServicesFile: serviceFile(
        "./google-services.json",
        "./google-services.json.example",
      ),
      config: {
        ...baseConfig.expo.android.config,
        googleMaps: {
          apiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ?? "",
        },
      },
    },
  },
}
