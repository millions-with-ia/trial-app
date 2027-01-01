// JavaScript, and not TypeScript: the configuration of Expo cannot import another TypeScript file.

/** Where the updates are published: the GitHub Pages site of this repository. Replaced by the local trial alone. */
const UPDATES_ORIGIN = process.env.UPDATES_ORIGIN ?? "https://millions-with-ia.github.io/trial-app";

/**
 * One address for each phone: a static host does not read the `expo-platform` header of the request.
 * @param {"ios" | "android"} platform
 */
const updateAddress = (platform) => `${UPDATES_ORIGIN}/${platform}/manifest.json`;

module.exports = { UPDATES_ORIGIN, updateAddress };
