#!/bin/bash


keepVersionName="yes"
mode="prod" # prod / dev / stage

while [ $# -gt 0 ]; do
  case "$1" in
    --kv=*)
      valKV="${1#*=}"
      if [ "$valKV" == "no" ]; then
        keepVersionName="no"
      else
        keepVersionName="yes"
      fi
      ;;

    --mode=*)
      mode="${1#*=}"
      ;;
  esac
  shift
done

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

# Calculate the new versionCode
NEW_VERSION_CODE=$((CURRENT_VERSION_CODE + 1))

# 3. Extract the current versionName (removing quotes)
CURRENT_VERSION_NAME=$(grep -oE 'versionName "[^"]+"' $GRADLE_FILE | awk '{print $2}' | tr -d '"')

if [ -z "$CURRENT_VERSION_NAME" ]; then
    echo "❌ Error: 'versionName' not found in $GRADLE_FILE."
    exit 1
fi

# Calculate the new versionName (increments the last number after the dot)
# Split the string using the dot '.' as delimiter
IFS='.' read -ra VERSION_PARTS <<< "$CURRENT_VERSION_NAME"
LAST_INDEX=$((${#VERSION_PARTS[@]} - 1))
LAST_PART=${VERSION_PARTS[$LAST_INDEX]}

# Increment the last part
NEW_LAST_PART=$((LAST_PART + 1))
VERSION_PARTS[$LAST_INDEX]=$NEW_LAST_PART

# Reconstruct the new versionName
NEW_VERSION_NAME=$(IFS='.' ; echo "${VERSION_PARTS[*]}")

# 4. Replace the values in the build.gradle file
# We use -i.bak to be compatible with both Linux (GNU sed) and macOS (BSD sed)
sed -i.bak -e "s/versionCode $CURRENT_VERSION_CODE/versionCode $NEW_VERSION_CODE/" "$GRADLE_FILE"
if [ "$keepVersionName" == "no" ]; then
  sed -i.bak -e "s/versionName \"$CURRENT_VERSION_NAME\"/versionName \"$NEW_VERSION_NAME\"/" "$GRADLE_FILE"
fi

# Delete the temporary backup file created by sed
rm -f "${GRADLE_FILE}.bak"

# 5. Console confirmation
echo "✅ Version updated successfully!"
echo "📌 versionCode: $CURRENT_VERSION_CODE  ->  $NEW_VERSION_CODE"
if [ "$keepVersionName" == "no" ]; then
  echo "📌 versionName: \"$CURRENT_VERSION_NAME\"  ->  \"$NEW_VERSION_NAME\""
fi
