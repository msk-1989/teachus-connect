#!/bin/bash
cd /home/z/my-project
export NODE_OPTIONS="--max-old-space-size=4096"
while true; do
  echo "Starting server at $(date)" >> dev.log
  npx next dev -p 3000 >> dev.log 2>&1
  EXIT_CODE=$?
  echo "Server exited with code $EXIT_CODE at $(date)" >> dev.log
  echo "Restarting in 5 seconds..." >> dev.log
  sleep 5
  # Clean cache to avoid stale data
  rm -rf /home/z/my-project/.next/cache 2>/dev/null
done
