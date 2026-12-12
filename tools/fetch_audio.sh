#!/usr/bin/env bash
# Downloads every ayah of one everyayah.com reciter into audio/<name>/ and writes sizes.json
set -euo pipefail
SRC="$1"; NAME="$2"
OUT="audio/$NAME"; mkdir -p "$OUT"
python3 - "$OUT" > /tmp/list.txt <<'PY'
import json,sys
q=json.load(open("quran.json"))
for s,su in enumerate(q,1):
    for a in range(1,len(su["v"])+1):
        print(f"{s:03d}{a:03d}")
PY
dl(){ f="$OUT/$1.mp3"; [ -s "$f" ] && return 0
  curl -fsSL --retry 6 --retry-delay 3 --retry-all-errors -o "$f.part" "https://everyayah.com/data/$SRC/$1.mp3" && mv "$f.part" "$f"; }
export -f dl; export OUT SRC
xargs -a /tmp/list.txt -P 12 -I{} bash -c 'dl {}'
missing=$(while read id; do [ -s "$OUT/$id.mp3" ] || echo "$id"; done < /tmp/list.txt | wc -l)
echo "missing: $missing"; [ "$missing" -eq 0 ]
python3 - "$OUT" <<'PY'
import json,os,sys
out=sys.argv[1]; q=json.load(open("quran.json"))
sizes=[sum(os.path.getsize(f"{out}/{s:03d}{a:03d}.mp3") for a in range(1,len(su["v"])+1)) for s,su in enumerate(q,1)]
json.dump(sizes,open(f"{out}/sizes.json","w"))
print("total MB",sum(sizes)/1e6)
PY
