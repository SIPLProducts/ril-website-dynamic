import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve, sep } from "node:path";

export function localAssetFile(root, url) {
  if (!/^\/__l5e\/assets-v1\/[0-9a-f-]{36}\//.test(url)) throw new Error(`Invalid local asset URL: ${url}`);
  const base = resolve(root, "src/assets/self-hosted");
  const file = resolve(base, "." + decodeURIComponent(url));
  if (!file.startsWith(base + sep)) throw new Error("Asset path escapes local directory");
  if (!existsSync(file) || !statSync(file).isFile() || statSync(file).size === 0) {
    throw new Error(`Missing local asset: ${file}. Add the actual file before deploying.`);
  }
  return file;
}

export function requiredAssetUrls(root) {
  const urls = new Set();
  function walk(directory) {
    if (!existsSync(directory)) return;
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      if (["node_modules", ".git", "dist", "self-hosted", "test"].includes(entry.name)) continue;
      const file = join(directory, entry.name);
      if (entry.isDirectory()) walk(file);
      else if (/\.(json|tsx?|sql|css|mjs|js)$/.test(entry.name)) {
        for (const match of readFileSync(file, "utf8").matchAll(/\/__l5e\/assets-v1\/[0-9a-f-]{36}\/[^"'\s)<>\\]+/g)) urls.add(match[0]);
      }
    }
  }
  for (const directory of ["src", "drizzle", "deploy", "supabase"]) walk(join(root, directory));
  return [...urls];
}