# {{title}}

A desktop app made with [Tauri](https://tauri.app) and Paradise UI, with plain HTML, CSS and JavaScript in the window. There is nothing to build in front: Tauri takes the folder `src` as it is.

```sh
{{install}}
{{tauri}} dev    # opens the app
{{tauri}} build  # makes the installer for the system you are on
```

You need Rust, and the system packages that https://tauri.app/start/prerequisites names for your system.

| What                                        | Where                                     |
| ------------------------------------------- | ----------------------------------------- |
| The page                                    | `src/index.html`                          |
| What it does                                | `src/app.js`                              |
| Your own styles                             | `src/style.css`                           |
| The bar of the window, light and dark as the system has it | `src/window.js`, `src/window.css` |
| Paradise UI                                 | `src/paradise/`                           |
| The tray, and the window where it was closed | `[features]` in `src-tauri/Cargo.toml`   |
| What the page may ask of the system         | `src-tauri/capabilities/default.json`     |
| What the page may load                      | `csp` in `src-tauri/tauri.conf.json`      |

Another look: change `data-style`, `data-accent` or `data-density` on `<html>`. The HTML of every part: {{address}}

The bar is ours on Windows and Linux. On a Mac the system keeps its three buttons and draws them over our bar. While a dialog is open the browser holds everything behind it, the bar as well: close the dialog first.

The built program was tried in a window on Linux. Not tried yet: Windows, a Mac, `{{tauri}} dev`, the tray, and the window that opens where it was closed.

Saving a file, printing and other things of the system are not in here, because the page may ask only for its window. Take the plugin of Tauri for it and add its permission to `src-tauri/capabilities/default.json`.

A newer Paradise UI: `{{run}} init`. It writes `src/paradise/` anew and nothing else.
