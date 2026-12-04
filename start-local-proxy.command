#!/bin/sh
cd "$(dirname "$0")"
PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
export PATH
exec node start-local-proxy.js
