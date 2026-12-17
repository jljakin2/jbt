#!/bin/bash
# Prepares a Claude cloud session: installs dependencies.
# Does nothing on the owner's machine.
[ "${CLAUDE_CODE_REMOTE:-}" = "true" ] || exit 0
cd "${CLAUDE_PROJECT_DIR:-.}" || exit 1
[ -d node_modules ] || npm ci
exit 0
