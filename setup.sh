#!/bin/bash

# API Comparison Discovery Challenge Setup
# Activity 06: Compare and contrast different API designs

echo "🎯 Setting up API Comparison Discovery Challenge..."
echo ""

if [ ! -f "index.html" ]; then
    echo "❌ Error: Please run this script from the activity-06-comparison directory"
    exit 1
fi

echo "📚 Discovery Challenge Overview:"
echo "   🎯 Analyze and compare different API design patterns"
echo "   📊 Focus: API evaluation, performance comparison, design analysis"
echo "   🔬 Method: Comparative analysis and benchmarking"
echo ""

echo "🎓 DISCOVERY LEARNING OBJECTIVES:"
echo "   1. Research different API design philosophies"
echo "   2. Explore performance measurement techniques"
echo "   3. Investigate API documentation quality"
echo "   4. Master comparative analysis methods"
echo "   5. Build API evaluation frameworks"
echo ""

if command -v python3 &> /dev/null; then
    echo "🚀 Starting server at: http://localhost:8000"
    python3 -m http.server 8000
else
    echo "❌ Python not found. Use VS Code Live Server or similar."
fi

echo "✨ Become an API evaluation expert! 🎯"