import { existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

const src = path.join(path.dirname(fileURLToPath(import.meta.url)), "../src");

export async function resolve(specifier, context, next) {
  let spec = specifier;
  if (spec.startsWith("@/")) spec = pathToFileURL(path.join(src, spec.slice(2))).href;
  const isRelative = spec.startsWith(".") || spec.startsWith("file:");
  if (isRelative && !/\.(ts|tsx|mjs|js|json)$/.test(spec)) {
    const base = spec.startsWith("file:") ? fileURLToPath(spec) : path.join(path.dirname(fileURLToPath(context.parentURL)), spec);
    for (const candidate of [`${base}.ts`, path.join(base, "index.ts")]) {
      if (existsSync(candidate)) return next(pathToFileURL(candidate).href, context);
    }
  }
  return next(spec, context);
}
