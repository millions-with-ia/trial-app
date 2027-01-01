const { AndroidConfig, withAndroidManifest } = require("expo/config-plugins");

/** Expo has one `updates.url` for both phones: this gives its own address to Android. */
module.exports = (config, { address }) =>
  withAndroidManifest(config, (given) => {
    const app = AndroidConfig.Manifest.getMainApplicationOrThrow(given.modResults);
    AndroidConfig.Manifest.addMetaDataItemToMainApplication(
      app,
      "expo.modules.updates.EXPO_UPDATE_URL",
      address,
    );
    return given;
  });
