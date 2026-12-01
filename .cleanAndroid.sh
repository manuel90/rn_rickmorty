#!/bin/sh

mode="dev"
type="basic"

while [ $# -gt 0 ]; do
  case "$1" in
    --type=*)
      type="${1#*=}"
      ;;
    --mode=*)
      mode="${1#*=}"
      ;;
  esac
  shift
done

killall node -9 2>/dev/null || true

adb uninstall com.daystar.appdev 2>/dev/null || true
adb uninstall com.daystar.appstg 2>/dev/null || true

if [ "$mode" == "stage" ] || [ "$mode" == "prod" ]; then
  adb uninstall com.daystar 2>/dev/null || true
fi

if [ "$type" == "full" ]; then


  rm -rf ./node_modules/
  rm -f package-lock.json

  npm install

fi

cd android

./gradlew clean

rm -rf build app/build app/.cxx

cd ..
