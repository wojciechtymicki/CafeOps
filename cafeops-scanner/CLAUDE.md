# CafeOps Scanner (Dock Scanner)

## Functional spec

`docs/spec/` is the source of truth for app behavior: screens, flows, states, business rules and data. Start at `docs/spec/00-overview.md`.

- Implement behavior from the spec, not from the prototype's sample data or simulated logic. The overview lists what is excluded.
- Rules tagged **[inferred]** and items under **Open questions** are not settled. Confirm them before building on them.
- When the design changes (Claude Design project `Dock Scanner.dc.html`, local copy in `design/`), update the affected spec files in the same change:
  - update the source date in `00-overview.md`;
  - keep the consolidated open-questions table in sync with the per-file lists.
