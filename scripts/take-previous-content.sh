#!/bin/sh
# Puts back the screens of the commit before: the app that is then published contradicts the ticket that was just merged.
set -eu
cd "$(dirname "$0")/.."
git rev-parse --verify --quiet HEAD^1:src >/dev/null || { echo "The commit before has no app" >&2; exit 1; }
rm -rf App.tsx src assets
git checkout HEAD^1 -- App.tsx src assets
