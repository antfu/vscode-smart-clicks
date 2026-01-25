#!/bin/bash
set -e

MODE=${1:-new}

if [ "$MODE" = "base" ]; then
  echo "Running base mode (existing tests only)..."
  
  # Run only existing tests, exclude new color tests
  npm test -- --run --exclude='**/color.test.ts'
  
  echo "PASS: Base mode complete"
  exit 0

elif [ "$MODE" = "new" ]; then
  echo "Running new mode (color tests only)..."
  
  if [ ! -f "src/rules/color.ts" ]; then
    echo "FAIL: New mode - src/rules/color.ts not found"
    exit 1
  fi
  
  npm test -- --run src/test/color.test.ts
  
  echo "PASS: New mode - Color tests passed"
  exit 0

else
  echo "Usage: $0 [base|new]"
  exit 1
fi
