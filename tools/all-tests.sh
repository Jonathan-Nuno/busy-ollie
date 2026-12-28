#!/bin/bash
# all-tests.sh <mod folder> [name pattern]: every test file by itself, six at a time, 90 s each.
# Prints one line, "<files> files, <n> pass, 0 fail", and exits 0. A failure or a file that ran out of time is named first, with the folder that has what it printed, and it exits 1.
T=$(cd "$(dirname "$0")" && pwd)
out=$(bash "$T/tests.sh" "$1" 90 6 "${2:-.}"); echo "$out"
[ "$(echo "$out" | wc -l)" -eq 1 ] && echo "$out" | grep -q " pass, 0 fail$" && ! echo "$out" | grep -q "^0 files"
