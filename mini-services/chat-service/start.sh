#!/bin/bash
cd /home/z/my-project/mini-services/chat-service
while true; do
  echo "Starting chat service..."
  bun index.ts
  echo "Chat service exited, restarting in 2 seconds..."
  sleep 2
done
