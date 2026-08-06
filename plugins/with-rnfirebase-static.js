const fs = require("node:fs")
const path = require("node:path")

const { withDangerousMod } = require("@expo/config-plugins")

module.exports = function withRnFirebaseStatic(config) {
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
