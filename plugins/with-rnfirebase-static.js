const fs = require("node:fs")
const path = require("node:path")

const {
  AndroidConfig,
  withAndroidManifest,
  withDangerousMod,
} = require("@expo/config-plugins")

const notificationColorMetadataName =
  "com.google.firebase.messaging.default_notification_color"

module.exports = function withRnFirebaseStatic(config) {
  config = withAndroidManifest(config, (modConfig) => {
    const manifest = modConfig.modResults.manifest
    const application = AndroidConfig.Manifest.getMainApplicationOrThrow(
      modConfig.modResults,
    )
    const metadata = application["meta-data"] ?? []
    const notificationColorMetadata = metadata.find(
      (entry) => entry.$?.["android:name"] === notificationColorMetadataName,
    )

    manifest.$ = {
      ...manifest.$,
      "xmlns:tools": "http://schemas.android.com/tools",
    }

    if (notificationColorMetadata) {
      notificationColorMetadata.$["tools:replace"] = "android:resource"
    } else {
      metadata.push({
        $: {
          "android:name": notificationColorMetadataName,
          "android:resource": "@color/notification_icon_color",
          "tools:replace": "android:resource",
        },
      })
      application["meta-data"] = metadata
    }

    return modConfig
  })

  return withDangerousMod(config, [
    "ios",
    async (modConfig) => {
      const podfilePath = path.join(
        modConfig.modRequest.platformProjectRoot,
        "Podfile",
      )
      let podfile = fs.readFileSync(podfilePath, "utf8")

      if (!podfile.includes("$RNFirebaseDisableSPM = true")) {
        podfile = podfile.replace(
          "prepare_react_native_project!",
          "$RNFirebaseDisableSPM = true\nprepare_react_native_project!",
        )
        fs.writeFileSync(podfilePath, podfile)
      }

      return modConfig
    },
  ])
}
