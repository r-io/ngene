#!/bin/bash

# Dependencies
command -v lando >/dev/null 2>&1 || { echo "Lando is required to run this script, see https://lando.dev/"; exit 1; }

declare LOCAL_SITE_DOMAIN="project-name.lndo.site"

# start dev instance
lando start || { echo >&2 "Failed to start Lando"; exit 1; }

# open in browser
if [[ -z ${RUN_SH_NO_AUTO_BROWSER} ]]; then
    echo "Opening in browser..."
    xdg-open "https://${LOCAL_SITE_DOMAIN}" 2>/dev/null \
    || open "https://${LOCAL_SITE_DOMAIN}" 2>/dev/null \
    || `#WSL` cmd.exe /C start "https://${LOCAL_SITE_DOMAIN}" 2>/dev/null \
    || echo "I guess not opening in browser :("
fi