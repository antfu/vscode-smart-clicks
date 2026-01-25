#!/bin/bash
set -e

echo "🔧 Generating proper test.patch..."

# Reset everything
git reset HEAD 2>/dev/null || true

# Create test.sh if it doesn't exist
if [ ! -f test.sh ]; then
cat > test.sh << 'EOF'
#!/bin/bash
set -e

MODE=${1:-new}

if [ "$MODE" = "base" ]; then
  echo "Running base mode tests (should fail - feature not implemented)..."
  npm test -- --run 2>&1 | tee test_output.txt || true
  
  if grep -q "✓.*color handler" test_output.txt; then
    echo "❌ Base mode: Color tests should not pass without implementation"
    exit 1
  fi
  
  echo "✅ Base mode: Tests behave as expected (feature missing)"
  exit 0

elif [ "$MODE" = "new" ]; then
  echo "Running new mode tests (should pass with implementation)..."
  npm test -- --run
  
  if ! npm test -- --run 2>&1 | grep -q "color handler"; then
    echo "❌ New mode: Color handler tests not found"
    exit 1
  fi
  
  echo "✅ New mode: All tests pass with implementation"
  exit 0

else
  echo "Usage: $0 [base|new]"
  echo "  base - Run tests without solution (should fail/be absent)"
  echo "  new  - Run tests with solution (should pass)"
  exit 1
fi
EOF
chmod +x test.sh
fi

# Add test files
git add test.sh
git add src/test/color.test.ts

# Generate test.patch
git diff --cached > test.patch

echo "✅ test.patch generated"

# Reset
git reset HEAD

# Verify
echo ""
echo "📋 Patch contents:"
grep "^diff --git" test.patch || echo "No files in patch!"

echo ""
echo "📊 Patch stats:"
git apply --stat test.patch 2>/dev/null || echo "Could not generate stats"
