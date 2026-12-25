#!/bin/sh
# Install spaCy's French model, trying again when the download fails.
#
# `spacy download` first reads a table from GitHub and then fetches the wheel.
# On 24 and 25 Dec 2026 that table answered 503 for a moment: a whole CI run went
# red before any test had started, and a deploy waited for it. The pause doubles:
# 10, 20, 40 and 80 seconds between five tries. When the last one fails, so does
# this script; nothing goes on without the model.
#
# PYTHON: the interpreter to install for. SPACY_MODEL_PAUSE: the first pause.
set -u

MODEL=fr_core_news_sm
PYTHON="${PYTHON:-python}"
TRIES=5
pause="${SPACY_MODEL_PAUSE:-10}"

try=1
while :; do
  "$PYTHON" -m spacy download "$MODEL" && exit 0
  if [ "$try" -ge "$TRIES" ]; then
    echo "$MODEL: download failed $TRIES times, giving up" >&2
    exit 1
  fi
  echo "$MODEL: try $try of $TRIES failed, next one in ${pause}s" >&2
  sleep "$pause"
  try=$((try + 1))
  pause=$((pause * 2))
done
