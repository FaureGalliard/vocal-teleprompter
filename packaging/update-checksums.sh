#!/usr/bin/env bash
# Fills the version and the checksums of every package recipe from a
# release on GitHub (a draft works too, with gh logged in):
#   packaging/update-checksums.sh 1.8.0
set -euo pipefail
version="${1:?usage: update-checksums.sh <version>}"
here="$(cd "$(dirname "$0")" && pwd)"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

gh release download "v$version" -R FaureGalliard/vocal-teleprompter -D "$work" \
    -p "vocal-teleprompter_${version}_amd64.deb" \
    -p "vocal-teleprompter_${version}_x64-setup.exe" \
    -p "vocal-teleprompter@faure-galliard.github.io.shell-extension.zip"
curl -sSfL "https://raw.githubusercontent.com/FaureGalliard/vocal-teleprompter/v$version/LICENSE" \
    -o "$work/LICENSE"

# The first Python that runs (on Windows python3 may be a Store shortcut)
for python in python3 python; do
    "$python" -c "import sys" 2>/dev/null && break
done
"$python" - "$here" "$work" "$version" <<'PY'
import datetime, hashlib, pathlib, re, shutil, sys
here, work, version = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]), sys.argv[3]
sha = lambda name: hashlib.sha256((work / name).read_bytes()).hexdigest()
deb = sha(f"vocal-teleprompter_{version}_amd64.deb")
exe = sha(f"vocal-teleprompter_{version}_x64-setup.exe")
ext = sha("vocal-teleprompter@faure-galliard.github.io.shell-extension.zip")
lic = sha("LICENSE")

def rewrite(path, *subs):
    text = path.read_text(encoding="utf-8")
    for pattern, repl in subs:
        text = re.sub(pattern, repl, text, flags=re.M)
    path.write_text(text, encoding="utf-8", newline="\n")

# AUR
rewrite(here / "aur/PKGBUILD", (r"^pkgver=.*", f"pkgver={version}"),
        (r"^sha256sums=\([^)]*\)", f"sha256sums=('{deb}'\n            '{ext}'\n            '{lic}')"))
srcinfo = here / "aur/.SRCINFO"
text = re.sub(r"\d+\.\d+\.\d+", version, srcinfo.read_text(encoding="utf-8"))
sums = iter([deb, ext, lic])
text = re.sub(r"sha256sums = \S+", lambda m: f"sha256sums = {next(sums)}", text)
srcinfo.write_text(text, encoding="utf-8", newline="\n")

# winget: the newest manifests, copied under the new version
root = here / "winget/manifests/f/FaureGalliard/VocalTeleprompter"
latest = max(root.iterdir(), key=lambda p: [int(n) for n in p.name.split(".")])
target = root / version
if latest != target:
    shutil.copytree(latest, target)
for manifest in target.iterdir():
    rewrite(manifest, (r"^PackageVersion: .*", f"PackageVersion: {version}"),
            (r"/v\d+\.\d+\.\d+", f"/v{version}"),
            (r"_\d+\.\d+\.\d+_x64", f"_{version}_x64"),
            (r"^ReleaseDate: .*", f"ReleaseDate: {datetime.date.today()}"))
rewrite(target / "FaureGalliard.VocalTeleprompter.installer.yaml",
        (r"InstallerSha256: \S+", f"InstallerSha256: {exe.upper()}"))

# Flathub
rewrite(here / "flathub/io.github.FaureGalliard.VocalTeleprompter.yml",
        (r"download/v\d+\.\d+\.\d+/vocal-teleprompter_\d+\.\d+\.\d+_amd64", f"download/v{version}/vocal-teleprompter_{version}_amd64"),
        (r"sha256: '\w+'", f"sha256: '{deb}'"))
print(f"deb {deb}\nexe {exe}\nextension {ext}\nlicense {lic}")
PY
echo "Done: review git diff packaging/, then publish (see packaging/README.md)."
