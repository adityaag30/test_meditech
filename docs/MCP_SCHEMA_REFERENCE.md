# MCP / API Schema Reference

- **Status:** pending-intake
- **Reference app:** _(not yet identified — run `/schema-intake`)_
- **Vendor URL:** _(unknown)_
- **Last updated:** (never)
- **Updated by:** (nobody yet)
- **Precedence:** FIDELITY-FIRST — see `AGENTS.md` › _Schema Source of Truth_

> This file is the **single source of truth** for the eventual MCP tool / API contract of the app being cloned. Populate it by running the `/schema-intake` slash command inside this project in Claude Code.
>
> While **Status** is `pending-intake` or `none`, there is nothing to honor here — build the backend by reverse-engineering the reference network traffic exactly as before.

## Auth model

_(How the real app authenticates MCP / API calls — token, OAuth, session. Fill via `/schema-intake`.)_

## Entities / Resources

_(The core objects the app exposes and their relationships.)_

## MCP Tools

| Tool | Description | Input schema | Output schema |
| ---- | ----------- | ------------ | ------------- |
| _(none yet)_ | | | |

## Field notes

_(Per-field specifics that adapters get wrong: types, units, enum values,
nullability, id formats, timestamp formats.)_

## Conflicts vs. reference network format

When the golden MCP contract differs from the shape the reference web app sends
over the wire, record the delta here — **do not** change the web API. Each row
becomes one known, tested adapter mapping instead of a late surprise.

| Field / concept | Reference network shape | Golden MCP shape | Resolution / adapter |
| --------------- | ----------------------- | ---------------- | -------------------- |
| _(none recorded)_ | | | |

## Open questions

_(Anything unresolved that needs a human or a follow-up.)_

## Sources

See [`../mcp/SOURCES.md`](../mcp/SOURCES.md) for the hunt log. Raw provided
golden schemas live verbatim in [`../mcp/golden/`](../mcp/golden/);
machine-readable extractions in [`../mcp/schema/`](../mcp/schema/).
