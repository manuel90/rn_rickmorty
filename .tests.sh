#!/bin/sh

performInteTests="no"


while [ $# -gt 0 ]; do
  case "$1" in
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

if [ "$performInteTests" == "yes" ]; then
  echo "Running integration tests..."
  npm run test:integration
  testi_exit_code=$?

  if [ $testi_exit_code -ne 0 ]; then
    echo "❌ Error: npm run test:integration failed. Stopping PR creation."
    echo "**********************************************************************"
    echo "**********************************************************************"
    exit 1
  fi
fi


