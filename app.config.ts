import type { ExpoConfig } from "expo/config"

type Variant = "development" | "preview" | "production"

const variant: Variant =
  (process.env.APP_VARIANT as Variant | null) ?? "development"

const bundleIdentifiers: Record<Variant, string> = {
  production: "place.kiddo.app",
  preview: "place.kiddo.app.preview",
  development: "place.kiddo.app.develop",
}
const bundleIdentifier = bundleIdentifiers[variant]

const names: Record<Variant, string> = {
  production: "kiddo.place",
  preview: "kiddo.place Preview",
  development: "kiddo.place Dev",
}
const name = names[variant]

const firestoreDatabaseIds: Record<Variant, string> = {
  production: "kiddo-place-prod",
  preview: "kiddo-place-prod",
  development: "",
}
const firestoreDatabaseId = firestoreDatabaseIds[variant]

export default (): ExpoConfig => ({
  name,
  slug: "kiddoplace",
  version: "1.0.0",
  orientation: "portrait",
  icon: "./assets/images/icon.png",
  scheme: "kiddoplace",
  userInterfaceStyle: "dark",
  platforms: ["ios", "android"],
  ios: {
    icon: "./assets/app.icon",
    bundleIdentifier,
    appleTeamId: "3X7686XH4S",
    infoPlist: {
      ITSAppUsesNonExemptEncryption: false,
    },
    googleServicesFile:
      process.env.GOOGLE_SERVICES_PLIST ??
      `./config/${variant}/GoogleService-Info.plist`,
    usesAppleSignIn: true,
  },
  android: {
    package: bundleIdentifier,
    googleServicesFile:
      process.env.GOOGLE_SERVICES_JSON ??
      `./config/${variant}/google-services.json`,
    adaptiveIcon: {
      backgroundColor: "#6FDC3D",
      foregroundImage: "./assets/images/android-icon-foreground.png",
      backgroundImage: "./assets/images/android-icon-background.png",
      monochromeImage: "./assets/images/android-icon-monochrome.png",
    },
    predictiveBackGestureEnabled: false,

    // will make it so the bottom tabs are not pushed up when keyboard opens
    softwareKeyboardLayoutMode: "pan",
  },
  plugins: [
    "@react-native-firebase/app",
    "@react-native-firebase/auth",
    "@react-native-firebase/messaging",
    [
      "expo-notifications",
      {
        icon: "./assets/images/android-notification-icon.png",
        color: "#6FDC3D",
        enableBackgroundRemoteNotifications: true,
      },
    ],
    "expo-apple-authentication",
    [
      "expo-location",
      {
        locationWhenInUsePermission:
          "kiddo.place uses your location to center the check-in map and help you choose a nearby kid-friendly place, such as a playground or cafe.",
      },
    ],
    [
      "expo-status-bar",
      {
        hidden: false,
        style: "light",
      },
    ],
    "react-native-nitro-google-signin",
    "expo-router",
    [
      "expo-splash-screen",
      {
        backgroundColor: "#0d1526",
        image: "./assets/images/splash-icon.png",
        imageWidth: 200,
      },
    ],
    [
      "expo-font",
      {
        fonts: [
          "node_modules/@expo-google-fonts/fredoka/300Light/Fredoka_300Light.ttf",
          "node_modules/@expo-google-fonts/fredoka/400Regular/Fredoka_400Regular.ttf",
          "node_modules/@expo-google-fonts/fredoka/500Medium/Fredoka_500Medium.ttf",
          "node_modules/@expo-google-fonts/fredoka/600SemiBold/Fredoka_600SemiBold.ttf",
          "node_modules/@expo-google-fonts/fredoka/700Bold/Fredoka_700Bold.ttf",
        ],
      },
    ],
    [
      "expo-build-properties",
      {
        ios: {
          useFrameworks: "static",
          forceStaticLinking: [
            "RNFBApp",
            "RNFBAuth",
            "RNFBFirestore",
            "RNFBMessaging",
            "RNFBFunctions",
          ],
        },
      },
    ],
    "@rnmapbox/maps",
    "./plugins/with-rnfirebase-static",
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
  updates: {
    url: "https://u.expo.dev/9fb796ca-ddfa-47a0-8ae5-eaa410071935",
    checkAutomatically: "NEVER",
  },
  runtimeVersion: {
    policy: "appVersion",
  },
  extra: {
    router: {},
    eas: {
      projectId: "9fb796ca-ddfa-47a0-8ae5-eaa410071935",
    },
    firestoreDatabaseId,

    // Client ID for Google Login. This is a public value, inlined for simplicity.
    // Where is this value from?
    // https://console.firebase.google.com/u/0/project/kiddoplace-53c0c/authentication/providers
    // then click on Google, Web SDK configuration
    firebaseGoogleWebClientId:
      "333479490317-irh22b8o63cqdd53f50uhebv1fb7rrl4.apps.googleusercontent.com",
  },
  owner: "synpro",
})
