import { createRequire } from "node:module"

const require = createRequire(import.meta.url)
const expoPreset = require("jest-expo/jest-preset")
const babelTransform = expoPreset.transform["\\.[jt]sx?$"]

const config = {
  resetMocks: true,
  restoreMocks: true,
  forceExit: true,
  preset: "jest-expo",
  setupFilesAfterEnv: ["<rootDir>/test/env.ts", "<rootDir>/test/setup.ts"],
  transform: {
    ...expoPreset.transform,
    "\\.mjs$": babelTransform,
  },
  transformIgnorePatterns: [
    "/node_modules/(?!(\\.pnpm|react-native|react-native-reanimated|react-native-worklets|@react-native|@react-native-community|expo(-[^/]+)?|@expo|@expo-google-fonts|react-navigation|@react-navigation|@sentry/react-native|native-base|standard-navigation|msw|@mswjs|@open-draft|change-case|ky|rettime|until-async)/)",
    "/node_modules/react-native-reanimated/plugin/",
    "/node_modules/@react-native/babel-preset/",
  ],
  moduleNameMapper: {
    "^msw$": "<rootDir>/node_modules/msw/lib/core/index.js",
    "^msw/node$": "<rootDir>/node_modules/msw/lib/node/index.js",
    "^react-native-reanimated$":
      "<rootDir>/node_modules/react-native-reanimated/mock.js",
  },
}

export default config
