#!/bin/bash
# tests.sh <mod folder> [seconds per file] [at a time] [name pattern]: each test file in a folder of its own, all time-limited
# What they print goes to a new folder, so nothing that is there already is touched. It is kept, and named, if any of them fails.
M=$(cd "$1" && pwd) || exit 1; T=${2:-50}; N=${3:-5}; P=${4:-.}; TOOLS=$(cd "$(dirname "$0")" && pwd)
W=$(mktemp -d "${TMPDIR:-/tmp}/ollie-tests.XXXXXX") || exit 1; trap 'rm -rf "$W"' EXIT
L=$(mktemp -d "${TMPDIR:-/tmp}/ollie-test-logs.XXXXXX") || exit 1; export M L T W TOOLS
one() { b=$(basename "$1" .test.tsx); d=$W/$b; mkdir -p "$d/hooks"; cp -R "$M/.claude-plugin" "$M/types" "$M/tsconfig.json" "$d/"
  find "$M/hooks" -maxdepth 1 -type f ! -name '*.test.tsx' -exec cp {} "$d/hooks/" \; ; cp "$1" "$d/hooks/"
  perl "$TOOLS/limit.pl" "$T" claude plugin test "$d" > "$L/$b.txt" 2>&1; c=$?
  echo "$b exit=$c pass=$(grep -c '^(pass)' "$L/$b.txt") fail=$(grep -c '^(fail)' "$L/$b.txt")"; }
export -f one
ls "$M"/hooks/*.test.tsx | grep -E "$P" | xargs -P "$N" -I{} bash -c 'one "$1"' _ {} | sort > "$L/summary"
if grep -v 'exit=0' "$L/summary"; then echo "what they printed: $L"; KEEP=1; fi
awk '{split($3,p,"=");split($4,f,"=");a+=p[2];b+=f[2]} END{print NR" files, "a+0" pass, "b+0" fail"}' "$L/summary"
[ -n "$KEEP" ] || rm -rf "$L"
