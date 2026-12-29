# Repository Guidelines

## Routine Verification Checks

Before committing or finishing any code change, run all routine checks:

```sh
bun run check
```

This runs:

1. `bun fmt --check` (`bun fmt --no-script --check`) — zero unformatted files.
2. `bun lint` (`bun lint --no-script --type-aware --max-warnings 0`) — zero errors and zero warnings.
3. `bun run typecheck` (`bun check --no-script`) — strict TypeScript check.
4. `bun test` — unit, simulation, CSP, and SSR render tests.
5. `bun run build` — production SPA bundle verification.

## Key Constraints

- **Strict CSP (`connect-src 'none'`, no inline styles):** Do not emit inline `style="..."` attributes in rendered JSX; put styling in the `src/client/styles/*.css` partials imported by `src/client/styles/theme.css`.
- **Keep `bun lint` clean:** Fix warnings rather than suppressing them.
- **Shared primitives & safety:** Reuse `ModalDialog`, `DrawerPicker`, `src/client/lib/storage.ts`, `src/client/lib/svgTrigger.ts`, and `src/client/hooks/useDropdownMenu.ts`; guard dynamic record lookups with `Object.hasOwn`; preserve `ErrorBoundary` at the React root.
