#!/bin/sh
# Builds the APK of the app, signed with a key that is made here and thrown away.
#
#   scripts/build-android-file.sh off|on FILE.apk
#
# off: this app never looks for an update. on: it may open a more recent one than its own JavaScript.
set -eu
case $1 in off | on) ;; *) echo "The first word is off or on" >&2; exit 1 ;; esac
updates=$1
mkdir -p "$(dirname "$2")"
file=$(cd "$(dirname "$2")" && pwd)/$(basename "$2")
cd "$(dirname "$0")/.."
export APP_UPDATES="$updates" CI=1 EXPO_NO_TELEMETRY=1

npx expo prebuild --platform android --no-install --clean
# The project of Expo signs with this file, whose key is public: a new one takes its place.
key=android/app/debug.keystore
rm -f "$key"
"${JAVA_HOME:+$JAVA_HOME/bin/}keytool" -genkeypair -keystore "$key" -storepass android -keypass android -alias androiddebugkey \
  -keyalg RSA -keysize 2048 -validity 30 -dname CN=trial
(cd android && ./gradlew --no-daemon --console=plain :app:assembleRelease -PreactNativeArchitectures=arm64-v8a)
cp android/app/build/outputs/apk/release/app-release.apk "$file"
