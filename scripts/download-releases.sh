#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

mkdir -p "$PROJECT_DIR/data"
curl -L https://raw.githubusercontent.com/rust-lang/rust/master/RELEASES.md -o "$PROJECT_DIR/data/RELEASES.md"
echo "Downloaded RELEASES.md to data/"
