#!/bin/sh
# Install spaCy's French model, trying again when the download fails.
#
# `spacy download` first asks GitHub for a table of versions and then fetches the
# wheel. On 24, 25 and 26 Dec 2026 that table answered 503, the last time through
# five tries, while the wheel itself was there. So the version is named here and the
# table is not asked. The pause doubles: 10, 20, 40 and 80 seconds between five tries.
# When the last one fails, so does this script; nothing goes on without the model.
#
# VERSION goes with the spaCy in constraints.txt: the same first two numbers
# (tests/test_spacy_model_install.py).
#
# PYTHON: the interpreter to install for.
# SPACY_MODEL_DIR: a folder that keeps the wheel (CI caches it); a wheel that is
# already there is installed without the network.
set -u

MODEL=fr_core_news_sm
VERSION=3.8.0
WHEEL="$MODEL-$VERSION-py3-none-any.whl"
URL="https://github.com/explosion/spacy-models/releases/download/$MODEL-$VERSION/$WHEEL"
PYTHON="${PYTHON:-python}"
TRIES=5
pause=10

dir="${SPACY_MODEL_DIR:-}"
if [ -z "$dir" ]; then
  dir="$(mktemp -d)" || exit 1
  trap 'rm -rf "$dir"' EXIT
fi

try=1
while :; do
  if [ -f "$dir/$WHEEL" ] || "$PYTHON" -m pip download --no-deps -d "$dir" "$URL"; then
    "$PYTHON" -m pip install --no-deps "$dir/$WHEEL" && exit 0
    rm -f "$dir/$WHEEL" # a broken file is not worth a second try
  fi
  if [ "$try" -ge "$TRIES" ]; then
    echo "$MODEL: download failed $TRIES times, giving up" >&2
    exit 1
  fi
  echo "$MODEL: try $try of $TRIES failed, next one in ${pause}s" >&2
  sleep "$pause"
  try=$((try + 1))
  pause=$((pause * 2))
done
