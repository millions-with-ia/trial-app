import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { buildSite, type Manifest, problemsOf } from "./update-site.mts";

const settings = { origin: "https://example.com/app", runtimeVersion: "1.0.0" };

function site() {
  const folder = mkdtempSync(join(tmpdir(), "update-site-"));
  const exported = join(folder, "dist");
  mkdirSync(join(exported, "assets"), { recursive: true });
  const hermes = Buffer.from("c61fbc03c103191f", "hex");
  writeFileSync(join(exported, "ios.hbc"), Buffer.concat([hermes, Buffer.from("ios")]));
  writeFileSync(join(exported, "android.hbc"), Buffer.concat([hermes, Buffer.from("android")]));
  writeFileSync(join(exported, "assets", "0a1b"), "image");
  const assets = [{ path: "assets/0a1b", ext: "png" }];
  const fileMetadata = {
    ios: { bundle: "ios.hbc", assets },
    android: { bundle: "android.hbc", assets },
  };
  writeFileSync(join(exported, "metadata.json"), JSON.stringify({ fileMetadata }));
  const built = join(folder, "site");
  buildSite(exported, built, settings);
  const change = (phone: string, edit: (manifest: Manifest) => void) => {
    const file = join(built, phone, "manifest.json");
    const manifest = JSON.parse(readFileSync(file, "utf8")) as Manifest;
    edit(manifest);
    writeFileSync(file, JSON.stringify(manifest));
  };
  return { built, change };
}

test("the site that is built is right, and each phone has its own update", () => {
  assert.deepEqual(problemsOf(site().built, settings), []);
});

test("a manifest that a phone or the factory would refuse is told", () => {
  const { built, change } = site();
  change("ios", (manifest) => {
    manifest.launchAsset.hash = "other";
    manifest.runtimeVersion = "2.0.0";
  });
  change("android", (manifest) => {
    manifest.id = "NOT-A-UUID";
  });
  const problems = problemsOf(built, settings).join("\n");
  assert.match(problems, /ios: its native version/);
  assert.match(problems, /ios: the hash of bundle-/);
  assert.match(problems, /android: its identifier/);
});

test("the same update for both phones is told", () => {
  const { built } = site();
  writeFileSync(
    join(built, "android", "manifest.json"),
    readFileSync(join(built, "ios", "manifest.json")),
  );
  const problems = problemsOf(built, settings).join("\n");
  assert.match(problems, /both phones have the same update/);
  assert.match(problems, /android: .* is not in its own folder/);
});
