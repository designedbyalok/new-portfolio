#!/bin/sh
# Packs each folder in skills/ into public/skills, for the download links on the
# site. Run after changing a skill: sh scripts/pack-skills.sh
set -eu
cd "$(dirname "$0")/.."; mkdir -p public/skills
for dir in skills/*/; do
  name="$(basename "$dir")"; find "$dir" -exec touch -t 202601010000 {} +
  rm -f "public/skills/$name.zip"
  (cd skills && find "$name" -type f ! -name .DS_Store | LC_ALL=C sort | zip -qX "../public/skills/$name.zip" -@)
  (cd skills && find "$name" -type f ! -name .DS_Store | LC_ALL=C sort | COPYFILE_DISABLE=1 tar --uid 0 --gid 0 --uname '' --gname '' -cf - -T -) | gzip -n9 > "public/skills/$name.tar.gz"
  echo "$name: $(du -h "public/skills/$name.zip" | cut -f1 | tr -d ' ')"
done
