#!/usr/bin/env bash
# UserPromptSubmit hook: remind Claude that an authoritative MCP/API schema
# contract exists, so the "check the schema source of truth before defining
# any schema" rule isn't forgotten across long conversations.
#
# Deliberately stays SILENT (emits nothing, adds zero context) unless the
# reference doc's Status is `golden` or `draft-reviewed` — i.e. there is
# actually a reviewed contract to honor. Apps with no docs / no golden schema
# (Status pending-intake / none) get no injection at all.
set -euo pipefail

DOC="${CLAUDE_PROJECT_DIR:-.}/docs/MCP_SCHEMA_REFERENCE.md"
[ -f "$DOC" ] || exit 0

# First "- **Status:**" line, value only, trimmed (strip the whole label prefix).
status="$(awk '/^- \*\*Status:\*\*/ {sub(/^- \*\*Status:\*\*[ \t]*/, ""); gsub(/[ \t]+$/, ""); print; exit}' "$DOC")"

case "$status" in
  golden|draft-reviewed) ;;
  *) exit 0 ;;
esac

printf '## Schema Source of Truth (reminder)\n'
printf 'An authoritative MCP/API contract exists for this app (status: %s). ' "$status"
printf 'Before defining or changing ANY schema (Pydantic, SQLAlchemy, TS interface, or MCP tool), '
printf 'consult docs/MCP_SCHEMA_REFERENCE.md — especially its "Conflicts vs. reference network format" table. '
printf 'Precedence is FIDELITY-FIRST: the web API keeps mirroring the reference 1:1; record any golden-vs-reference delta as a single documented adapter rather than changing the web API.\n'
