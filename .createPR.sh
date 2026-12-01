#!/bin/bash

performInteTests="no"
origin="development"

while [ $# -gt 0 ]; do
  case "$1" in
    --origin=*)
      # This extracts everything after the '=' sign
      origin="${1#*=}"
      ;;
    --itests=*)
      valItests="${1#*=}"
      if [ "$valItests" == "yes" ]; then
        performInteTests="yes"
      fi
      ;;
    *)
      printf "Warning: Unknown argument: %s\n" "$1"
      ;;
  esac
  shift
done

# Get the remote URL for origin (fetch)
REMOTE_URL=$(git remote -v | awk '/origin.*\(fetch\)/ {print $2}')

# Check if a URL was actually found
if [ -z "$REMOTE_URL" ]; then
    echo "Error: No remote origin found."
    exit 1
fi

currentBranch=$(git branch --show-current)

git checkout package-lock.json

git checkout ${origin}

git pull origin ${origin}

git checkout ${currentBranch}


# Strip the trailing .git if it exists
BASE_URL=${REMOTE_URL%.git}

# Remove username from URL if present (e.g., https://user@github.com -> https://github.com)
BASE_URL=$(echo "$BASE_URL" | sed -E 's|://[^@]+@|://|')

echo "Running linter..."
lint_output=$(npm run lint 2>&1)
lint_exit_code=$?

echo "$lint_output"

if [ $lint_exit_code -ne 0 ]; then
  echo "❌ Error: npm run lint failed. Stopping PR creation."
  echo "**********************************************************************"
  echo "**********************************************************************"
  exit 1
fi

if echo "$lint_output" | grep -qE "[1-9][0-9]* warnings?"; then
  echo "❌ Error: npm run lint produced warnings. Stopping PR creation."
  echo "**********************************************************************"
  echo "**********************************************************************"
  exit 1
fi

echo "Running tests..."
npm run test
test_exit_code=$?

if [ $test_exit_code -ne 0 ]; then
  echo "❌ Error: npm run test failed. Stopping PR creation."
  echo "**********************************************************************"
  echo "**********************************************************************"
  exit 1
fi

#if [ "$performInteTests" == "yes" ]; then
#  echo "Running integration tests..."
#  npm run test:integration
#  testi_exit_code=$?

#  if [ $testi_exit_code -ne 0 ]; then
#    echo "❌ Error: npm run test:integration failed. Stopping PR creation."
#    echo "**********************************************************************"
#    echo "**********************************************************************"
#    exit 1
#  fi
#fi


target_branch="${origin#origin/}"
remote_branch="origin/$target_branch"
origin="$target_branch"

branchName=$(git branch --show-current)

if [ -z "$branchName" ]; then
  echo "❌ Error: Could not determine current branch. Make sure you are on a valid branch."
  echo "**********************************************************************"
  echo "**********************************************************************"
  exit 1
fi

if [ "$branchName" = "$target_branch" ]; then
  echo "❌ Error: Current branch '$branchName' is the same as the target branch '$target_branch'."
  echo "**********************************************************************"
  echo "**********************************************************************"
  exit 1
fi

echo "Fetching latest changes for $remote_branch..."
if ! git fetch origin "+$target_branch:refs/remotes/origin/$target_branch" 2>/dev/null; then
  echo "⚠️ Warning: Failed to fetch '$remote_branch' from remote. Checking against local reference..."
fi

if ! git rev-parse --verify "$remote_branch" >/dev/null 2>&1; then
  echo "❌ Error: Remote branch '$remote_branch' does not exist."
  echo "**********************************************************************"
  echo "**********************************************************************"
  exit 1
fi

echo "Checking for conflicts with $remote_branch..."
merge_output=$(git merge-tree --write-tree --name-only "$remote_branch" "$branchName" 2>&1)
merge_exit_code=$?

if [ $merge_exit_code -ne 0 ]; then
  echo "❌ Error: Merge conflicts detected with '$remote_branch'. Stopping PR creation."
  echo "Please resolve conflicts before creating a PR."
  echo "----------------------------------------------------------------------"
  conflicts=$(echo "$merge_output" | grep "CONFLICT")
  if [ -n "$conflicts" ]; then
    echo "$conflicts"
  else
    echo "$merge_output"
  fi
  echo "**********************************************************************"
  echo "**********************************************************************"
  exit 1
fi

echo "✅ No conflicts detected with $remote_branch."

branchName=$(git branch --show-current)

git push origin $branchName

echo "================================"

if [ -f 'changes.diff' ]; then
    rm changes.diff
fi

git diff $origin...$branchName -- . ':!package-lock.json' > changes.diff

open .

echo "================================"
echo "Link to create the PR:"
echo "$BASE_URL/compare/$origin...$branchName"
echo "https://gemini.google.com/app"
echo "Create me a summary of the changes of this git diff. Generate the summary in a raw Markdown code block so I can easily copy it into a .md file. Important: Do not add citations tags"
echo "================================"
