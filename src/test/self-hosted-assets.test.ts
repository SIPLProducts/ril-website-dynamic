import { afterEach, describe, expect, it } from "vitest";
import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { createServer } from "vite";
import { localAssetFile, requiredAssetUrls } from "../../scripts/local-assets.mjs";
import { selfHostedAssets } from "../../scripts/self-hosted-assets";

const root = process.cwd();
const temporary: string[] = [];
afterEach(() => temporary.splice(0).forEach((folder) => rmSync(folder, { recursive: true, force: true })));

describe("self-hosted asset delivery", () => {
  it("keeps an exact local binary for every built-in asset pointer", () => {
    const pointers = readdirSync(join(root, "src/assets")).filter((name) => name.endsWith(".asset.json"));
    expect(pointers.length).toBeGreaterThan(100);
    for (const name of pointers) {
      const pointer = JSON.parse(readFileSync(join(root, "src/assets", name), "utf8")) as { url: string; size: number };
      if (/\.pdf$/i.test(pointer.url)) continue;
      expect(statSync(localAssetFile(root, pointer.url)).size, name).toBe(pointer.size);
    }
  });

  it("imports the real header logo through Vite instead of requesting Lovable infrastructure", async () => {
    const server = await createServer({ configFile: false, plugins: [selfHostedAssets(root)], server: { middlewareMode: true }, appType: "custom" });
    try {
      const result = await server.transformRequest("/src/assets/ramky-logo-transparent.png.asset.json");
      expect(result?.code).toContain("/src/assets/self-hosted/");
      expect(result?.code).toContain("url: localUrl");
      expect(result?.code).not.toContain('import localUrl from "https:');
      const pointer = JSON.parse(readFileSync(join(root, "src/assets/ramky-logo-transparent.png.asset.json"), "utf8")) as { url: string };
      const url = "/src/assets/self-hosted" + pointer.url + "?url";
      const binaryModule = await server.transformRequest(url);
      expect(binaryModule?.code).toContain("export default");
    } finally {
      await server.close();
    }
  });

  it("packages all existing database asset paths without any network fetch", () => {
    const output = mkdtempSync(join(tmpdir(), "ril-offline-assets-"));
    temporary.push(output);
    const guard = join(output, "no-network.cjs");
    writeFileSync(guard, 'globalThis.fetch = () => { throw new Error("No network allowed"); };');
    const log = execFileSync(process.execPath, ["--require", guard, "scripts/bundle-assets.mjs", "--media-only"], {
      cwd: root,
      env: { ...process.env, LOVABLE_SANDBOX: "", SANDBOX_IMAGE: "", ASSET_OUTPUT_DIR: output },
      encoding: "utf8",
    });
    expect(log).toContain("no downloads needed");
    for (const url of requiredAssetUrls(root).filter((value) => !/\.pdf$/i.test(value))) {
      expect(readFileSync(join(output, decodeURIComponent(url))).equals(readFileSync(localAssetFile(root, url))), url).toBe(true);
      for (const origin of ["http://10.200.1.8", "https://38.31.132.10", "https://client.example"]) {
        expect(new URL(url, origin).origin).toBe(origin);
      }
    }
  });

  it("refuses packaging when a required binary is absent", () => {
    const folder = mkdtempSync(join(tmpdir(), "ril-missing-asset-"));
    temporary.push(folder);
    mkdirSync(join(folder, "src"));
    const pointer = readFileSync(join(root, "src/assets/ramky-logo-transparent.png.asset.json"));
    writeFileSync(join(folder, "src/logo.asset.json"), pointer);
    expect(() => execFileSync(process.execPath, [join(root, "scripts/bundle-assets.mjs")], {
      cwd: folder,
      env: { ...process.env, LOVABLE_SANDBOX: "", SANDBOX_IMAGE: "" },
      stdio: "pipe",
    })).toThrow();
  });
});