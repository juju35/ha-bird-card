# Repository guide for agents

## Commits
- Write every commit message in **English**, following **Conventional Commits**:
  `type(scope): subject` — types: `feat`, `fix`, `chore`, `docs`, `style`, `refactor`,
  `perf`, `test`, `build`, `ci`, `revert`. Subject in imperative mood, lower case,
  no trailing period, ≤ 72 chars.
- Author identity must be **juju35** (`juju35 <julienstephan29@gmail.com>`), never an assistant identity.
- Messages are checked by **commitlint** (Conventional Commits) via the pre-commit
  `commit-msg` hook; run `pre-commit install` once so the hook is active locally.
- **External contributions**: add the contributor as a commit **co-author** (their GitHub
  noreply address) **only** when they supplied a patch/PR or a translation — never for a
  mere idea or feature issue.
- Keep history clean and linear: small, focused commits, one logical change each.
- `main` is protected by a ruleset: **squash-merge only**, the commit message is the PR
  **title + description** (not the commit list, so the screenshots bot's commits never
  reach `main`); tags follow a `v*` ruleset.


## Checks and releases

Install hooks with `pre-commit install`. Run the Development commands from README.md before each PR. Verify both themes and the compact layout in WebKit. Include the version in the PR title when changing installed code. Update package.json, package-lock.json and CHANGELOG.md together. Use SemVer. Leave docs and CI changes unversioned. Only the owner runs the manual Release workflow. Never force-push or tag by hand.

## Layout and behavior

Keep this standalone. List each module once in src/index.js. Build with scripts/build.mjs and never commit dist. Keep source translations under src/bird/i18n and update all 22 locales together. English ships inline. Keep the 90 px scene, 40 px badge and top-right 24 px zoom button. Preserve the ha-card element, keyboard focus, scroll and the playing recording during unrelated updates. Test the assembled bundle. The screenshot bot owns screenshots. Keep examples English, synthetic and paired by theme.

## Documentation and support

Follow the card README section order in the project guide, including Supported integrations and the Marketplace exclusion markers. Describe both editors and keep lists YAML only. Keep YAML examples usable without the UI. Do not promise device compatibility without a tested adapter. There is no separate manual. Answer issues in the reporter's language. Direct general questions to the site Discussions. Propose visual variants before design changes.
