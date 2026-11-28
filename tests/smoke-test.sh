#!/bin/sh
set -eu
BASE_URL="${BASE_URL:-http://127.0.0.1:8080}"
RESULTS="${RESULTS:-smoke-results.txt}"
: > "$RESULTS"
check() {
  description="$1"
  url="$2"
  if curl --fail --silent --show-error "$url" -o /dev/null; then
    printf 'PASS: %s (%s)\n' "$description" "$url" | tee -a "$RESULTS"
  else
    printf 'FAIL: %s (%s)\n' "$description" "$url" | tee -a "$RESULTS"
    exit 1
  fi
}
check 'Le frontend répond' "$BASE_URL/"
check 'L’API est en bonne santé' "$BASE_URL/api/health"
check 'La liste des annonces répond' "$BASE_URL/api/announcements"
check 'Les statistiques répondent' "$BASE_URL/api/announcements/stats"
printf '\nTous les smoke tests sont réussis.\n' | tee -a "$RESULTS"
