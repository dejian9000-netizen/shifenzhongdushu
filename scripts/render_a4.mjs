import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);

function loadDependency(name) {
  try {
    return require(name);
  } catch {
    throw new Error(`Cannot load ${name}. Set NODE_PATH to the bundled Node modules directory.`);
  }
}

const { chromium } = loadDependency("playwright");
const sharp = loadDependency("sharp");
const [htmlArgument, outputArgument, selector = "#a4-sheet"] = process.argv.slice(2);

if (!htmlArgument || !outputArgument) {
  throw new Error("Usage: node render_a4.mjs <input.html> <output.png> [selector]");
}

const htmlPath = path.resolve(htmlArgument);
const outputPath = path.resolve(outputArgument);
const outputDir = path.dirname(outputPath);
const temporaryPath = path.join(outputDir, `.a4-render-${process.pid}.png`);

if (!fs.existsSync(htmlPath)) throw new Error(`HTML source not found: ${htmlPath}`);

const edgeCandidates = [
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
];
const edgePath = edgeCandidates.find((candidate) => fs.existsSync(candidate));
const launchOptions = edgePath
  ? { headless: true, executablePath: edgePath }
  : { headless: true };

fs.mkdirSync(outputDir, { recursive: true });
const browser = await chromium.launch(launchOptions);

try {
  const context = await browser.newContext({
    viewport: { width: 780, height: 1103 },
    deviceScaleFactor: 4,
  });
  const page = await context.newPage();
  await page.goto(pathToFileURL(htmlPath).href, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);

  const sheet = page.locator(selector);
  const box = await sheet.boundingBox();
  if (!box || box.width !== 780 || box.height !== 1103) {
    throw new Error(`Expected 780x1103 sheet, got ${JSON.stringify(box)}`);
  }

  const overflow = await sheet.evaluate((element) => ({
    scrollWidth: element.scrollWidth,
    clientWidth: element.clientWidth,
    scrollHeight: element.scrollHeight,
    clientHeight: element.clientHeight,
  }));
  if (overflow.scrollWidth > overflow.clientWidth || overflow.scrollHeight > overflow.clientHeight) {
    throw new Error(`A4 content overflow: ${JSON.stringify(overflow)}`);
  }

  await sheet.screenshot({ path: temporaryPath, omitBackground: false });
  await sharp(temporaryPath)
    .flatten({ background: "#FFFFFF" })
    .resize(2480, 3508, { fit: "fill", kernel: "lanczos3" })
    .withMetadata({ density: 300 })
    .png({ compressionLevel: 9 })
    .toFile(outputPath);
} finally {
  await browser.close();
  fs.rmSync(temporaryPath, { force: true });
}

console.log(outputPath);
