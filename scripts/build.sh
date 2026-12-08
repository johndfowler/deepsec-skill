#!/bin/sh
# Assemble the static site into dist/ from public/ plus the canonical repo files.
set -eu
cd "$(dirname "$0")/.."
rm -rf dist
cp -R public dist
mkdir -p dist/deepsec-opsec
cp -R skills/deepsec-opsec/. dist/deepsec-opsec/
cp skills/deepsec-opsec/SKILL.md dist/SKILL.md
cp -R skills/deepsec-opsec/references dist/references
cp LICENSE CHANGELOG.md SECURITY.md dist/
# guard: never publish a noindex page
if grep -rIl --include='*.html' --exclude=404.html -i 'noindex' dist >/dev/null; then echo 'refusing: noindex found' >&2; exit 1; fi
echo "built dist/ ($(find dist -type f | wc -l | tr -d ' ') files)"
