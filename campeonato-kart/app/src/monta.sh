#!/bin/sh
# Empacota src/. Uso: sh src/monta.sh [app|novas|piloto|cena|guia]  (sem alvo = todos). Antes: npm install
node "$(dirname "$0")/monta.mjs" "$@"
