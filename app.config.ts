import type { ExpoConfig } from "expo/config";
import { updateAddress } from "./update-address";

/**
 * `APP_UPDATES=off` builds a file that never looks for an update. The check of the factory builds without this variable: the
 * app then asks for the updates of its phone.
 */
const config: ExpoConfig = {
  name: "TrialApp",
  slug: "trial-app",
  version: "1.0.0",
  // To change with the native part: a new version of Expo, a new native package, or a change of this file.
  runtimeVersion: "1.0.0",
  orientation: "portrait",
  icon: "./assets/icon.png",
  userInterfaceStyle: "light",
  ios: { bundleIdentifier: "com.example.trialapp", supportsTablet: false },
  android: {
    package: "com.example.trialapp",
    adaptiveIcon: {
      backgroundColor: "#E6F4FE",
      foregroundImage: "./assets/android-icon-foreground.png",
      backgroundImage: "./assets/android-icon-background.png",
      monochromeImage: "./assets/android-icon-monochrome.png",
    },
  },
  updates: {
    enabled: process.env.APP_UPDATES !== "off",
    url: updateAddress("ios"),
    // A new opening waits for the newest update, in the place of showing the one before.
    fallbackToCacheTimeout: 15_000,
    requestHeaders: {
      "expo-channel-name": "preprod",
      // GitHub Pages lets a phone keep an answer for ten minutes: without this, a new opening could miss a new update.
      "cache-control": "no-cache",
    },
  },
  plugins: [["./plugins/with-android-update-address", { address: updateAddress("android") }]],
};

export default config;
