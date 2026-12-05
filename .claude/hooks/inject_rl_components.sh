#!/usr/bin/env bash
# UserPromptSubmit hook: inject a compact reuse-first reminder on every prompt
# so the "check rl_components first" rule survives long sessions and context
# compaction. The envelope explicitly marks it as an automated nudge — not
# user input — so the agent weighs it and skips it when irrelevant.
set -euo pipefail

cat <<'EOF'
<project-reminder source=".claude/hooks/inject_rl_components.sh" injected-on="every-prompt">
Automated nudge. Apply it when relevant to the
current task; otherwise ignore it — no acknowledgement needed.
Reuse-first, cheapest source first: before building ANY component, chart, icon,
hook, utility, or formula, grep THIS repo for an existing implementation. If
that comes up empty and the thing is a genuinely shared atom, check
rl_components (a clone in the parent directory if present, else
https://github.com/superover-googly/rl_components) and adapt a match instead of
writing it from scratch. Skip the network hop for app-specific glue. Full
rules: AGENTS.md § "Reusable Components Library".
</project-reminder>
EOF
