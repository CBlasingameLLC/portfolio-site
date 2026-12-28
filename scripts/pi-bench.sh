#!/usr/bin/env bash
# Measures what the music server can carry and prints the JSON for src/data/pi.json. Run it on the Pi; it takes a minute or two:
#   bash pi-bench.sh [music folder] > pi.json        (default folder: /srv/music/library)
# It only reads the library. Host names, addresses, serial numbers and song names are never printed.
set -euo pipefail
lib=${1:-/srv/music/library}
[ -d "$lib" ] || { echo "Not a folder: $lib. Add your music folder at the end of the command." >&2; exit 1; }
say() { echo "$*" >&2; }
temp() { [ -r /sys/class/thermal/thermal_zone0/temp ] && awk '{printf "%.0f", $1 / 1000}' /sys/class/thermal/thermal_zone0/temp || echo null; }

model=$(uname -m); [ -r /proc/device-tree/model ] && model=$(tr -d '\0' < /proc/device-tree/model)
memory=$(awk '/MemTotal/ {printf "%.0f", $2 / 1000 / 1000}' /proc/meminfo)
idle=$(temp)

say "Counting songs..."
read -r songs gb < <(find "$lib" -type f \( -iname '*.flac' -o -iname '*.mp3' -o -iname '*.m4a' -o -iname '*.ogg' -o -iname '*.opus' -o -iname '*.wav' \) -printf '%s\n' | awk '{n++; b += $1} END {printf "%d %.0f\n", n, b / 1e9}')

say "Reading from the drive..."
# Up to 40 of the largest files, read past the page cache, so the drive itself is timed.
list=$(mktemp); trap 'rm -f "$list"' EXIT
find "$lib" -type f -size +4M -printf '%s\t%p\0' | sort -z -rn | sed -z -n '1,40p' | cut -z -f2- > "$list"
bytes=0; start=$(date +%s.%N)
while IFS= read -r -d '' f; do
  dd if="$f" of=/dev/null bs=4M iflag=direct status=none 2>/dev/null || dd if="$f" of=/dev/null bs=4M status=none
  bytes=$((bytes + $(stat -c %s "$f")))
done < "$list"
drive=$(awk -v b="$bytes" -v s="$start" -v e="$(date +%s.%N)" 'BEGIN {if (b > 0) printf "%.0f", b / 1e6 / (e - s); else print "null"}')

dev=$(awk '$2 == "00000000" && !d {d = $1} END {print d}' /proc/net/route)
link=Ethernet; mbps=null
if [ -n "$dev" ] && [ -d "/sys/class/net/$dev/wireless" ]; then
  link=Wi-Fi; mbps=$(iw dev "$dev" link 2>/dev/null | awk '/tx bitrate/ {printf "%.0f", $3}' || true)
elif [ -n "$dev" ]; then mbps=$(cat "/sys/class/net/$dev/speed" 2>/dev/null || true); fi
[[ "$mbps" =~ ^[0-9]+$ ]] || mbps=null

convert=null; load=$idle
if command -v ffmpeg > /dev/null; then
  say "Converting to MP3 128 kbps, two songs at once, as the server does..."
  job() { nice -n 10 ffmpeg -v error -f lavfi -i "anoisesrc=r=44100:d=600:a=0.3" -ac 2 -b:a 128k -f mp3 -y /dev/null; }
  start=$(date +%s.%N); job & a=$!; job & b=$!; wait "$a" "$b"
  convert=$(awk -v s="$start" -v e="$(date +%s.%N)" 'BEGIN {printf "%.0f", 1200 / (e - s)}'); load=$(temp)
else say "ffmpeg is not installed, so conversion is not measured."; fi

cat <<JSON
{
  "updated": "$(date +%F)",
  "model": "$model",
  "memoryGB": $memory,
  "driveMBs": $drive,
  "link": "$link",
  "linkMbps": $mbps,
  "convertX": $convert,
  "songs": $songs,
  "libraryGB": $gb,
  "idleC": $idle,
  "loadC": $load
}
JSON
