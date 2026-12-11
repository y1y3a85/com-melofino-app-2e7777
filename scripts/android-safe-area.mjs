// Keeps the site clear of the status bar and of the navigation buttons at the bottom.
// The Android app draws edge to edge, so the WebView sits behind both bars and
// env(safe-area-inset-*) reports 0 there — the real insets are applied as view padding instead.
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const marker = "__web2appInsets";
const mainDir = "src-tauri/gen/android/app/src/main";

function findActivity(dir) {
  if (!existsSync(dir)) return null;
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) {
      const found = findActivity(path);
      if (found) return found;
    } else if (entry === "MainActivity.kt") {
      return path;
    }
  }
  return null;
}

const activityPath = findActivity(mainDir);
if (!activityPath) {
  console.log("MainActivity.kt not found — leaving the layout as it is.");
  process.exit(0);
}

let activity = readFileSync(activityPath, "utf8");
if (activity.includes(marker)) {
  console.log("Safe area already applied.");
  process.exit(0);
}
if (!activity.includes("super.onCreate(savedInstanceState)")) {
  console.log("Unexpected MainActivity layout — leaving the layout as it is.");
  process.exit(0);
}

const listener = [
  "",
  "    // " + marker + ": keep the site clear of the status bar and of the navigation buttons.",
  "    androidx.core.view.ViewCompat.setOnApplyWindowInsetsListener(findViewById(android.R.id.content)) { view, insets ->",
  "      val bars = insets.getInsets(",
  "        androidx.core.view.WindowInsetsCompat.Type.systemBars() or androidx.core.view.WindowInsetsCompat.Type.displayCutout()",
  "      )",
  "      view.setPadding(0, bars.top, 0, bars.bottom)",
  "      insets",
  "    }",
].join("\n");

activity = activity.replace("super.onCreate(savedInstanceState)", "super.onCreate(savedInstanceState)\n" + listener);
writeFileSync(activityPath, activity);
console.log("Safe area applied to " + activityPath);

// androidx.core provides the inset types used above.
const gradlePath = "src-tauri/gen/android/app/build.gradle.kts";
if (existsSync(gradlePath)) {
  const gradle = readFileSync(gradlePath, "utf8");
  if (!gradle.includes("androidx.core:core-ktx") && gradle.includes("dependencies {")) {
    writeFileSync(
      gradlePath,
      gradle.replace("dependencies {", 'dependencies {\n    implementation("androidx.core:core-ktx:1.13.1")'),
    );
    console.log("androidx.core added to the Android app.");
  }
}
