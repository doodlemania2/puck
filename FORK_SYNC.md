# Fork of puckeditor/puck

This is the public Doodle Project fork of Puck (MIT). The church-specific blocks live in
STFoA-Church (`src/modules/sites/`), not here. This fork holds only changes that help every user.

## Where it lives

Forgejo (`git.cluster.thedoodleproject.net/doodlemania2/puck`) is canonical: push and open PRs there. GitHub `doodlemania2/puck` is a read-only push mirror; only `.github/workflows/publish.yml` runs on it. CI and the weekly sync live in `.forgejo/workflows/`.

## Branches

- `main`: a clean mirror of `upstream/main`. Never commit to it.
- `doodle`: `main` plus our patches and fork CI. This is the default working branch.

## Sync steps

1. `git fetch upstream`
2. `git checkout main && git merge --ff-only upstream/main && git push origin main`
3. `git checkout doodle && git rebase main`
4. Run `pnpm install --frozen-lockfile && pnpm test && pnpm build`.
5. Push `doodle`. Update the "Synced to" line below.

Synced to: upstream v0.24.3

## Publishing

- npm name: `@doodlemania/puck`, built from `packages/core`.
- The source name stays `@puckeditor/core`. The publish workflow renames it at build time.
- Consumers install it with an alias, so import paths do not change:
  `"@puckeditor/core": "npm:@doodlemania/puck@^0.24.2"`
- Release: push a tag `vX.Y.Z` on `doodle` to Forgejo. The mirror carries it to GitHub, where `publish.yml` runs. A manual run of the workflow is a dry run. The version comes from the tag.
- Auth: npm Trusted Publishing, no token. npm trusts GitHub Actions in `doodlemania2/puck`, workflow
  `publish.yml`, no environment. The job needs `id-token: write` and npm 11.5.1 or later, and publishes with
  `npm publish` (pnpm packs the tarball first). There is no `NPM_TOKEN` secret.
- Pre-release policy: a tag with a hyphen, such as `v0.25.0-doodle.1`, publishes under the `next`
  dist-tag. `latest` moves only on a plain `vX.Y.Z` tag. Consumers pin the exact version.
- Sync: the `Sync upstream` workflow (Forgejo) runs each Monday. It opens a pull request that merges the latest
  upstream release tag into `doodle`. On a conflict it opens an issue, or fails the run if Issues are off. It uses the
  repo secret `PUCK_SYNC_TOKEN`.

## Patches carried

List every patch here with its reason, so a rebase conflict is easy to judge.

1. `RichTextRenderFallback` (`packages/core/components/RichTextEditor/components/RenderFallback.tsx`):
   shows plain text only. Upstream injected the raw string with `dangerouslySetInnerHTML`, so a
   stored `<script>`, `javascript:` link or `onerror` handler reached server-rendered output.
   Test: `components/RichTextEditor/__tests__/render-fallback.spec.tsx`.
   v0.24.3 added its own `sanitizeFallbackHtml` (formatted, sanitized HTML) for this component. We keep the plain-text
   patch (stricter); the upstream sanitizer file is merged but unused, and upstream's component-level test for it is removed.
   Callers pass a `field` prop that the plain-text version ignores.

## Opt-outs from upstream

Dropped after merging v0.24.2 (Derek, 2026-11-30); re-apply on every sync:

- `logAgentMessage` (`lib/log-agent-message.ts`) and the `@vercel/detect-agent` dependency: a server
  console warning aimed at AI agents.
- `AGENTS.package.md` and the build/pack steps that ship `CLAUDE.md` / `AGENTS.md` in the package.

Kept on purpose: the `@puckeditor/core` CLI bin, and the Inter font from `cdn.puck.run`.

Pinned: `@puckeditor/cli` is an exact version, not `latest` (upstream publishes only canary builds of it, so we pin the one the lockfile resolved). Bump it by hand on a sync; never leave an unpinned dependency in the published package.

## Upstream PRs and fork-only changes carried (2026-11-30)

Drop each row once upstream releases it; the sync PR will then conflict or no-op on those files.

| Change                                                                                                                                                  | Upstream ref     | Status                                    |
| ------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- | ----------------------------------------- |
| Inline richtext keeps syncing after Cmd/Ctrl+Z                                                                                                          | puck#1939        | open PR, applied as-is                    |
| Inline richtext stable while resolving                                                                                                                  | puck#1876        | open PR, applied as-is                    |
| Nested slot identity kept when editing siblings                                                                                                         | puck#1937        | open PR, applied as-is                    |
| Slots named like a metadata key                                                                                                                         | puck#1919        | open PR, applied as-is                    |
| Initial history keeps loaded data on viewport select                                                                                                    | puck#1864        | open PR, applied as-is                    |
| Array/object focus while a subfield is focused                                                                                                          | puck#1872        | open PR, applied as-is                    |
| Fields panel rendered once                                                                                                                              | puck#1875        | open PR, applied as-is                    |
| Action bars mount on selection                                                                                                                          | puck#1936        | open PR, applied as-is                    |
| Nested change tracking for component props                                                                                                              | puck#1833        | open PR, applied as-is                    |
| `AutoField` respects a provided `id`                                                                                                                    | puck#1839        | open PR, re-implemented by hand (trimmed) |
| Slot content stays mounted across `<Render>` re-renders                                                                                                 | puck#1885, #1773 | fork fix                                  |
| Richtext edit races (onChange identity, 200 ms window)                                                                                                  | puck#1849, #1895 | fork fix                                  |
| `nonce` prop for injected styles                                                                                                                        | puck#1906        | fork feature                              |
| Accessible names for icon-only controls                                                                                                                 | puck#1807        | fork fix                                  |
| Richtext link control, sanitized                                                                                                                        | puck#1453        | fork feature                              |
| Richtext `placeholder`                                                                                                                                  | puck#1893        | fork feature                              |
| `puck.index` for slot items                                                                                                                             | puck#1292        | fork feature                              |
| Component error boundary (client paths only; a server render, `renderToString` or RSC, does not run it, so one throwing block still rejects the render) | puck#1211        | fork feature                              |
| Grid recipe (`docs/grid-component-notes.md`)                                                                                                            | puck#843         | docs only                                 |

Not done: puck#1328 (a multi-select `checkbox` field already exists). Rejected for now: puck#988, #1139, #1812, #1826.
