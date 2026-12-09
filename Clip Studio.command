#!/bin/bash
# Double-click to open Clip Studio. Restarts it if it's already running,
# unless it's in the middle of a download or transcription.
cd "$(dirname "$0")"
PORT="${PORT:-8765}"
PAGE="http://localhost:$PORT"
PYTHON=/Library/Frameworks/Python.framework/Versions/3.12/bin/python3

running="$(lsof -tiTCP:"$PORT" -sTCP:LISTEN)"
if [ -n "$running" ]; then
  if curl -s "$PAGE/api/state" | grep -qE '"(job|download)": "(loading|transcribing|downloading)'; then
    echo "Clip Studio is busy with a video, so it was left running."
    open "$PAGE"
    exit
  fi
  if ! ps -o command= -p "$running" | grep -q 'clipper/server.py'; then
    echo "Another program is using port $PORT, so Clip Studio can't start."
    exit 1
  fi
  kill "$running"
  while lsof -tiTCP:"$PORT" -sTCP:LISTEN > /dev/null; do sleep 0.2; done
fi

(until curl -s -o /dev/null "$PAGE"; do sleep 0.2; done; open "$PAGE") &
echo "Keep this window open while you use Clip Studio."
exec "$PYTHON" tools/clipper/server.py
