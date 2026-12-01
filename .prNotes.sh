#!/bin/bash
#
# .prNotes.sh
# Generates release / build notes in Markdown format from git commits
# starting from the latest commit matching "Next version" up to HEAD.
#
# Output format:
#   [DSTR-97](https://mdsdigital.atlassian.net/browse/DSTR-97) MyList is pulling the image...
#
# Usage:
#   ./.prNotes.sh                        # From latest "Next version" to HEAD
#   ./.prNotes.sh <start_ref>            # From <start_ref> to HEAD
#   ./.prNotes.sh <start_ref> <end_ref>  # Between specific refs
#
# Options:
#   -o, --output <file>    Save output to specified file
#   -u, --unique           Deduplicate by Jira ticket key (keep first occurrence)
#   -h, --help             Display this help message

set -euo pipefail

# ==============================================================================
# Configuration: change your Jira base URL here
# ==============================================================================
JIRA_URL="${JIRA_URL:-https://mdsdigital.atlassian.net}"
JIRA_BASE_URL="${JIRA_URL%/}/browse"

OUTPUT_FILE=""
DEDUPLICATE="true"
POSITIONAL_ARGS=()

while [ $# -gt 0 ]; do
  case "$1" in
    -o|--output)
      OUTPUT_FILE="$2"
      shift 2
      ;;
    --output=*)
      OUTPUT_FILE="${1#*=}"
      shift
      ;;
    -u|--unique)
      DEDUPLICATE="true"
      shift
      ;;
    -h|--help)
      echo "Usage: $0 [options] [start_ref] [end_ref]"
      echo ""
      echo "Generates Markdown build notes linked to Jira from git commits."
      echo ""
      echo "Options:"
      echo "  -o, --output <file>    Save output to specified file"
      echo "  -u, --unique           Deduplicate by Jira ticket key"
      echo "  -h, --help             Display this help message"
      exit 0
      ;;
    *)
      POSITIONAL_ARGS+=("$1")
      shift
      ;;
  esac
done

# Navigate to git root
GIT_ROOT="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
cd "$GIT_ROOT"

# Determine commit range
if [ ${#POSITIONAL_ARGS[@]} -ge 1 ]; then
  START_REF="${POSITIONAL_ARGS[0]}"
else
  START_REF="$(git log --grep="Next version" -i -n 1 --format="%H")"
  if [ -z "$START_REF" ]; then
    echo "❌ Error: No commit found matching 'Next version'." >&2
    echo "Please specify a starting commit/tag: $0 <start_ref>" >&2
    exit 1
  fi
fi

if [ ${#POSITIONAL_ARGS[@]} -ge 2 ]; then
  END_REF="${POSITIONAL_ARGS[1]}"
else
  END_REF="HEAD"
fi

# Extract messages from commits on the first-parent branch.
# Handles:
# 1. PR merge commits (subject: Merge pull request #... -> ticket/title is in body)
# 2. Regular commits (subject starts with ticket key)
extract_notes() {
  git log --ancestry-path --reverse "${START_REF}..${END_REF}" --format="===SUBJ===%n%s%n===BODY===%n%b%n===COMMIT_END===" | \
  awk -v base_url="$JIRA_BASE_URL" -v dedup="$DEDUPLICATE" '
  BEGIN {
    in_subj = 0
    in_body = 0
  }
  /^===SUBJ===$/ {
    in_subj = 1
    in_body = 0
    subj = ""
    body = ""
    next
  }
  /^===BODY===$/ {
    in_subj = 0
    in_body = 1
    next
  }
  /^===COMMIT_END===$/ {
    in_subj = 0
    in_body = 0

    target = ""
    if (subj ~ /^[A-Za-z]+-[0-9]+/) {
      target = subj
    } else {
      n = split(body, lines, "\n")
      for (i = 1; i <= n; i++) {
        gsub(/^[ \t]+|[ \t]+$/, "", lines[i])
        if (lines[i] ~ /^[A-Za-z]+-[0-9]+/) {
          target = lines[i]
          break
        }
      }
    }

    if (target != "") {
      match(target, /^[A-Za-z]+-[0-9]+/)
      ticket = substr(target, RSTART, RLENGTH)
      desc = substr(target, RSTART + RLENGTH)
      gsub(/^[ :]+/, "", desc)

      if (dedup == "true") {
        if (seen[ticket]) next
        seen[ticket] = 1
      }
      print "[" ticket "](" base_url "/" ticket ") " desc
    }
    next
  }
  {
    if (in_subj) {
      if (subj == "") subj = $0; else subj = subj "\n" $0
    } else if (in_body) {
      if (body == "") body = $0; else body = body "\n" $0
    }
  }
  '
}

NOTES="$(extract_notes)"

if [ -z "$NOTES" ]; then
  echo "⚠️ No ticket commits found between $START_REF and $END_REF." >&2
  exit 0
fi

echo "$NOTES"

if [ -n "$OUTPUT_FILE" ]; then
  echo "$NOTES" > "$OUTPUT_FILE"
  echo "Build notes saved to $OUTPUT_FILE" >&2
fi
