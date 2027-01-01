import * as Updates from "expo-updates";

/** Where the JavaScript on the screen comes from. */
export function describeSource(): string {
  if (!Updates.isEnabled) return "Fichier de l'app, mises à jour éteintes";
  if (Updates.isEmbeddedLaunch) return "Fichier de l'app, mises à jour allumées";
  return "Mise à jour téléchargée";
}

/** Empty, and not only absent, when the updates are off. */
export const updateId = Updates.updateId || "aucun";
export const runtimeVersion = Updates.runtimeVersion || "aucune";
