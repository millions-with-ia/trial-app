/**
 * Serves a folder on this computer as GitHub Pages does, for a local trial of the updates:
 *
 *   node scripts/serve-like-pages.mts site 4610
 *
 * What matters is what a static host does not do: no header of Expo in its answers, no look at the headers of the request, and
 * ten minutes in the cache of whoever asks.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";

const [site = "site", port = "4610"] = process.argv.slice(2);
/** The name of the repository, which starts every address of its site. */
const BASE = "/trial-app/";
const TYPES: Record<string, string> = {
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
};

createServer((request, response) => {
  const path = normalize(new URL(request.url ?? "/", "http://localhost").pathname);
  const file = join(site, path.slice(BASE.length));
  const isFound = path.startsWith(BASE) && extname(file) !== "" && existsSync(file);
  const content = isFound ? readFileSync(file) : Buffer.from("404");
  const etag = `"${createHash("sha256").update(content).digest("hex").slice(0, 16)}"`;
  const status = !isFound ? 404 : request.headers["if-none-match"] === etag ? 304 : 200;
  console.log(`${status} ${path} ${request.headers["expo-platform"] ?? "-"}`);
  response.writeHead(status, {
    "content-type": TYPES[extname(file)] ?? "application/octet-stream",
    "cache-control": "max-age=600",
    etag,
  });
  response.end(status === 304 ? undefined : content);
}).listen(Number(port), "127.0.0.1", () => console.log(`http://localhost:${port}${BASE}`));
