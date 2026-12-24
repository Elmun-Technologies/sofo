#!/bin/bash
# Time to first full response per page against a running server: scripts/bench/pages.sh http://127.0.0.1:3200
B=${1:-http://127.0.0.1:3200}
M=$(curl -s "$B/api/search?q=kayip&lang=tr" | grep -o '/tr/film/[^"]*' | head -1)
T=$(curl -s "$B/api/search?q=gece&lang=tr&limit=12" | grep -o '/tr/dizi/[^"]*' | head -1)
for p in /tr /tr/filmler "/tr/filmler?sayfa=40" "/tr/filmler?dublaj=1" /tr/diziler /tr/anime /tr/cocuk /tr/turkce-dublaj /tr/turkce-altyazi /tr/netflix /tr/yeni-ve-ayrilanlar /tr/fragmanlar /tr/yakinda-dijitalde "$M" "$T" /tr/kisi/person-5 "/tr/ara?q=gece" "/api/search?q=gece&lang=tr" /sitemap.xml /en; do
  curl -s -o /dev/null -w "%{http_code} %{time_total}s %{size_download}B  $p\n" --max-time 30 "$B$p"
done
