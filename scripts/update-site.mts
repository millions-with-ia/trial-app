/**
 * Makes a static site of the updates that `expo export` wrote, and checks it:
 *
 *   node scripts/update-site.mts build dist site
 *   node scripts/update-site.mts check site
 *
 * The site holds `<phone>/manifest.json`, at protocol 1 of Expo Updates, and the files that it names. Each file has the name of
 * its content: a phone that reads an older manifest never gets another file in its place.
 */
import { createHash, randomUUID } from "node:crypto";
import { cpSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { pathToFileURL } from "node:url";
import address from "../update-address.js";

export const PLATFORMS = ["ios", "android"] as const;
type Platform = (typeof PLATFORMS)[number];
type Asset = {
  hash: string;
  key: string;
  contentType: string;
  fileExtension?: string;
  url: string;
};
export type Manifest = {
  id: string;
  createdAt: string;
  runtimeVersion: string;
  launchAsset: Asset;
  assets: Asset[];
  metadata: Record<string, never>;
  extra: Record<string, never>;
};
type Exported = {
  fileMetadata: Record<Platform, { bundle: string; assets: { path: string; ext: string }[] }>;
};

const CONTENT_TYPES: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  ttf: "font/ttf",
  json: "application/json",
};
/** The mark at the start of the bytecode of Hermes. */
const HERMES = "c61fbc03c103191f";
const hashOf = (content: Buffer) => createHash("sha256").update(content).digest("base64url");
const readJson = <T,>(file: string) => JSON.parse(readFileSync(file, "utf8")) as T;

export function buildSite(
  exported: string,
  site: string,
  { origin, runtimeVersion }: { origin: string; runtimeVersion: string },
): void {
  const { fileMetadata } = readJson<Exported>(join(exported, "metadata.json"));
  const createdAt = new Date().toISOString();
  rmSync(site, { recursive: true, force: true });
  for (const platform of PLATFORMS) {
    const files = join(site, platform, "files");
    mkdirSync(files, { recursive: true });
    const publish = (path: string, extension: string) => {
      const hash = hashOf(readFileSync(join(exported, path)));
      const name = `${hash}.${extension}`;
      cpSync(join(exported, path), join(files, name));
      return { hash, url: `${origin}/${platform}/files/${name}` };
    };
    const { bundle, assets } = fileMetadata[platform];
    const launch = publish(bundle, "hbc");
    const manifest: Manifest = {
      id: randomUUID(),
      createdAt,
      runtimeVersion,
      launchAsset: {
        ...launch,
        key: `bundle-${launch.hash}`,
        contentType: "application/javascript",
      },
      // The JavaScript asks for an asset by this key, which is the name that Expo gave to the file.
      assets: assets.map(({ path, ext }) => ({
        ...publish(path, ext),
        key: basename(path),
        contentType: CONTENT_TYPES[ext] ?? "application/octet-stream",
        fileExtension: `.${ext}`,
      })),
      metadata: {},
      extra: {},
    };
    writeFileSync(join(site, platform, "manifest.json"), JSON.stringify(manifest));
  }
}

/** Everything that would make a phone, or the check of the factory, refuse this site. */
export function problemsOf(
  site: string,
  { origin, runtimeVersion }: { origin: string; runtimeVersion: string },
): string[] {
  const problems: string[] = [];
  const read = PLATFORMS.map((platform) => {
    const manifest = readJson<Manifest>(join(site, platform, "manifest.json"));
    const expect = (isRight: boolean, what: string) => {
      if (!isRight) problems.push(`${platform}: ${what}`);
    };
    expect(
      /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(manifest.id),
      "its identifier is not a UUID in lowercase",
    );
    expect(
      manifest.runtimeVersion === runtimeVersion,
      "its native version is not the one of the app",
    );
    expect(!Number.isNaN(Date.parse(manifest.createdAt)), "its date cannot be read");
    for (const asset of [manifest.launchAsset, ...manifest.assets]) {
      const start = `${origin}/${platform}/files/`;
      expect(asset.url.startsWith(start), `${asset.key} is not in its own folder`);
      expect(!/[\\/]/.test(asset.key), `${asset.key} is not the name of a file`);
      const file = join(site, platform, "files", basename(asset.url));
      if (statSync(file, { throwIfNoEntry: false }) === undefined) {
        expect(false, `the file of ${asset.key} is missing`);
        continue;
      }
      const content = readFileSync(file);
      expect(hashOf(content) === asset.hash, `the hash of ${asset.key} is wrong`);
      if (asset === manifest.launchAsset)
        expect(
          content.toString("hex", 0, 8) === HERMES,
          "its JavaScript is not the bytecode of Hermes",
        );
    }
    return manifest;
  });
  const [ios, android] = read;
  if (ios?.id === android?.id) problems.push("both phones have the same update");
  if (ios?.launchAsset.hash === android?.launchAsset.hash)
    problems.push("both phones have the same JavaScript");
  return problems;
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { getConfig } = await import("expo/config");
  const { runtimeVersion } = getConfig(process.cwd()).exp;
  if (typeof runtimeVersion !== "string") throw new Error("The app has no plain runtimeVersion");
  const settings = { origin: address.UPDATES_ORIGIN, runtimeVersion };
  const [command, ...folders] = process.argv.slice(2);
  if (command === "build" && folders[0] && folders[1]) buildSite(folders[0], folders[1], settings);
  else if (command === "check" && folders[0]) {
    const problems = problemsOf(folders[0], settings);
    for (const problem of problems) console.error(problem);
    if (problems.length > 0) process.exit(1);
    console.log("The updates of both phones are right");
  } else throw new Error("Usage: update-site.mts build <export> <site> | check <site>");
}
