// Preserve database/seed URLs as local static files. No network or Lovable host needed.
import { copyFileSync, mkdirSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { localAssetFile, requiredAssetUrls } from "./local-assets.mjs";

if (process.env.LOVABLE_SANDBOX === "1" || process.env.SANDBOX_IMAGE) {
  console.log("Lovable hosting uses its existing asset delivery.");
} else {
  const root = process.cwd();
  const output = resolve(process.env.ASSET_OUTPUT_DIR || "dist/public");
  const allUrls = requiredAssetUrls(root);
  const urls = allUrls.filter((url) => !/\.pdf$/i.test(url));
  // Validate the entire set before copying; never silently ship missing files.
  const files = urls.map((url) => ({ url, source: localAssetFile(root, url) }));
  for (const { url, source } of files) {
    const destination = join(output, decodeURIComponent(url));
    mkdirSync(dirname(destination), { recursive: true });
    copyFileSync(source, destination);
  }
  console.log(`Bundled ${files.length}/${urls.length} local images & files into ${output}; no downloads needed.`);
  // Only pre-existing PDFs need network access at build time; never images/logos.
  if (!process.argv.includes("--media-only")) {
    const origins = [process.env.ASSET_ORIGIN, "https://id-preview--a0d81829-f7da-46aa-90b9-e21b318b353f.lovable.app", "https://ril-website-dynamic.lovable.app"].filter(Boolean);
    for (const url of allUrls.filter((value) => /\.pdf$/i.test(value))) {
      const destination = join(output, decodeURIComponent(url));
      if (existsSync(destination) && readFileSync(destination).subarray(0, 5).toString() === "%PDF-") continue;
      let saved = false;
      for (const origin of origins) {
        try {
          const response = await fetch(origin + url, { signal: AbortSignal.timeout(60000) });
          if (!response.ok) continue;
          const bytes = Buffer.from(await response.arrayBuffer());
          if (bytes.subarray(0, 5).toString() !== "%PDF-") continue;
          mkdirSync(dirname(destination), { recursive: true });
          writeFileSync(destination, bytes);
          saved = true;
          break;
        } catch { /* Try the next document source. */ }
      }
      if (!saved) throw new Error(`Cannot package existing PDF: ${url}. Retry with an accessible ASSET_ORIGIN.`);
    }
  }
}
