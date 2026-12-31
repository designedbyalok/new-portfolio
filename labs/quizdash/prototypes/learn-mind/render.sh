#!/bin/zsh
# Renders the rich drawings with a copy of the crayon skill whose paper grain is turned down, so small parts stay crisp.
# zsh render.sh <work folder> [name,name ...]   Without names it draws everything, six at a time.
SK="/Users/alokkumar/Dev Projects/Portfolio/.claude/skills/crayons/assets/detailed"; W=$1; cd "${0:h}"
mkdir -p $W/rich; [ -d $W/kit ] || { cp -R "$SK" $W/kit && sed -i '' 's/k = \[1, 1, .85, .5\]\[detail\]/k = .16/' $W/kit/blender/draw.py; }
if [ -n "$2" ]; then sets=("$2"); else sets=(${(f)"$(bun -e "import {art} from './rich.js'; const n=Object.keys(art); for(let i=0;i<n.length;i+=6) console.log(n.slice(i,i+6).join(','))")"}); fi
one() { bun $W/kit/blender/render.ts rich.js $W/rich --only "$1" >/dev/null </dev/null || echo "FAILED $1"; echo "$1" }
# two at a time: Blender uses several cores for each
for a b in $sets; do one $a & [ -n "$b" ] && one $b & wait; done
