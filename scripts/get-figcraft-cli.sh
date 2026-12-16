#!/bin/sh
# Download the FigCraft CLI (storytold/figcraft release, Linux x86_64) into tools/figcraft-cli/.
# scripts/preview.ts and scripts/check.ts find it there, or wherever FIGCRAFT_CLI points.
set -e
cd "$(dirname "$0")/.."
V=0.18.1
T="figcraft-$V-linux-x86_64"
mkdir -p tools
cd tools
curl -sSLO "https://github.com/storytold/figcraft/releases/download/v$V/$T.tar.gz"
tar xzf "$T.tar.gz"
rm "$T.tar.gz"
rm -rf figcraft-cli
mv "$T" figcraft-cli
echo "tools/figcraft-cli/bin/figcraft-cli"
