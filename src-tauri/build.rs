fn main() {
    vosk::provide();
    tauri_build::build()
}

/// Speech recognition runs on Vosk, a native library. Its build for the
/// target system is downloaded once into `vosk/` (kept out of git), linked
/// from there and copied next to the executables so `tauri dev` and
/// `cargo test` find it. The English model is fetched there too, to ship
/// inside the installer.
mod vosk {
    use std::fs;
    use std::io::Read;
    use std::path::{Path, PathBuf};

    const VERSION: &str = "0.3.45";
    /// The last release with a macOS build (universal: Apple silicon and
    /// Intel); its C API is the one the app uses on the other systems
    const MACOS_VERSION: &str = "0.3.42";

    /// Bundled so the app understands English out of the box
    const BUNDLED_MODEL: &str = "vosk-model-small-en-us-0.15";

    /// The release folder for the target system, the file the linker needs
    /// from it and the libraries the app loads at run time
    fn release() -> (
        &'static str,
        &'static str,
        &'static str,
        &'static [&'static str],
    ) {
        let os = std::env::var("CARGO_CFG_TARGET_OS").unwrap();
        let arch = std::env::var("CARGO_CFG_TARGET_ARCH").unwrap();
        match (os.as_str(), arch.as_str()) {
            ("windows", "x86_64") => (
                "win64",
                VERSION,
                "libvosk.lib",
                &[
                    "libvosk.dll",
                    "libgcc_s_seh-1.dll",
                    "libstdc++-6.dll",
                    "libwinpthread-1.dll",
                ],
            ),
            ("linux", "x86_64") => ("linux-x86_64", VERSION, "libvosk.so", &["libvosk.so"]),
            ("linux", "aarch64") => ("linux-aarch64", VERSION, "libvosk.so", &["libvosk.so"]),
            ("macos", _) => ("osx", MACOS_VERSION, "libvosk.dylib", &["libvosk.dylib"]),
            _ => panic!("Vosk has no build for {os} on {arch}"),
        }
    }

    pub fn provide() {
        let (name, version, link, libs) = release();
        let manifest = PathBuf::from(std::env::var("CARGO_MANIFEST_DIR").unwrap());
        let dir = manifest.join("vosk").join(format!("vosk-{name}-{version}"));
        if !dir.join(link).exists() {
            download(
                &format!(
                    "https://github.com/alphacep/vosk-api/releases/download/v{version}/vosk-{name}-{version}.zip"
                ),
                &manifest.join("vosk"),
            );
        }
        if std::env::var("CARGO_CFG_TARGET_OS").unwrap() == "linux" {
            // Next to the executable while developing, and in the folder the
            // .deb and the AppImage put the app's resources in once installed
            println!("cargo:rustc-link-arg=-Wl,-rpath,$ORIGIN:$ORIGIN/../lib/vocal-teleprompter");
        }
        if std::env::var("CARGO_CFG_TARGET_OS").unwrap() == "macos" {
            // The release names the library by itself only, which macOS
            // looks for in a few system folders; through @rpath it is found
            // where the rpaths below say
            let status = std::process::Command::new("install_name_tool")
                .args(["-id", "@rpath/libvosk.dylib"])
                .arg(dir.join(link))
                .status()
                .expect("run install_name_tool");
            assert!(status.success(), "install_name_tool failed");
            // Apple silicon loads no library whose signature no longer
            // matches it: signed again, ad hoc
            let status = std::process::Command::new("codesign")
                .args(["--force", "--sign", "-"])
                .arg(dir.join(link))
                .status()
                .expect("run codesign");
            assert!(status.success(), "codesign failed");
            // Next to the executable while developing; Tauri already adds
            // the app bundle's Frameworks folder, where it is once installed
            println!("cargo:rustc-link-arg=-Wl,-rpath,@executable_path");
            // and where it was downloaded, for test binaries built elsewhere
            if std::env::var("PROFILE").unwrap() != "release" {
                println!("cargo:rustc-link-arg=-Wl,-rpath,{}", dir.display());
            }
        }
        let models = manifest.join("vosk").join("models");
        if !models.join(BUNDLED_MODEL).join("am").exists() {
            download(
                &format!("https://alphacephei.com/vosk/models/{BUNDLED_MODEL}.zip"),
                &models,
            );
        }
        println!("cargo:rustc-link-search=native={}", dir.display());
        println!("cargo:rerun-if-changed=build.rs");

        // OUT_DIR is target/<profile>/build/<crate>/out
        let out = PathBuf::from(std::env::var("OUT_DIR").unwrap());
        let profile_dir = out.ancestors().nth(3).unwrap().to_path_buf();
        for target in [profile_dir.clone(), profile_dir.join("deps")] {
            for lib in libs {
                let to = target.join(lib);
                if !to.exists() {
                    let _ = fs::create_dir_all(&target);
                    fs::copy(dir.join(lib), &to).expect("copy Vosk library");
                }
            }
        }
    }

    fn download(url: &str, into: &Path) {
        let mut bytes = Vec::new();
        ureq::get(url)
            .call()
            .unwrap_or_else(|e| panic!("download {url}: {e}"))
            .into_body()
            .into_reader()
            .read_to_end(&mut bytes)
            .unwrap_or_else(|e| panic!("read {url}: {e}"));
        fs::create_dir_all(into).unwrap();
        zip::ZipArchive::new(std::io::Cursor::new(bytes))
            .unwrap_or_else(|e| panic!("open {url}: {e}"))
            .extract(into)
            .unwrap_or_else(|e| panic!("extract {url}: {e}"));
    }
}
