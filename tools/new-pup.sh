#!/bin/bash
# new-pup.sh <Name> <new folder>: makes the same mod for another dog, in a folder of its own beside this one. See BUSY-PUP.md.
# Everything is looked at before anything is written, and the folder only gets its name once all of it is there.
set -euo pipefail
export LC_ALL=C
unset CDPATH GIT_DIR GIT_WORK_TREE GIT_INDEX_FILE
stop() { echo "$1 Nothing was made." >&2; exit 1; }

[ $# -eq 2 ] && [ -n "$2" ] || stop 'Give the name of the dog and a new folder, like this: bash tools/new-pup.sh Biscuit "../busy-biscuit" (keep the quotes if there are spaces in it).'
case $1 in '' | *[!A-Za-z]*) stop "The name has to be one word, with only the letters A to Z." ;; esac
[ ${#1} -le 12 ] || stop "The name can have 12 letters at the most, or it doesn't fit in the wardrobe."
name=$(printf %s "$1" | tr A-Z a-z)
Name=$(printf %.1s "$1" | tr a-z A-Z)${1:1}

from=$(cd -- "$(dirname -- "$0")/.." && pwd -P)
[ "$(git -C "$from" rev-parse --show-toplevel 2>/dev/null)" -ef "$from" ] || stop "$from is not a git project, so there is nothing to copy from."
case $name in
  ollie) stop "$Name is the dog that is here already." ;;
  # What the mod says itself, about Claude, the pups or a part of them: with a dog of that name nobody could tell which is meant.
  # (The brackets keep the name of the original out of this file: only the README has it.)
  claude | cla[w]d | busy | dog | dogs | pup | pups | puppy | helper | mini | look | part | paw | frame) stop "$Name is a word this mod uses for something else. Pick another name." ;;
  # `/<name>` opens the wardrobe, and these open something else.
  agents | bug | clear | color | compact | config | context | copy | cost | diff | doctor | exit | export | fast | help | hooks | init | login | logout | mcp | memory | model | permissions | plan | plugin | quit | resume | review | rewind | skills | stats | status | tasks | theme | tui | upgrade | usage | vim) stop "/$name is a command of Claude Code itself. Pick another name." ;;
esac
# The file that draws him is named after him, and so is what is in it. Neither may be there twice.
if ls "$from/hooks/$name".* >/dev/null 2>&1 || grep -qw "$Name" "$from/hooks/ollie.tsx"; then stop "$Name is a word this mod's code uses for something else. Pick another name."; fi

if [ -e "$2" ] || [ -L "$2" ]; then stop "$2 is there already. Give a folder that isn't."; fi
into=$(cd -- "$(dirname -- "$2")" 2>/dev/null && pwd -P) || stop "The folder that $2 should go in isn't there."
up=$into
while [ "$up" != / ]; do
  if [ "$up" -ef "$from" ]; then stop "The new folder can't be inside this one."; fi
  up=$(dirname "$up")
done
[ -w "$into" ] || stop "Nothing can be written in $into."
git -C "$into" var GIT_COMMITTER_IDENT >/dev/null 2>&1 || stop "Git doesn't know who you are yet. Set user.name and user.email first, with git config --global."
to=${into%/}/$(basename -- "$2")

work=$(mktemp -d "${into%/}/.busy-$name.XXXXXX")
trap 'code=$?; rm -rf "$work"; [ $code -eq 0 ] || echo "That went wrong, and what was made so far is gone again." >&2' EXIT
trap 'exit 1' HUP INT TERM
new=$work/new
mkdir "$new"
# This script and its guide stay here, and so does the line about them in the README. In a copy there would be a word like "max" to replace, and code is full of those.
git -C "$from" archive HEAD -- . ':(exclude)tools/new-pup.sh' ':(exclude)BUSY-PUP.md' | tar -xf - -C "$new"
cd "$new"
# Both ways to write it at once, or the second would find itself in what the first has put there, as for a Mollie.
find . -type f ! -name '*.png' ! -name '*.gif' -exec env Name="$Name" name="$name" perl -pi -e 's/(ollie)/$1 eq "ollie" ? $ENV{name} : $ENV{Name}/gie; s/"maltipoo", //; s/Maltipoo/dog/g' {} +
# Neither is the new dog on GitHub, so its README starts with how to load it from a folder.
perl -0pi -e 's/\n[^\n]*BUSY-PUP\.md[^\n]*\n//; s/## Install him\n.*?(?=## )//s' README.md
named=$(find . -name '*ollie*')
while IFS= read -r old; do last=${old##*/}; mv "$old" "${old%/*}/${last/ollie/$name}"; done <<<"$named"
git init -q -b main
git add -A
git commit -q -m "Busy $Name, a dog on the message box"
cd "$into"
# Somebody else may have made one by now, and this would go inside it.
if [ -e "$to" ]; then exit 1; fi
mv "$new" "$to"

cat <<END
Busy $Name is in $to
He still looks like the dog he was made from. Change that in $to/hooks/dog.ts
Then draw his icon: node "$to/tools/draw-icon.mjs"
And the pictures in his README, which still show Ollie: bash "$to/tools/gifs.sh"
And have a look at him: claude --plugin-dir "$to"
END
