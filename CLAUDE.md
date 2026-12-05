# CLAUDE.md

@AGENTS.md

All project instructions live in [AGENTS.md](AGENTS.md). Keep AGENTS.md canonical: add or change rules there, not here.

Its **Public app output and seed data** requirements apply to every framework.
Before UI/API copy or seed-data work, read the linked
[output and synthetic-data policy](docs/APP_OUTPUT_AND_SEED_DATA.md): no implementation
disclosures, placeholder identities or example.com emails in model-visible data;
use coherent fictional records and safe non-delivering contact destinations.
The imported section covers UI/accessibility/errors/titles and new API/schema,
storage/cookie, served-file and MCP names, with prohibited terms and examples.
Use product meaning and truthful availability copy; gap/source/deviation notes stay
in `docs/` only. "Mock contacts" → "Contacts"; "Out of scope for this demo" →
"Export is unavailable". Legitimate product terms remain valid; preserve existing
operational identifiers and API contracts.

`@AGENTS.md` is the only import in this repo, and deliberately so. Everything under
`docs/` — `DOMAIN_NOTES.md` and `docs/domain/*.md` above all — is *linked* from
AGENTS.md and read on demand. Those files grow with the project, so `@`-importing one
would inline the whole domain corpus into every session's system prompt, at a cost that
only ever goes up: a 20,000-line domain doc is roughly 300k tokens, in every session,
whether or not the work touches that area. **Link, never `@`.**
