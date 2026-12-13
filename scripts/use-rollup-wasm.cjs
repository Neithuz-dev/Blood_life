const fs = require("node:fs");
const path = require("node:path");

const nativeFile = path.join(__dirname, "..", "node_modules", "rollup", "dist", "native.js");

if (!fs.existsSync(nativeFile)) process.exit(0);

const content = fs.readFileSync(nativeFile, "utf8");
if (content.includes("@rollup/wasm-node/dist/native.js")) process.exit(0);

const nativeBindingPattern =
  /const nativeModule = requireWithFriendlyError\(\s*existsSync\(path\.join\(__dirname, localName\)\) \? localName : `@rollup\/rollup-\$\{packageBase\}`\s*\);/;

if (!nativeBindingPattern.test(content)) {
  console.error("Could not configure Rollup for WASM mode.");
  process.exit(1);
}

const updated = content.replace(
  nativeBindingPattern,
  "const nativeModule = require('@rollup/wasm-node/dist/native.js');",
);
fs.writeFileSync(nativeFile, updated);
