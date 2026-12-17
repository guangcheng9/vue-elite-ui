# Selective release reference

Use this reference when constructing a component-package/docs-site release from selected pending work. Both outputs must consume one release plan and one frozen lock; do not maintain separate UI or docs selections.

## Commands

```powershell
pnpm release:features
pnpm release:plan --version 0.0.2 --base v0.0.1 --select business-data-components --dry-run
pnpm release:plan --version 0.0.2 --base v0.0.1 --select business-data-components
pnpm release:check --plan releases/plans/v0.0.2.json
pnpm release:assemble --plan releases/plans/v0.0.2.json
pnpm release:build --lock releases/locks/v0.0.2.lock.json
pnpm release:verify --lock releases/locks/v0.0.2.lock.json
pnpm release:status --version v0.0.2
```

The planner selects nothing by default. Every omitted pending unit is written to `excludedFeatures`; selected dependency units are added to the same list only after the dependency scope has been shown and acknowledged. Use a new version for each new immutable plan. Build output is under ignored `output/releases/<version>/`; plans, locks, and result records are tracked under `releases/`.

For an explicitly requested local reconstruction of an existing baseline version, use `--rebuild-baseline` with the exact same `--version` and `--base`, plus the selected completed feature IDs. Example: `pnpm release:plan --version 0.0.1 --base v0.0.1 --select business-data-components --rebuild-baseline`. This does not edit the baseline, prove the historical registry package, set `onlineVerified`, or authorize production deployment. Review the resulting scope and preserve the online-verification block.

## Baseline and feature catalog

- `releases/baselines/v0.0.1.json` is a source-identified inventory for the user-supplied commit: 20 component exports and 25 Markdown routes (16 component docs, 8 guides, home). The corrected audit reads only the online VitePress homepage hash map and compares component-doc routes: current project 46, online 24, overlap 24, project-only 22, online-only 0. The online docs map to 28 component exports; guides/home are ignored for package correspondence. The 2026-12-17 local v0.0.1 rebuild selected `business-data-components`; its lock map matches those 24 routes/28 exports, but page-body equivalence and historical package provenance remain unverified. Compared with the e798 source candidate (16 component routes/20 exports), the online inventory has 8 additional component routes and their 8 mapped exports (Calendar, CityPicker, DatePicker, RmbCalendar, RmbCityPicker, RmbDatePicker, RmbUpload, Upload); these are component pages, not guides, and are not route errors. No exact published registry tarball evidence is present, so the actual package correspondence is `package-unverified` and `onlineVerified` remains false. The earlier per-route-GET claim of “8 extra pages / route-set-mismatch” is superseded. See the baseline audit and `releases/audits/v0.0.1-live-route-check.json`.
- Never edit the baseline in order to make a plan pass. A later baseline is generated only after a completed, evidenced release and inherits the previous release's feature IDs/components/pages.
- Each unit in `releases/features/catalog.json` is a real source commit boundary, not an arbitrary per-component checkbox. It lists additions, existing components/pages modified, docs pages, functional dependencies (`requiresUnits`), source-history prerequisites (`requiresSourceUnits`), and known indivisibility.
- Several historical commits are linear and edit aggregate entry/config/navigation/preview registries. Their source-history prerequisites are deliberately explicit and shown separately from product dependencies. Selecting a later unit therefore also selects earlier units whose commits are needed for a clean, reviewable replay. This is not a claim that every earlier UI component is a runtime dependency. If that scope is too broad, first split/rebase the historical work into reviewed independent commits and update the catalog; do not force a cherry-pick or use the latest shared files.

## Candidate and artifact invariants

