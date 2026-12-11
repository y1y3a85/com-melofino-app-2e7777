// Name under the icon on the iPhone.
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = "src-tauri/gen/apple";
const LABEL = "ملوفینو پلتفرم موسیقی و ویدیو تجربه لذت بخش موسیقی";

function plists(dir) {
  if (!existsSync(dir)) return [];
  const found = [];
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) found.push(...plists(path));
    else if (entry === "Info.plist") found.push(path);
  }
  return found;
}

const escaped = LABEL.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const files = plists(ROOT);

if (!files.length) {
  console.log("iOS project not generated yet — skipping the display name.");
  process.exit(0);
}

for (const file of files) {
  const source = readFileSync(file, "utf8");
  let next = source;
  for (const key of ["CFBundleDisplayName", "CFBundleName"]) {
    const pattern = new RegExp("(<key>" + key + "</key>\\s*<string>)[^<]*(</string>)");
    next = next.replace(pattern, "$1" + escaped + "$2");
  }
  if (next !== source) {
    writeFileSync(file, next);
    console.log("Display name set in " + file);
  }
}

const projectYml = join(ROOT, "project.yml");
if (existsSync(projectYml)) {
  const source = readFileSync(projectYml, "utf8");
  const next = source.replace(/^(\s*CFBundleDisplayName:).*$/m, "$1 " + JSON.stringify(LABEL));
  if (next !== source) {
    writeFileSync(projectYml, next);
    console.log("Display name set in project.yml");
  }
}
