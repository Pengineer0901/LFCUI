#!/bin/bash

# Package Leadership Systems MongoDB Project for Download

echo "📦 Packaging Leadership Systems MongoDB Project..."

PROJECT_NAME="leadership-systems-mongodb"
OUTPUT_DIR="/tmp"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
ARCHIVE_NAME="${PROJECT_NAME}_${TIMESTAMP}"

# Create archive excluding unnecessary files
echo "Creating archive..."

tar -czf "${OUTPUT_DIR}/${ARCHIVE_NAME}.tar.gz" \
  --exclude='node_modules' \
  --exclude='dist' \
  --exclude='build' \
  --exclude='.git' \
  --exclude='.DS_Store' \
  --exclude='*.log' \
  --exclude='uploads' \
  -C .. \
  project

if [ $? -eq 0 ]; then
    echo "✅ Archive created successfully!"
    echo ""
    echo "📍 Location: ${OUTPUT_DIR}/${ARCHIVE_NAME}.tar.gz"
    echo "📏 Size: $(du -h ${OUTPUT_DIR}/${ARCHIVE_NAME}.tar.gz | cut -f1)"
    echo ""
    echo "To extract on your local machine:"
    echo "  tar -xzf ${ARCHIVE_NAME}.tar.gz"
    echo "  cd project"
    echo "  npm install"
    echo ""
    echo "Then follow QUICK_START.md for setup instructions!"
else
    echo "❌ Error creating archive"
    exit 1
fi
