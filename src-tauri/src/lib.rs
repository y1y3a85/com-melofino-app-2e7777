// Shared entry point: the desktop binary and the mobile runtimes both call run().
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        // Runs on every page load, so the launch screen is in place before the site's own scripts.
        .on_page_load(|webview, _payload| {
            let _ = webview.eval(include_str!("../scripts/media-notification.js"));
            let _ = webview.eval(include_str!("../scripts/splash-init.js"));
            let _ = webview.eval("window.__web2appSplashDone && window.__web2appSplashDone();");
        })
        .run(tauri::generate_context!())
        .expect("error while running the application");
}
