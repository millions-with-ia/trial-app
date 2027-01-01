#!/bin/sh
# Builds the file of the app for the simulator of the iPhone, as the check of the factory wants it: TrialApp.app alone at the root.
#
#   scripts/build-ios-file.sh off|on FILE.tar.gz
#
# off: this app never looks for an update. on: it may open a more recent one than its own JavaScript.
set -eu
case $1 in off | on) ;; *) echo "The first word is off or on" >&2; exit 1 ;; esac
updates=$1
mkdir -p "$(dirname "$2")"
file=$(cd "$(dirname "$2")" && pwd)/$(basename "$2")
cd "$(dirname "$0")/.."
export APP_UPDATES="$updates" CI=1 EXPO_NO_TELEMETRY=1 LANG=en_US.UTF-8

npx expo prebuild --platform ios --no-install --clean
(cd ios && pod install)
build=${BUILD_FOLDER:-$(mktemp -d)}
xcodebuild -quiet -workspace ios/TrialApp.xcworkspace -scheme TrialApp -configuration Release -sdk iphonesimulator \
  -destination 'generic/platform=iOS Simulator' -derivedDataPath "$build" ARCHS=arm64 CODE_SIGNING_ALLOWED=NO build
# Neither the attributes of this Mac nor its hidden files: the check of the factory refuses them.
COPYFILE_DISABLE=1 tar --no-xattrs --no-mac-metadata -C "$build/Build/Products/Release-iphonesimulator" -czf "$file" TrialApp.app
