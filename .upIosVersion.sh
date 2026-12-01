#!/bin/bash


keepVersionName="yes"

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
  esac
  shift
done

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

# Calculate the new build number
if [ "$keepVersionName" == "no" ]; then
    NEW_BUILD=0
else
    NEW_BUILD=$((CURRENT_BUILD + 1))
fi

# 3. Extract the current MARKETING_VERSION (Version Name)
CURRENT_VERSION=$(grep -oE 'MARKETING_VERSION = [0-9\.]+' "$PATH_PBXPROJ_FILE" | head -n 1 | awk '{print $3}')

if [ -z "$CURRENT_VERSION" ]; then
    echo "❌ Error: 'MARKETING_VERSION' not found in $PATH_PBXPROJ_FILE."
    exit 1
fi

# Calculate the new version string maintaining leading zeros
# Split the string using the dot '.' as delimiter
IFS='.' read -ra VERSION_PARTS <<< "$CURRENT_VERSION"
LAST_INDEX=$((${#VERSION_PARTS[@]} - 1))
LAST_PART=${VERSION_PARTS[$LAST_INDEX]}

# Get the length of the last part to preserve leading zeros
PART_LENGTH=${#LAST_PART}

# Increment the last part (forcing base-10 '10#' to prevent octal errors with 08/09)
NEW_LAST_PART=$((10#$LAST_PART + 1))

# Re-pad with zeros based on the original length
NEW_LAST_PART_PADDED=$(printf "%0${PART_LENGTH}d" "$NEW_LAST_PART")
VERSION_PARTS[$LAST_INDEX]=$NEW_LAST_PART_PADDED

# Reconstruct the new version string
NEW_VERSION=$(IFS='.' ; echo "${VERSION_PARTS[*]}")

# 4. Replace the values in the project.pbxproj file
sed -i.bak -e "s/CURRENT_PROJECT_VERSION = $CURRENT_BUILD;/CURRENT_PROJECT_VERSION = $NEW_BUILD;/g" "$PATH_PBXPROJ_FILE"
if [ "$keepVersionName" == "no" ]; then
  sed -i.bak -e "s/MARKETING_VERSION = $CURRENT_VERSION;/MARKETING_VERSION = $NEW_VERSION;/g" "$PATH_PBXPROJ_FILE"
fi

# Delete the temporary backup file created by sed
rm -f "${PATH_PBXPROJ_FILE}.bak"

# 5. Console confirmation
echo "✅ iOS (pbxproj) Version updated successfully!"
echo "📌 CURRENT_PROJECT_VERSION: $CURRENT_BUILD  ->  $NEW_BUILD"
if [ "$keepVersionName" == "no" ]; then
  echo "📌 MARKETING_VERSION: $CURRENT_VERSION  ->  $NEW_VERSION"
fi