- Assembly starts from the baseline commit and replays only selected units plus acknowledged prerequisite units, in Git history order. If commits are missing, conflict, or dirty the candidate, stop and preserve diagnostics. Do not choose `ours`/`theirs` automatically.
- The frozen candidate commit and tree, plan hash, catalog hash, selected/excluded units, cumulative component/page lists, and `scopeHash` are recorded in the lock. Build refuses dirty or changed candidate sources.
- The package is staged separately with only its `dist` directory and package metadata. Its tarball is installed in an isolated consumer and checked for exact ESM/CJS exports, global registration, SSR, and CSS. Never run the workspace package's `prepack` against a filtered artifact.
- Docs are cloned from the same candidate, workspace source aliases are disabled, and `vue-elite-ui` resolves to the just-built package tarball. Docs routes must equal the lock allowlist; each allowed route must produce HTML and unselected feature routes must not.
- `build` creates local artifacts only. The current workflow has **no production npm-publish or atomic docs-deploy executor**. `artifacts-verified` means artifacts passed local checks, not that either target was updated. Never run `npm publish` or the legacy full-site `docs.sh` as part of this workflow.
- Formal publish is blocked while `baseline.onlineVerified` is false. `pnpm release:baseline-confirm` requires a fresh `scope-match` project/online component-route audit and registry-tarball package evidence for the exact `vue-elite-ui@0.0.1` version whose component exports equal both the mapped online docs and the 20-component baseline. Project-only routes are deferred candidates, not failures; guide/home routes do not participate. Confirm the actual registry/version first; the workspace package version and source commit are not proof of publication.

## Local end-to-end verification

`pnpm test:release` uses unique temporary paths below ignored `output/releases/`, selects only the standalone first pending unit, builds and verifies both artifacts, checks unselected component/page absence, and confirms an existing component matches baseline source. It does not publish/deploy. Failed directories are retained for diagnosis; inspect and remove only that exact `.integration-*` child when safe.



## Package/docs component mapping

Shared component documentation is supported: one component-doc route may cover one component or a related group such as Radio and RadioGroup. Do not require the number of routes to equal the number of package exports. Instead, maintain an explicit export-to-doc mapping with complete, unique ownership: every public export maps to exactly one component-doc route, and every component-doc route maps to at least one public export. Guides, home, and overview pages are excluded. Reject missing exports, orphan component pages, duplicate ownership, and unknown exports.

The v0.0.1 audit (20 exports / 16 component pages) and online audit (28 mapped exports / 24 pages) are valid shared-page shapes, not a reason to split pages merely to force equal counts. Preserve the exact map in the release catalog/lock/artifact manifest. The verifier should check both directions and ensure docs were built against that release's exact tarball with matching release ID, version, component map, and scope hash.

pnpm release:publish --lock <lock> only stages the verified tgz locally under output/releases/published/<releaseId>/. It does not deploy the docs site or upload to GitHub/npm. Live package and docs publication remain separate manual targets; record partial success and retry only the failed target. Do not mark a release live until both targets are independently verified against the same release manifest.

> Status: `release:assemble`, `release:build`, and `release:verify` now automatically check mapping completeness, unique export ownership, orphan pages, and consistency across the lock, release manifest, and docs-site manifest. A passing verify is candidate-artifact evidence only; it does not confirm the online baseline or publish either production target.

## User-confirmed review and docs deployment

The commands above are candidate generation only. Before `assemble`, run:

```powershell
pnpm release:review --plan releases/plans/<releaseId>.json
```

Show the *complete* generated report in chat, including exact export/page mapping, inherited/added/modified counts and names, docs additions/edits, selected dependencies, and exclusions. Wait for the user's explicit confirmation of that exact scope. Only then run `release:approve` with the same review hash and literal user confirmation. Generic “publish it” language is not scope approval. Approval is invalidated by any plan, mapping, catalog, or source-scope change.

After `release:verify`, present a second `release:review --lock ... --target ...` report with exact server target, URL, SSH port, webroot, tarball/site SHA-256, scopeHash and destructive actions. Wait for separate explicit authorization before recording docs-deploy approval or running `release:deploy-docs`. Never retroactively create an approval for v0.0.1.

Historical deployment used `docs.sh` (commit `37eaad930eb780edb60fa97ce1bc0c27578e3d37`, 2026-08-06): SSH/SCP defaults `vm@192.168.1.5:22`, webroot `/www/wwwroot/veui.rongmeibao.com`; URL default `:8765`, whereas audited URL is `:18765`. The adapter supplies the frozen docs artifact but still uses the old script, which clears/overwrites the active webroot (except `.user.ini`/`.htaccess`), recursively changes permissions/ownership, uses sudo, and has no atomic switch or automatic rollback. Treat this as destructive and do not deploy until current target and an acceptable backup/recovery procedure are verified. A successful script exit only performs a generic homepage check; it does not verify release manifest or full route/content parity.

If authorizations/target/backup are missing, stop. For authorized deployments, verify the live route inventory separately and record partial/failure honestly. Full history and procedure: [step-by-step manual](../../docs/releases/分步上线操作手册.md#本次增加发布前确认与线上文档站自动上传流程).
