#!/bin/bash

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
BUILD_GRADLE="${SCRIPT_DIR}/android/app/build.gradle"

if [ ! -f "${BUILD_GRADLE}" ]; then
  echo "Error: ${BUILD_GRADLE} not found."
  exit 1
fi

PACKAGE_NAME=$(sed -nE 's/^[[:space:]]*applicationId[[:space:]]+["'\'']([^"'\'']+)["'\''].*/\1/p' "${BUILD_GRADLE}" | head -n 1)

if [ -z "${PACKAGE_NAME}" ]; then
  echo "Error: Could not find applicationId in ${BUILD_GRADLE}."
  exit 1
fi

if ! command -v adb >/dev/null 2>&1; then
  echo "Error: adb is not installed or not in PATH."
  exit 1
fi

echo "Uninstalling ${PACKAGE_NAME}..."
adb uninstall "${PACKAGE_NAME}"
