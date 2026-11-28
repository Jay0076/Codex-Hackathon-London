#!/bin/zsh
# Start the isolated demo without installing packages or changing system settings.
cd -- "${0:A:h}" || exit 1
picca_node="$(command -v node 2>/dev/null)"
if [[ -z "$picca_node" ]]; then
  picca_node="$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node"
fi
if [[ ! -x "$picca_node" ]]; then
  print 'Node.js 22+ is needed. Ask your teammate to run: node server/index.js'
  read '?Press Enter to close.'
  exit 1
fi
exec "$picca_node" server/index.js

