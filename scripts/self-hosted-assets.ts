import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import type { Plugin } from "vite";
import { localAssetFile } from "./local-assets.mjs";

// Keep pointer consumers unchanged, but import real binary files on self-hosted builds.
// Virtual JS IDs prevent Vite's JSON plugin from parsing the generated import.
export function selfHostedAssets(root: string): Plugin {
  const prefix = "\0self-hosted-asset:";
  const pointers = new Map<string, string>();
  return {
    name: "self-hosted-local-assets",
    enforce: "pre",
    async resolveId(source, importer) {
      if (!source.endsWith(".asset.json")) return null;
      const resolved = await this.resolve(source, importer, { skipSelf: true });
      const file = resolved?.id ?? resolve(importer ? dirname(importer) : root, source);
      const pointer = JSON.parse(readFileSync(file, "utf8")) as { url: string };
      // Large existing documents retain their original packaging/delivery workflow.
      if (/\.pdf$/i.test(pointer.url)) return resolved;
      const id = `${prefix}${file}.js`;
      pointers.set(id, file);
      return id;
    },
    load(id) {
      const file = pointers.get(id);
      if (!file) return null;
      const pointer = JSON.parse(readFileSync(file, "utf8")) as { url: string; size: number };
      const binary = localAssetFile(root, pointer.url);
      this.addWatchFile(file);
      this.addWatchFile(binary);
      return `import localUrl from ${JSON.stringify(binary.replaceAll("\\", "/") + "?url")};\nexport default { ...${JSON.stringify(pointer)}, url: localUrl };`;
    },
  };
}