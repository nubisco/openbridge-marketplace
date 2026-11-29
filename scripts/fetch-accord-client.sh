#!/bin/sh
# Puts @nubisco/accord-client's tarball in vendor/, where package.json installs it from.
#
# The library lives in the private nubisco/accord repository, and Bun cannot install a git
# dependency from a subdirectory, so every client-v* release there carries a packed tarball
# (workspace AGENTS.md, "How to adopt the shared sign-in library"). This downloads it with
# the GitHub CLI, so it needs read access to nubisco/accord: your own `gh auth login`
# locally, GH_TOKEN in CI. The file is never committed, because this repository is public
# and the library is not.
#
# The sha256 is pinned here and checked before anything installs it. bun.lock pins the same
# file again by its sha512, so a swapped asset fails twice.
#
# To move to a new release: change the three values below and the path in package.json, then
# run this and `bun install`.
set -eu

TAG=client-v0.1.3
FILE=nubisco-accord-client-0.1.3.tgz
SHA256=599f104a939e42cd6db3e1cba287df9ed44db2d7e47bd45922f2db88ab006bd9

cd "$(dirname "$0")/.."
mkdir -p vendor

sum() {
  if command -v sha256sum >/dev/null 2>&1; then sha256sum "$1" | cut -d' ' -f1; else shasum -a 256 "$1" | cut -d' ' -f1; fi
}

if [ -f "vendor/$FILE" ] && [ "$(sum "vendor/$FILE")" = "$SHA256" ]; then
  echo "vendor/$FILE is already here"
  exit 0
fi

gh release download "$TAG" --repo nubisco/accord --pattern "$FILE" --dir vendor --clobber

if [ "$(sum "vendor/$FILE")" != "$SHA256" ]; then
  rm -f "vendor/$FILE"
  echo "vendor/$FILE does not match the pinned sha256, so it was removed" >&2
  exit 1
fi
echo "vendor/$FILE downloaded and checked"
