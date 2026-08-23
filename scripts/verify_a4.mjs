import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

let sharp;
try {
  sharp = require("sharp");
} catch {
  throw new Error("Cannot load sharp. Set NODE_PATH to the bundled Node modules directory.");
}

const imageArgument = process.argv[2];
if (!imageArgument) throw new Error("Usage: node verify_a4.mjs <output.png>");

const imagePath = path.resolve(imageArgument);
if (!fs.existsSync(imagePath)) throw new Error(`PNG not found: ${imagePath}`);

const metadata = await sharp(imagePath).metadata();
const errors = [];
if (metadata.format !== "png") errors.push(`format=${metadata.format}`);
if (metadata.width !== 2480 || metadata.height !== 3508) {
  errors.push(`size=${metadata.width}x${metadata.height}`);
}
if (metadata.density !== 300) errors.push(`density=${metadata.density}`);
if (metadata.hasAlpha) errors.push("alpha=true");

if (errors.length) throw new Error(`A4 verification failed: ${errors.join(", ")}`);
console.log("PASS: PNG is 2480x3508, 300 DPI and opaque.");
