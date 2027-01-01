/** What a trial ticket changes: one of these lines, and nothing else. `.maestro` does not check their text. */
export const VERSION_NAME = "1.0.0";
export const WELCOME = "Bonjour, cette app sert aux essais.";
export const ACCENT = "#1d4ed8";

/** Says which publication a capture shows. The CI sets it; Expo writes it in the JavaScript. */
export const PUBLICATION = process.env.EXPO_PUBLIC_PUBLICATION ?? "locale";
