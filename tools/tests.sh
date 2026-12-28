#!/bin/bash
# tests.sh <mod folder> <log folder> [seconds per file] [at a time] [name pattern]: each test file in a folder of its own, all time-limited
M=$(cd "$1" && pwd); L=$2; T=${3:-50}; N=${4:-5}; P=${5:-.}; TOOLS=$(cd "$(dirname "$0")" && pwd); mkdir -p "$L"
W=$(mktemp -d "${TMPDIR:-/tmp}/ollie-tests.XXXXXX"); trap 'rm -rf "$W"' EXIT; export M L T W TOOLS
one() { b=$(basename "$1" .test.tsx); d=$W/$b; mkdir -p "$d/hooks"; cp -R "$M/.claude-plugin" "$M/types" "$M/tsconfig.json" "$d/"
  find "$M/hooks" -maxdepth 1 -type f ! -name '*.test.tsx' -exec cp {} "$d/hooks/" \; ; cp "$1" "$d/hooks/"
  rm -f "$L/$b.txt"; perl "$TOOLS/limit.pl" "$T" claude plugin test "$d" > "$L/$b.txt" 2>&1; c=$?
  echo "$b exit=$c pass=$(grep -c '^(pass)' "$L/$b.txt") fail=$(grep -c '^(fail)' "$L/$b.txt")"; }
export -f one; rm -f "$L/summary"
ls "$M"/hooks/*.test.tsx | grep -E "$P" | xargs -P "$N" -I{} bash -c 'one "$1"' _ {} | sort > "$L/summary"
grep -v 'exit=0' "$L/summary"; awk '{split($3,p,"=");split($4,f,"=");a+=p[2];b+=f[2]} END{print NR" files, "a" pass, "b" fail"}' "$L/summary"
