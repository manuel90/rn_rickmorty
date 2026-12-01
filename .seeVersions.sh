#!/bin/bash


# Path to the Xcode project file
PATH_PBXPROJ_FILE="ios/DaystarRNApp.xcodeproj/project.pbxproj"

# 1. Check if the file exists
if [ ! -f "$PATH_PBXPROJ_FILE" ]; then
    echo "❌ Error: The file $PATH_PBXPROJ_FILE does not exist. Make sure you are in the project root."
    exit 1
fi

# 2. Extract the current CURRENT_PROJECT_VERSION (Build Number)
CURRENT_BUILD=$(grep -oE 'CURRENT_PROJECT_VERSION = [0-9]+' "$PATH_PBXPROJ_FILE" | head -n 1 | awk '{print $3}')

if [ -z "$CURRENT_BUILD" ]; then
    echo "❌ Error: 'CURRENT_PROJECT_VERSION' not found in $PATH_PBXPROJ_FILE."
    exit 1
fi

CURRENT_VERSION=$(grep -oE 'MARKETING_VERSION = [0-9\.]+' "$PATH_PBXPROJ_FILE" | head -n 1 | awk '{print $3}')

if [ -z "$CURRENT_VERSION" ]; then
    echo "❌ Error: 'MARKETING_VERSION' not found in $PATH_PBXPROJ_FILE."
    exit 1
fi

# Path to the Android build.gradle file in React Native
GRADLE_FILE="android/app/build.gradle"

# 1. Check if the file exists
if [ ! -f "$GRADLE_FILE" ]; then
    echo "❌ Error: The file $GRADLE_FILE does not exist. Make sure you are in the project root."
    exit 1
fi

# 2. Extract the current versionCode
CURRENT_VERSION_CODE=$(grep -oE 'versionCode [0-9]+' $GRADLE_FILE | awk '{print $2}')

if [ -z "$CURRENT_VERSION_CODE" ]; then
    echo "❌ Error: 'versionCode' not found in $GRADLE_FILE."
    exit 1
fi

# 3. Extract the current versionName (removing quotes)
CURRENT_VERSION_NAME=$(grep -oE 'versionName "[^"]+"' $GRADLE_FILE | awk '{print $2}' | tr -d '"')

if [ -z "$CURRENT_VERSION_NAME" ]; then
    echo "❌ Error: 'versionName' not found in $GRADLE_FILE."
    exit 1
fi

echo "📌 MARKETING_VERSION: $CURRENT_VERSION"
echo "📌 CURRENT_PROJECT_VERSION: $CURRENT_BUILD"

echo "==========================================================="

echo "📌 versionName: $CURRENT_VERSION_NAME"
echo "📌 versionCode: $CURRENT_VERSION_CODE"


PKG_VERSION=$(grep -m1 '"version"' package.json | cut -d'"' -f4)

echo "📦 package version: v$PKG_VERSION"

