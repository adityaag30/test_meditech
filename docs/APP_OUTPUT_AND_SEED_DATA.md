# Public app output and synthetic seed data

These requirements apply when implementing an app and before declaring it ready for
evaluation or deployment. The initial scaffold is deliberately empty; neutral copy
does not implement product workflows or supply product data.

## Product output

- Use the actual product name in page titles, metadata, headings, tooltips, accessible
  names, error/status messages, downloads, API paths/tags/summaries/descriptions,
  field names/values, tables/columns/enums, storage/cookie keys, served filenames,
  MCP names and schema examples. Name new surfaces by product meaning.
  Never reveal that the running app is a reproduction. Do not use clone, mock,
  stub, fake, dummy, demo, sandbox, simulated, synthetic, seeded, placeholder,
  prototype/POC, harness, grader, rl/RL env, "the reference", "captured",
  "this environment", "this build" or "out of scope" to describe this implementation.
  If a feature is not built, use truthful product wording or omit the explanation;
  keep gap/source/deviation notes in `docs/` only. Preserve legitimate
  product concepts (for example, a flight simulator) and truthful availability,
  payment and delivery limitations. Do not turn an unavailable action into a false
  success merely by changing its text.
- Keep repository names, app keys, environment aliases and control-plane contracts
  stable. Internal instructions, comments and test fixtures may discuss evaluation;
  do not copy that language into runtime output or apply a blanket source keyword ban.
- Use structured, context-aware serialization for product names in JS/TS, HTML, JSON,
  YAML and environment files. Test apostrophes, quotes, ampersands, Unicode and
  template delimiters. Local development listener and proxy ports must agree;
  Docker retains its published port 80 and internal frontend/backend 3000/8000.
- Validate the final browser UI and accessibility tree, title/meta information,
  API/OpenAPI output and actual golden-path/edge-case workflows. A label cleanup or
  a passing linter is not proof that a control works or data persists.

## Product seed data

- Generate fictional personas and organizations for this app; do not copy, infer or
  reconstruct a real person's identity or private contact details. Do not use names
  such as Demo User, Test User, User 1, John Doe or repeated numbered variants, or
  lorem/placeholder text as product records. Internal test fixtures are separate.
- Keep identities consistent across related entities and tables. Use valid foreign
  keys, plausible distributions, meaningful activity/content, consistent units and
  currencies, varied histories, and coherent dates (`created_at <= updated_at`,
  start <= end). Match the reference product's realistic workload and entity ratios;
  increasing a row count with mechanical repetition is not sufficient.
- Model-visible records and schema examples must not use example.com/example.org/
  example.net, placeholder.email, localhost, `.local`, `.clone.test`, or invented
  addresses on an unverified live domain. Do not substitute a real person's email.
- Prefer an explicitly approved, controlled domain with outbound delivery disabled.
  If none is supplied, use a reserved, non-delivering `.invalid` domain with a
  coherent fictional organization, for example `billing@mapleharbor.invalid`.
  This is a safety fallback, not a promise of a live or indistinguishable mailbox;
  record the domain-policy limitation in `docs/domain/KNOWN_GAPS.md`. Never invent
  ownership of a plausible live domain to hide that limitation.
- Treat phone numbers, links, postal addresses and payment details with the same
  care: use approved safe fixtures or non-deliverable destinations, never real
  customer/recipient details. Keep outbound mail/SMS/payment integrations disabled
  or routed to an explicitly authorized sink while seeding and validating.
- Do not fall back to canned data on an empty/error response. Supply real
  app-specific seeders; an empty starter is not a populated product dataset.
- Before readiness, inspect samples and full-dataset distributions for placeholders,
  repeated content/identities, giveaway domains, invalid relationships, date/order
  violations and unrealistic volumes. Verify persistence through the real API/UI
  and query the database to confirm writes. Report remaining limitations truthfully.
