#!/usr/bin/env bash
# For each reciter: does the file exist, and does the server allow the app to save it (CORS)?
out=tools/sources.txt; : > "$out"
for r in Ghamadi_40kbps Alafasy_128kbps Alafasy_64kbps Abdul_Basit_Murattal_192kbps Abdul_Basit_Murattal_64kbps Minshawy_Murattal_128kbps Husary_128kbps Husary_64kbps Abdurrahmaan_As-Sudais_192kbps Abdurrahmaan_As-Sudais_64kbps Saood_ash-Shuraym_128kbps Saood_ash-Shuraym_64kbps MaherAlMuaiqly128kbps Maher_AlMuaiqly_64kbps Yasser_Ad-Dussary_128kbps Nasser_Alqatami_128kbps Fares_Abbad_64kbps ahmed_ibn_ali_al_ajamy_128kbps Ahmed_ibn_Ali_al-Ajamy_64kbps_QuranExplorer.Com; do
  h=$(curl -s -o /dev/null -D - -H "Origin: https://grali0.github.io" "https://everyayah.com/data/$r/002255.mp3")
  code=$(echo "$h" | head -1 | tr -d '\r'); acao=$(echo "$h" | grep -i '^access-control-allow-origin' | tr -d '\r'); len=$(echo "$h" | grep -i '^content-length' | tr -d '\r')
  echo "$r | $code | $acao | $len" >> "$out"
done
cat "$out"
