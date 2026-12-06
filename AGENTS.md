# Repository Guidelines

## Routine Verification Checks

Before committing or finishing any code change, run all routine checks:

```sh
bun run check
```

This runs:
1. `bun lint` (`bun lint --no-script --type-aware --max-warnings 0`) — zero errors and zero warnings.
2. `bun run typecheck` (`tsc --noEmit`) — strict TypeScript check.
3. `bun test` — unit, simulation, CSP, and SSR render tests.
4. `bun run build` — production SPA bundle verification.

## Key Constraints

- **Strict CSP (no inline styles):** Do not emit inline `style="..."` attributes in rendered JSX; put styling in `src/client/styles/theme.css`.
- **Keep `bun lint` clean:** Fix warnings rather than suppressing them.
- **Shared primitives & safety:** Reuse `ModalDialog` and `DrawerPicker` for dialogs and dropdown pickers, guard dynamic record lookups with `Object.hasOwn`, and preserve `ErrorBoundary` at the React root.
