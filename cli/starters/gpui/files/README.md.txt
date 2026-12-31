# {{title}}

A desktop app in Rust, made with [GPUI](https://gpui.rs) and Paradise UI.

```sh
cargo run              # opens it
cargo build --release  # makes one program without other files, in target/release
```

The first build takes several minutes, because GPUI and all it stands on are compiled. After that only your own code is.

You need Rust 1.100 or newer. On Linux also a C compiler, pkg-config and the development files of fontconfig, xkbcommon, xcb and Wayland. On Debian and Ubuntu: `sudo apt install build-essential pkg-config libfontconfig-dev libxkbcommon-x11-dev libxcb1-dev libwayland-dev`. On a Mac the command line tools of Xcode, on Windows the C++ build tools of Visual Studio.

| What                                         | Where                |
| -------------------------------------------- | -------------------- |
| The window                                   | `src/main.rs`        |
| What stands round every page: bar and menu   | `src/app.rs`         |
| The example page, with a table and a dialog  | `src/orders.rs`      |
| Its invented orders                          | `src/data.rs`        |
| How the app looks at first                   | `src/first.rs`       |
| The page where a person changes that         | `src/look.rs`        |
| Where Cargo finds Paradise UI                | `.cargo/config.toml` |

Every part, with its Rust to copy: {{address}}

GPUI is before its version 1.0, so names in it still change. This app holds to GPUI 0.3.0 exactly. Move it together with `paradise-gpui`, never alone.

## Licence

Paradise UI is under the MIT licence with the Commons Clause: use it in your own apps, also in those you sell, but do not sell the library itself. GPUI is under Apache-2.0, and the fonts under the SIL Open Font License. A program you hand out needs their notices: `cargo install cargo-about` writes the list.
