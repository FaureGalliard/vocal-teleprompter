# Packages

Recipes for the stores and package managers on the roadmap. They all repackage what a
GitHub release already holds, so a release has to be published first.

After publishing a release:

```sh
packaging/update-checksums.sh 1.8.0
git diff packaging/   # check, then commit
```

That fills the version and the SHA-256 checksums of the AUR package, the winget manifests
and the Flathub manifest.

## AUR (`aur/`)

`vocal-teleprompter-bin`: the app from the release's `.deb`, plus the GNOME Shell extension
installed for every user.

First time: make an account on <https://aur.archlinux.org>, add your SSH key to it, then

```sh
git clone ssh://aur@aur.archlinux.org/vocal-teleprompter-bin.git
cp packaging/aur/PKGBUILD packaging/aur/.SRCINFO vocal-teleprompter-bin/
cd vocal-teleprompter-bin
makepkg -si          # on Arch: builds and installs it, to try it
makepkg --printsrcinfo > .SRCINFO
git add PKGBUILD .SRCINFO && git commit -m "vocal-teleprompter-bin 1.8.0" && git push
```

Each release: the same, after `update-checksums.sh`.

## winget (`winget/`)

`FaureGalliard.VocalTeleprompter`, the per-user NSIS installer.

```powershell
winget validate packaging\winget\manifests\f\FaureGalliard\VocalTeleprompter\1.8.0
winget install --manifest packaging\winget\manifests\f\FaureGalliard\VocalTeleprompter\1.8.0
```

To publish: fork <https://github.com/microsoft/winget-pkgs>, copy the version folder to the
same path in it and open a pull request; a bot checks it, then Microsoft merges it.
`wingetcreate update FaureGalliard.VocalTeleprompter --version 1.8.0 --urls <setup.exe URL> --submit`
does all of that for later versions.

## Flathub (`flathub/`)

`io.github.FaureGalliard.VocalTeleprompter`, the app from the `.deb` in the GNOME runtime.
**Not built or tested yet.** Try it on Linux first:

```sh
flatpak install flathub org.gnome.Platform//49 org.gnome.Sdk//49
git clone https://github.com/flathub/shared-modules packaging/flathub/shared-modules
flatpak-builder --user --install --force-clean build \
    packaging/flathub/io.github.FaureGalliard.VocalTeleprompter.yml
flatpak run io.github.FaureGalliard.VocalTeleprompter
```

Things to check there: the microphone, the GNOME Shell extension (it is not part of the
Flatpak; install it from the release as usual), the tray icon, and Connect in
Settings → AI assistants (inside a Flatpak, assistants start it with `flatpak run`).

To publish: open a pull request against the `new-pr` branch of
<https://github.com/flathub/flathub> with these files, as their submission guide says.
Flathub reviewers prefer apps built from source; if they ask for it, the manifest has to
build the Rust and Node parts with `flatpak-cargo-generator` and `flatpak-node-generator`.

## Microsoft Store

The Store takes the same NSIS installer as an "EXE or MSI app", by its URL. In
[Partner Center](https://partner.microsoft.com/dashboard) (a developer account):

1. Apps and games → New product → **EXE or MSI app** → name *Vocal Teleprompter*.
2. Packages: installer URL
   `https://github.com/FaureGalliard/vocal-teleprompter/releases/download/v1.8.0/vocal-teleprompter_1.8.0_x64-setup.exe`
   (a versioned URL, never the fixed `VocalTeleprompter-Setup.exe`), architecture x64,
   installer type EXE, silent switch `/S`.
3. Store listing: use the texts below and screenshots from `docs/media`.

**The Store requires the installer to be signed** with a code-signing certificate from a
trusted authority, and ours is not yet (that is also why SmartScreen warns). Until it is,
the submission will be refused. Options: an OV certificate, Azure Trusted Signing, or
packaging the app as MSIX, which the Store signs itself.

### Listing texts

- **Short description:** Free, open-source teleprompter that follows your voice word by word.
- **Description:**
  A floating teleprompter that scrolls your script as you read it aloud. Speech is recognized
  offline, on your own PC, in 9 languages, or the text scrolls at a steady pace with no
  microphone, taking as long as you set.
  It reads over anything: put it on top of your slides or your camera, and every letter takes
  the color that stands out most from what is behind it. It stays out of Zoom, Meet, Teams and
  OBS, so only you see it. And it works with Claude, which can write your script, split it
  into slides and load it for you.
- **Features:** Follows your voice word by word · Classic steady scroll · Reads over any
  background · Invisible on screen shares and recordings · Slides, timer and pace · Works with
  Claude · Free and open source
- **Category:** Productivity
- **Privacy policy URL:** https://github.com/FaureGalliard/vocal-teleprompter/blob/main/docs/privacy.md
