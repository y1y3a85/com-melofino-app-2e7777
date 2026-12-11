// Launcher label of the app on the phone.
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const FILE = "src-tauri/gen/android/app/src/main/res/values/strings.xml";
const LABEL = "ملوفینو پلتفرم موسیقی و ویدیو تجربه لذت بخش موسیقی";

if (!existsSync(FILE)) {
  console.log("Android strings.xml not generated yet — skipping the label.");
  process.exit(0);
}

const escaped = LABEL.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const source = readFileSync(FILE, "utf8");
const pattern = /<string name="app_name">[^<]*<\/string>/;
const next = pattern.test(source)
  ? source.replace(pattern, '<string name="app_name">' + escaped + "</string>")
  : source.replace("</resources>", '    <string name="app_name">' + escaped + "</string>\n</resources>");
writeFileSync(FILE, next);
console.log("Android label set to " + LABEL);
