import { withAndroidManifest, type ConfigPlugin } from "@expo/config-plugins"

const withFcmInstallationId: ConfigPlugin = (config) =>
  withAndroidManifest(config, (config) => {
    const application = config.modResults.manifest.application?.[0]

    if (!application) return config

    application["meta-data"] ??= []

    const metadata = application["meta-data"]
    const installationIdMetadata = metadata.find(
      (item) =>
        item.$["android:name"] === "firebase_messaging_installation_id_enabled",
    )

    if (installationIdMetadata) {
      installationIdMetadata.$["android:value"] = "true"
    } else {
      metadata.push({
        $: {
          "android:name": "firebase_messaging_installation_id_enabled",
          "android:value": "true",
        },
      })
    }

    return config
  })

export default withFcmInstallationId
