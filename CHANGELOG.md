# Changelog

## Study page S1.3 (2026-12-23, page only, version stays 0.10.3)
- A language button in the top row (RU+EN, RU, EN, one tap cycles), so the language no longer hides in the gear sheet. In full screen the position (2 / 12) moves to the top right of the card, to leave room for it.
- Cache `dt-study-v4`; page version S1.3. S1.2 and S1.3 are uploaded together.

## Study page S1.2 (2026-12-23, page only, version stays 0.10.3)
Your screenshot: in full screen the page's top bar was drawn under the status bar and Telegram's Back pill and menu capsule, and the card started behind them.
- The card now starts below Telegram's controls (status bar plus Back and menu row, measured from Telegram; a fixed guess of 72 px when Telegram reports nothing).
- The small page controls (position, Focus/More, settings) now sit in the free middle of Telegram's own control row, so they take no extra row.
- New "Top space" setting in the gear sheet (minus and plus, 4 px steps) to fine tune on your phone. The report shows the measured values.
- Cache `dt-study-v3`; page version S1.2.

## Study page S1.1 (2026-12-23, page only, version stays 0.10.3)
After your S1 test (RQ-54, D120): the page changed, the bot and the image did not, so no release is needed: upload the page files to `dt-study` (GitHub Pages).
- **Swipe with animation:** the card follows the finger, then slides out and the next one slides in; Next and Back slide the same way; a short drag springs back. Reduced motion in the phone settings turns it off.
- **Compact bars:** top bar 34 px (was 44), bottom bar smaller. The native Telegram buttons keep their own height; switch "Native bottom buttons" off in the gear sheet to use the compact page buttons.
- **Keep screen on is on by default** and is released after 10 minutes without a touch (a note appears; the next touch turns it on again). Settings are stored under a new key, so the new default applies once.
- Offline cache renamed `dt-study-v2` so phones fetch the new files. The test report starts with the page version.
- Test: `test_study_page_polish_keeps_its_promises`. 387 tests pass, ruff clean; checked in headless Chrome at 393x780 (button slide, finger drag, spring back).

## baseline-24 - v0.10.3 Mini App spike S1 (2026-12-22)
RQ-54, D120. A test of a full screen study mode inside Telegram on Android. Nothing changes for the daily use of the bot.
- **Study page** (`miniapp/`, plain HTML, CSS and JavaScript, no build tools): 12 real cards (4 irregular verbs, 8 cards of Kontakte) full screen, Focus and More, swipe, language switch, font size that fits the focus card to the screen, native Telegram Next, Back and Exit buttons (page buttons outside Telegram), full screen switch, keep screen on (Wake Lock with a silent video fallback), offline cache (service worker), and a test report that can be copied from the gear sheet.
- **`/study`** (owners only, and only when `MINIAPP_URL` is set): a button that opens the page. `MINIAPP_URL` goes through `.env`, `nas/deploy.env`, `deploy.sh` (checked: empty or https) and the compose file; `./pipeline.ps1 push-nas-config` takes it from the local `.env`.
- **Cards as blocks:** `core/blocks.py` turns a card into plain blocks with the same rules as the Telegram renderer; `scripts/build_miniapp_bundle.py` writes `miniapp/data/cards.json` and `manifest.json` (build products; a test fails when they are out of date). No finished renders are stored.
- Tests: `tests/test_miniapp.py` (blocks, bundle, page files, offline list, the command for owner, added user and stranger, the menu, the address check) and one deploy script test; no long dashes rule now covers `miniapp/`. 386 tests pass; ruff clean; behaviour of cards, exports, lists, search and import is unchanged (the new module only reads).
- Not done: API, NAS exposure, progress, the full library, per-user state. Decision after your test.

## baseline-23 - v0.10.2 Users and intake (2026-12-13)
RQ-53, D117, D118, D119. The open items of v0.10.1 are finished, content intake is proven, and an owner can add users in Telegram without a redeployment.
- **Add users in Telegram (new).** Migration 009 adds `bot_users` and `invites` (and drops the old unused `users` table). Owners (the ids in `ALLOWED_TELEGRAM_USER_IDS`) get `/admin` (list of users, a button for an invite link, a remove button per user), `/adduser <id> [name]` and `/removeuser <id>`. An invite link (`https://t.me/<bot>?start=inv_<code>`) works once and for 7 days; the person opens it and is added, and the owner gets a message. A stranger is told their own Telegram ID so they can send it to the owner. Owners cannot be removed in the bot and nobody but an owner can administer. Review and statistics are still shared by everyone until per-user learning state (v0.11.0).
- **Content intake proven.** A synthetic handover of the shape of handover 3 (a new batch, a corrected batch, two new subgroups, renumbered ranks) goes through `scripts/intake.py` and `dt library sync` on an existing database: 766 to 772 cards, 107 to 109 subgroups, progress kept. Fixes found on the way: batch files are compared as data (another indentation or line ending is no longer a change), a handover that changes nothing stops with "Nothing new" and does not bump the version, and the intake report lists cards added and replaced per batch and per subgroup and warns about keys that disappeared from a batch file.
- **One command for content.** `./release.ps1 -ContentZip <zip>` (or a `content_handover*.zip` in the drop folder when there is no program zip): intake, version bump, commit `Library: N cards added, M replaced`, then the normal release. `-Plan` only looks.
- **Handlers split by area.** `bot/handlers.py` (793 lines) became `handlers.py` (router, start, help), `common.py`, `topics.py`, `cards.py`, `search.py`, `export.py`, `review.py`, `settings.py` and `admin.py`. A crawl that presses every button reachable from /start gives an identical transcript before and after.
- **A stand-in for aiogram in the tests** (`tests/support/fake_aiogram.py`): the real handlers and the access middleware run in every environment, so bot behaviour is tested here too. New tests: `test_users.py`, `test_admin_bot.py`, `test_handlers_crawl.py`, and two real-aiogram tests in `test_bot.py`.
- Removed the stale `/lab` and `card_style` tests from `tests/test_bot.py` (they would have failed on your machine since 0.10.1) and `CARD_STYLE` from `.env.example`. One unused text removed; a guard test fails when a text is never used.
- Version 0.10.2. Behaviour fingerprint of cards, exports, lists, search and import: identical to v0.10.1.
- Not done: `release.ps1 -SelfTest`, per-user learning progress, hiding Review and Stats for added users.

## baseline-22 - v0.10.1 Review and consolidation (2026-12-07)
RQ-52, D115, D116. No change to what the bot shows for daily use; the fingerprint of cards, exports, list order, search and importer results is identical before and after the structural steps.
- Removed from the code: card styles inline and spaced, `/lab`, `CARD_STYLE`, `core/presenter.py` (plain card and study chunks), the interactive CLI menu and `dt card`, `scripts/audio_samples.py`, `scripts/separator_samples.py`, `data/legacy_v2` and its converter, unused i18n keys and database helpers. `dt` without a command prints the help. `dt review` and `dt topic` use the real card renderer (plain text) and `/review` in the bot now shows the real card.
- `core/importer.py` (1,192 lines) split into `core/validation.py` (checks only), `core/importer.py` (atomic upsert and report) and `core/library.py` (seed, sync, reload, orphans). The validator's longest function went from 206 to 133 lines.
- `cli/main.py`: one function per command and a command table instead of one 107-line function.
- `scripts/intake.py` writes `data/reports/intake_<date>.md` for the content stream.
- Documents: `docs/ARCHITECTURE.md` and `docs/README.md` (index) added; 17 finished documents moved to `docs/archive/`; the specification lost its history sections (79 KB to 48 KB, history in `docs/archive/SPECIFICATION_HISTORY.md`); README top rewritten.
- New: `scripts/behaviour_hash.py` (proof that a refactor changes nothing).
- Not done: split of `bot/handlers.py`, one-command content zip in `release.ps1`, `release.ps1 -SelfTest` (PowerShell cannot run here).

## baseline-21f - docs only: architecture review first pass and the stabilisation plan (2026-12-06, night)
RQ-51, D114. New `docs/ARCHITECTURE_REVIEW.md`: measurements of the code (13,226 lines of Python, 35 documents), findings (the importer does four jobs, handlers and the CLI are too large, unused functions and texts, legacy data and experiments, documentation sprawl, release scripts tested only statically), six decisions for you, the design of the one-command content intake, the release split (v0.10.1 Review and consolidation, v0.10.2 Feedback tools). ROADMAP, BACKLOG, DECISIONS, REQUESTS, STATUS, SPECIFICATION, CONTENT_INTAKE and the content stream briefing updated. No code change. Supersedes the docs zip of baseline-21e.

## baseline-21e - docs only: plan for the immediate releases (2026-12-06, night)
RQ-50, D113. ROADMAP "Immediate releases", BACKLOG, EXECUTION_PLAN_BETA (renumbered: learning state v0.11.0 with migration 009, study tools v0.11.1, hardening v0.12.0), STATUS, DECISIONS, REQUESTS, SPECIFICATION, CONTENT_CONTRACT, and the content stream briefing (new section 6: what each upcoming release means for the content stream, standing requests). No code change.

## baseline-21d - release.ps1 with a leftover progress file (2026-12-06, night)
Your first real `release.ps1 -ReloadLibrary` stopped at "Unpacking": `The property 'Files' cannot be found`. An old `.release-state.json` (git ignores it, so `git clean` and `git reset` leave it) made the script say "Resuming release 0.10.0; done so far:" and skip the zip analysis, but the unpack step itself was not done. Fixed: the zip is analysed and unpacked whenever the unpack step is not recorded as done, and a missing zip gives a clear message. Nothing was changed in your repository by the failed run. Same app as baseline-21c.

## baseline-21c - line endings of the PowerShell scripts (2026-12-06, night)
Your baseline check on the clean 0.9.6 tree failed one test: after `git reset --hard`, Git for Windows had checked out `release.ps1` with CRLF endings, and the test requires LF. Harmless for PowerShell, but it would fail the quality gate (and so `publish`) after any checkout. `.gitattributes` now has `*.ps1 text eol=lf`. Nothing else changed from baseline-21b (v0.10.0, handover 2b taken in).

## baseline-21b - handover 2b taken in, found on your first intake run (2026-12-06, night)
Your `intake.py --apply` run worked and stopped at the quality gate with four failures; none was a content error (0 errors, 1 expected warning in the 25 batches). Causes and fixes:
- `test_bot.py` settings screen: the new "Word list" row (all words, my class words) was missing from the expected buttons (my hand-edited expectation; the test needs real aiogram, so I could not run it). Fixed.
- `test_cards_r2.py` related line of anrufen: 2b adds the reverse link "Often confused: rufen", which now comes before "See also". The test no longer depends on the line position.
- `data/contract/validate.py` (a long dash and an en dash inside the content stream's own file) and the 75 notes with a semicolon in `data/batches/B*.json`: these files were copied by hand into `data/contract` and `data/batches` earlier; they do not belong in the repository. `intake.py` now stops at the start and lists such files. The content stream is asked to remove the two dashes from its `validate.py`.
- **This zip already contains handover 2b taken in** (766 cards in 25 batches, 107 subgroups, real catalogue), version stays 0.10.0 (0.10.0 was never published). With the real data here: 362 tests passed, 3 skipped (bot tests skipped only because aiogram is missing in my workspace); selftest 766 cards, 13788 renderings. Library report: no rank problems, no duplicate keys, one reverse link missing (tipp, Trinkgeld).
- What you do: see the message of this delivery (restore, delete strays, release with `-ReloadLibrary`).

## baseline-21a - release script replaces itself, content intake, mypy fix (2026-12-06, night)
Supersedes baseline-21 (v0.10.0 stays the version; same app). Found while preparing your deployment: your current `release.ps1` (0.9.6) does not know `-ReloadLibrary` and cannot take a newer copy of itself from the zip.
- **`release.ps1` self-update:** before anything else it compares itself with the `release.ps1` inside the zip and, if different (and the zip is not older), runs that copy from a temporary folder against your repository (`-RepoPath`, or `DT_REPO`), so the tree stays clean and the new switches are always available. `-NoSelfUpdate` turns it off. Documented in RUNBOOK 4b-1 with the one-time bootstrap line.
- **`scripts/intake.py`:** one command for a content handover (zip or folder): adopts `closed_lists.json`, copies batches (id must equal file name), `--bump` raises the patch version, runs contract build, content validator, library report and the quality gate. `docs/CONTENT_INTAKE.md` is the path; `docs/CONTENT_STREAM_BRIEFING.md` tells the content stream everything it needs.
- **mypy:** a strict-typing error in `dt selftest` (`cli/main.py`) would have stopped `publish` (its check runs mypy); fixed.
- Tests no longer hard-code 715 cards, 26 topics or 103 subgroups (they read the shipped files), so taking in handover 2b cannot break them. New: `tests/test_intake.py`, a self-update test. 357 passed, 3 skipped.

## baseline-21 - v0.10.0 Library structure (2026-12-06, night)
D108, RQ-45: the content stream's handover 2 (catalogue fields, subgroups, `group` and `rank`) is built, aligned with the real file shape in `content-handover-2/DEV_REPLY.md`. After deploying, **one library reload** is needed (their D8; learning progress starts again, with a backup).
### Added
- **Migration 008:** topic columns `icon`, `short_de/ru/en`, `class_list`; table `subgroups`; card columns `group_id` and `rank`; user setting `class_filter` (`all` or `class`). The catalogue and the subgroups are mirrored into the database at every start (`sync_catalogue`).
- **Lists:** `topics.json` version 2 (26 rows with icon, short names, rank, class flag; new `verben_7` and `wortbildung`), new `subgroups.json` (103 provisional subgroups in the real shape, replaced by the content stream's 107 through `scripts/adopt_content_lists.py`); `sets.json` is gone.
- **Order everywhere** (bot lists, Previous/Next, search, export, CLI): topic rank, subgroup rank, part of speech (Nomen, Verb, Adjektiv, Adverb, rest; ignored in series), card rank, id.
- **Display:** topic buttons `icon short name (translation, count)` within 52 characters; opened topic with icon, full name and translation; topics over 40 cards open on a subgroup screen (subgroup buttons plus All); smaller topics show subgroup headings; card footer `icon Topic > icon Subgroup, n/m`. The old name shortening code is removed.
- **Class filter** "my class words" in Settings (`cf:` callback): source `edvibe` plus irregular verb groups 1 to 4.
- **Importer and validators:** `group` (must belong to the card's topic) and `rank` (whole number from 1, unique within a topic, warning if not a multiple of 10, warning when a topic with subgroups lacks them); `set` and `set_order` accepted and ignored. `dt selftest` also checks button and footer lengths, group-topic match and rank uniqueness for all cards.
- **Reload:** `dt library reload --yes` (the shipped library is first validated in a throw-away database, then backup, delete, import); `./pipeline.ps1 deploy -ReloadLibrary` and `./release.ps1 -ReloadLibrary` run it on the NAS after the new container is healthy; a failed update rolls back and never reloads.
- `dt topic NAME --group`, `scripts/adopt_content_lists.py` (checks and adopts the content stream's `closed_lists.json`), `scripts/library_report.py` per-subgroup counts and rank gaps.
- Authoring prompt: the six fixes (version header, sample card from the section 7 card with batch B900 and no Präteritum on an A1 card, confusable links both ways, geschehen and gelten without imperative, 14-word warning limit, real tier sizes) and the new fields `group`, `rank` and section 5a.
### Tests
353 passed, 3 skipped here; ruff clean; `dt selftest` 715 cards OK. New `tests/test_library_structure.py` (32 tests).
### Not run here
PowerShell, Docker, the NAS, and `tests/test_bot.py` (needs real aiogram; its expectations were updated by hand). The keyboards and handlers were driven against an aiogram stand-in.
### What you do
1. Run the pending 0.9.6 release as before (`./release.ps1 -NoUnpack`) if it is not done.
2. Attach `content_handover_2b.zip` so the real `closed_lists.json` (107 subgroups) and the cards with `group` and `rank` are adopted (`python scripts/adopt_content_lists.py --apply`).
3. Then release 0.10.0 once with `./release.ps1 -ReloadLibrary`.

## baseline-20g - release flow reviewed, supersedes 20f (2026-12-06, night)
Your release stopped at the registry: `dt-bot:0.9.6 already exists` (an earlier publish had pushed it; correct refusal, a tag is never overwritten). The check on your run worked as designed and stopped on `README.md` (edited for the release tooling after 0.9.6 was built). The whole flow was reviewed for situations like this:
- **Automatic:** before publishing, the registry is asked (`docker manifest inspect`). Missing: publish as before. Present: the image is pulled, its build commit read from `dt version`, and everything that goes into the image (Dockerfile, requirements.lock, pyproject.toml, src, data/content, .dockerignore) is compared between that commit and HEAD. Identical: the image is adopted, publish is skipped, the rest continues. README.md is left out of the comparison (package description only). Different: it stops, or with `-BumpIfPublished` it raises the patch version in `__init__.py` and `pyproject.toml`, commits and releases that. No flag is needed for the identical case (the earlier `-AlreadyPublished` is gone).
- **Progress tied to a commit:** the state file remembers the commit it started from. Later commits that do not touch image content (tooling, docs) are accepted with a note; changed image content after the image was published stops the release (`-Abandon`, bump).
- A registry answer that is neither "exists" nor "no such manifest" (network, login) stops the release instead of being guessed.
- Tests: image paths versus the Dockerfile `COPY` lines, decision order, the commit and version patterns on real text.

## baseline-20e - preflight cannot hang (2026-12-06, night)
Your run of `./release.ps1 -Plan -NoUnpack` stopped at "Preflight" with no output. The preflight now prints each check as it starts and ends, and docker (25 s), git fetch (40 s, credential-manager window disabled) and the SSH test (25 s) have time limits that name the likely cause instead of waiting forever.

## baseline-20d - fix found on your run (2026-12-06, night)
Second run of `./release.ps1 -Plan -NoUnpack`: "You are on branch 'm'". PowerShell unrolls a one-element array returned by a function, so `(Invoke-Git ...)[0]` read the first character of the branch name. Fixed in the three places (`@(Invoke-Git ...)[0]`), with a test against the pattern.

## baseline-20b - secrets in Bitwarden (2026-12-06, night)
RQ-47, D110: `release.ps1` reads the registry token **and the DSM password** from Bitwarden in one unlock; the only question left is the vault master password. New config key `secrets.bitwarden_dsm_item` (default item name `dsm-nas-administrator`); without `bw` or without the key it asks as before (hidden). Tests: the unattended chain is simulated with a stand-in `sudo` that reads one password line like `sudo -S -k` (password to sudo, token to `deploy.sh --token-stdin`, wrong password stops before anything happens), and a static check of the single unlock. The git commands used by `release.ps1` were run against a local bare remote (behind/ahead count, tag, push). `-NoUnpack`: releases the code already committed in the repository (found on your first run: 0.9.6 was unpacked by hand but never published, so the zip was "not newer"); refuses if the tag exists. Still not run by me: PowerShell itself, Docker, the NAS.

## baseline-20 - release tooling, no app change (2026-12-06, night)
RQ-46, D109: **one command per release.** Drop the new zip into a folder and run `./release.ps1`. It asks for the DSM password and the registry token once, checks both, unpacks the zip into the repository, commits, publishes, pushes git, deploys, verifies, tags and archives the zip, without further questions.
### Added
- **`release.ps1`:** preflight (tools, Docker running, branch main, git remote reachable without a prompt, not behind the remote, git identity, SSH key login to the NAS, version newer than the repository), `-Plan` (shows the changes and changes nothing), secrets asked once (token from Bitwarden if `bw` exists), zip mirrored into the repository (only tracked files are removed, `.git`, `.venv`, `.env*`, `requirements.lock` are never touched, more than `release.max_deletes` removals needs `-Force`), commit `Release X.Y.Z`, then `publish`, `git push`, `push-nas-config`, `deploy`, `verify-remote`, tag `vX.Y.Z` and push, zip moved to `done`. Progress is kept in `.release-state.json` (git ignores it): after a failure run it again and finished steps are not repeated; `-Abandon` discards the progress.
- **`pipeline.ps1`:** unattended mode (environment variables `DT_GHCR_TOKEN` and `DT_DSM_PASSWORD`, set by `release.ps1`): `publish`, `push-nas-config`, `deploy` and `verify-remote` ask nothing; the password and the token go through a pipe, never on a command line (`sudo -S -k -p ''`, `ssh -o BatchMode=yes`). New actions `setup-ssh-key` (one time, one DSM password) and `check-access` (verifies key login, sudo password and registry token before anything changes).
- **`nas/deploy.sh`:** option `--token-stdin` (token is the next line on standard input, no prompt, carriage return removed). Without it nothing changes.
- `pipeline.config.json`: section `release` (drop folder `~/german-vocab-drop`, zip pattern, branch, remote, max deletes). `.gitignore`: `.release-state.json`.
- Tests: `--token-stdin` (2) and static checks of `release.ps1` and `pipeline.ps1` (3): step order, protected paths, secrets off command lines, config.
### Not run here
PowerShell, Docker and the NAS. Only `deploy.sh` is tested (against a stand-in `docker`). The first run of `./release.ps1 -Plan` and a real release show what differs; send me the output.

## baseline-19d - docs only (2026-12-06, late evening)
RQ-45: the content stream's handover 2 reviewed and answered (`docs/archive/CONTENT_HANDOVER_2_REPLY.md`, D108): six answers, file shape for catalogue rows, subgroups, `group` and `rank`, the class words rule (source `edvibe` plus verb groups 1 to 4 through a `class_list` flag), the release v0.10.0 "Library structure" and what stays for later. Roadmap, backlog, status, contract and specification updated. No code change; version stays 0.9.6.

## baseline-19b and 19c - docs only (2026-12-06)
RQ-44: analysis of extensible content added to the backlog (`docs/PROPOSAL_EXTENSIBLE_CONTENT.md`, D107 decided, build stays in the backlog): free properties, library lists so that writers need no program release for new tags, features, sources, situations and topics, topic short names with emoji icons and multi-line full names, master copy round trip. Three backlog rows, the content contract open items and the specification mention it. Your answers Q1 to Q4 are recorded; `docs/CONTENT_CONTRACT.md` section 5 asks the content stream for `short` names and one `icon` per catalogue row. One test change: the parity test with the content stream's closed lists compares only id, kind, de, ru and en of the catalogue rows, so their extra display fields do not break it. Version stays 0.9.6.

## baseline-19 - v0.9.6, First deployment fixes and content contract closed (2026-12-06)
Your first real deployment (setup-nas, publish, deploy, verify-remote, bot answering from the NAS) showed five problems that could not be found in my workspace; they are fixed here. The content contract with the content stream is confirmed point by point and the workflow for later batches is tested (RQ-43, D104 to D106).
### Fixed (found on your run)
- **Container would not start on the DS220+:** `NanoCPUs can not be set, as your kernel does not support CPU CFS scheduler`. The compose file no longer has `cpus: 1.0` (the 256 MB memory limit stays). A test keeps CPU limits out of the file (D104).
- **`pipeline.ps1` parse error** in the message "The NAS does not run `$SourceVersion`" (`$Name:` is read as a drive); written as `${SourceVersion}`. A test looks for the pattern.
- **Windows line endings:** `Set-Content` and some editors write CRLF into `nas/*`; `push-nas-config` and `setup-nas` now convert the temporary copy to LF instead of refusing (D106).
- **Bitwarden "not found" after a rename in the web app:** `Get-BitwardenToken` runs `bw sync` after unlocking.
- **Garbled Docker output** in the PyCharm terminal: `docker build --progress=plain`.
- `.gitignore` also ignores `*.7z`.
### Added (content workflow, D105)
- **`dt library sync` reports orphans:** cards of numbered batches whose key (lemma, pos, topic) is no longer in any library file, for example after a rename. They are kept with their progress and listed in a warning (the only way a content change could silently create duplicates).
- **`scripts/library_report.py`:** size by tier, level, part of speech and topic; link targets without a card (most referenced first); antonym, confusable and female links without a reverse link; duplicate keys; T0 cards without a key item.
- **`docs/CONTENT_CONTRACT.md`:** the reply to handover 1 (points 1 to 13 with how each is enforced), the working agreement for later batches, the state of the library and the open items (none blocks a batch).
- **Authoring prompt, section 9 "Rules for later batches"** and a new "After you get the file" (key never changes, corrections in place, ids only increase, nothing is deleted, closed lists change with the program, contract version policy, checks before delivery).
- Tests (`tests/test_library_growth.py`, 8): a new batch is added and nothing else changes; dry run changes nothing; a corrected card is replaced and keeps its id; review progress survives a correction and a new batch; a renamed card is reported and kept; the shipped library syncs without changes after seeding; the library report counts.
### Changed
- Version 0.9.6; `docs/TEST_CHECKLIST_v0.9.6.md` replaces the v0.9.5 list (steps that passed on 6 December are marked; "11 topics" in the selftest line, the catalogue has 24 entries); `docs/RUNBOOK.md` has section 4a (new content batches), the two `Password:` prompts explained and five new rows in "When something fails".
### Not changed
Schema, bot behaviour and cards (715 cards, schema 7). No new migration.

## baseline-18 - v0.9.5, Deployment reviewed and simplified (2026-12-06)
After a second look at v0.9.4 and your answers (RQ-42, D99 to D103). Full list of findings: `docs/archive/DELIVERY_REVIEW.md`.
### Changed
- **One command per job:** `./pipeline.ps1 setup-nas` (folder, files, token), `deploy`, `verify-remote`; `push-nas-config` takes your Telegram user id from `.env`, so `deploy.env` needs no editing. NAS scripts are started with `sh`, no `chmod`.
- **Telegram token** is entered only at a hidden prompt of `nas/setup.sh` (format check, temporary file, mode 400, owner 1000); `setup.sh --rotate-token` replaces it and restarts the bot.
- **One registry token** (read and write packages) instead of two (D99).
- **Time zone** Europe/Berlin (D100).
- **Heartbeat and daily backup are optional**, off by default (`VOCAB_HEARTBEAT=1`, `VOCAB_DAILY_BACKUP=1`); the Docker health check is only "database opens with the current schema" (D101). Heartbeat and daily backup moved to the backlog.
- `deploy.sh` also rejects a container that restarted, and stops the bot when a first installation fails.
- Backup default keeps 30 files (was 10), `dt backup --keep N`.
- `make_lock.py` no longer passes the platform `any`.
### Fixed
- `tests/test_bot.py::test_level_filter_...` expected the irregular verb groups, which came from the removed bundled-collection install; the bot test library has 30 cards, so it now checks an A2 topic of that library (found on your run, not visible in my workspace because aiogram is missing there).
- `.gitignore` extended: backups, reports, heartbeat, `.env.*` (not the example), `.idea/`, `.vscode/`, `*.zip`.
### Added
- `docs/DATA_AND_SECRETS.md`, `docs/archive/DELIVERY_REVIEW.md`, rewritten `docs/RUNBOOK.md` with copy-paste commands, `nas/setup.sh`, `nas/backup.sh` (optional), `docs/TEST_CHECKLIST_v0.9.5.md` (replaces the v0.9.4 list).
- Tests: restart check, first-install stop, `setup.sh` (token stored protected, kept on second run, rotated, bad tokens refused), flags, `dt backup --keep`.

## baseline-17 - v0.9.4, Deployment (2026-12-06)
Release for the NAS: everything between a green `check.py` and a bot running in a container on the DS220+ (D96 to D98, docs/RUNBOOK.md). The Docker, PowerShell and NAS parts are written and tested as far as my workspace allows (the NAS script runs against a stand-in `docker` in the tests); they have not run on Docker, PowerShell or the NAS yet.
### Added (program)
- **Heartbeat:** the bot writes a UTC time into `heartbeat` next to the database every 30 seconds; `dt health --heartbeat` is unhealthy when the file is missing or older than 120 seconds. `dt health` without the flag is unchanged (read only).
- **Secret as a file:** `TELEGRAM_BOT_TOKEN_FILE` is read before `TELEGRAM_BOT_TOKEN`; a missing or empty file stops the start with a clear message instead of falling back.
- **Backups:** `dt backup` (label `manual`), a daily backup inside the bot (checked hourly, once per UTC day, label `daily`, 7 daily and 4 weekly kept, other labels never pruned).
- **Library sync:** `dt library sync [--dry-run]` brings an existing database up to the library files of the image: new batches are added, changed cards replaced with their progress kept, unchanged cards untouched, one `before-sync` backup when something changes. A normal `dt import` still refuses a batch id twice.
- **Self test:** `dt selftest` seeds a throw-away database from the shipped library and renders every card in every style, view and card language within the length limit (715 cards).
- **Build information:** `dt version`, Settings and `/stats` show `0.9.4 · <commit> · <date>` for pipeline images and the plain version for local runs. `dt info` shows it too.
- `scripts/make_lock.py` writes and checks `requirements.lock` (exact wheels with hashes for Linux x86-64, Python 3.14).
### Added (delivery files, not run yet)
- `Dockerfile` (user 1000:1000, wheels only with hashes, library in `/app/library`, heartbeat health check, build arguments), `.dockerignore` (data whitelist), `.gitattributes` (LF for scripts), `pipeline.ps1` and `pipeline.config.json` (test, build, stage-local, publish, pin-base, push-nas-config, verify-remote), `nas/deploy.sh`, `nas/deploy.env`, `nas/docker-compose.yml`, `docs/RUNBOOK.md`.
- `deploy.sh` order: check secret file, pull, log out, backup in the running bot, start, wait for `healthy`, sync, automatic rollback to the previous tag; the version must be `X.Y.Z` (no `latest`, no `v`).
### Changed and removed
- Removed `install_bundled_packages` and the bundled-collection path (the irregular verbs are part of the library since v0.9.1). Tests that counted 106 interim cards now count 30.
- The root `docker-compose.yml` skeleton is gone; `nas/docker-compose.yml` replaces it.
- Defects of the blueprint that are not inherited: no accepting of a missing health status, `Invoke-Expression`, recursive chown on every update, `stty` left off after Ctrl+C, a `v` in the version, `latest`, an image from a dirty tree, a published tag overwritten, secrets in `.env`.
### Tests
- `tests/test_deploy_enablers.py` (secrets, heartbeat, health, backups and retention, sync, selftest, build info), `tests/test_deploy_script.py` (the NAS script against a stand-in docker: order, health gate, rollback, bad version, loose secret file; runs only as root on POSIX), `tests/test_make_lock.py`.

## baseline-16 - v0.9.3, topic list back to one button per topic (2026-12-06)
- **Topic list:** the grouped design of v0.9.2 (heading, number row, legend text) is removed. One button per topic again, with shorter names: the irregular verb groups read `Unreg. Verben 1 · Irreg. verbs (31)` (`Непр. глаголы` in Russian), groups 5 and 6 keep their German suffix, a long translation is cut at a word with an ellipsis (`Alltag & Tagesablauf · Повседневность и… (3)`), a button never exceeds 52 characters. Decision D85 revised.
- Tests: the catalogue test checks that all 24 topics fit one button in every card language and that no two buttons read the same; bot test expectations for the topic screen are back to the plain `Choose a topic:`.
- New `docs/TEST_CHECKLIST_v0.9.md`: manual tests for baseline-14, 15 and 16.

## Unreleased - blueprint review (documentation only, 2026-12-06)
- New `docs/archive/BLUEPRINT_REVIEW.md`: deep review of the parallel Synology CI/CD blueprint, what we borrow, defects not to inherit, gaps found in our skeleton, target files, release plan changes, decisions D87 to D95 (decided after your answers: ghcr.io/ff-pirate, Bitwarden, same NAS, no alert for now).
- Execution plan: R4 gets seven deployment enablers; R5 becomes R5a, R5b, R5c (size L). Specification: FR-27 to FR-33 and NFR-13 to NFR-15.
- Skeleton corrected: the Dockerfile copied the retired interim seed and would not build; it now ships `data/content` as `/app/library`. `docker-compose.yml`, `.env.example` and `docs/DEPLOY_NAS.md` follow. Still unbuilt.

## baseline-15 - v0.9.2, R2 cards and links (2026-12-06)
Release R2: the contract data is shown on the card, links are buttons, and the topic list copes with long names. Decisions D82 to D86.
### Added
- **One forms line** (`forms_line` in `core/verbforms.py`) for card, export and search: du only for stem changers, then er, Präteritum, hat or ist with Partizip II, imperative last (`du fährst · fährt · fuhr · hat/ist gefahren · fahr!`). Alternatives inside one value read `sandte / sendete`. The importer stores the same line, the card builds it from `verb_forms`.
- **Key items** come first in collocations and examples, with one star and a bold German text (D70). Extended view.
- **Exam question block** after the examples and before the note, extended view only: a quiet cue line (`Exam question`, `Вопрос на экзамене`), the German question, then the translation in the card language. The contract has no model answer, so none is shown.
- **Related line** at the bottom of the extended view, one line per link type (Opposite, Word family, Often confused, Female form, See also) in the interface language; links without a card stay text.
- **Link buttons** (up to 8, two per row) under the extended card open the target in the same message. A link resolves by lemma and pos, the card in the same topic first. The linked card shows its own topic list position, so Previous and Next work there.
- **Back** (`bk`): per user, in memory, 10 steps; each step stores the card and the list it came from. Opening a topic list, the word list or a search result starts a new history. Callbacks stay under 64 bytes (`l:{target}:{source}:{topic}:{pos}`).
- **Length test:** every one of the 715 cards in every style, card language, interface language and view stays within 3,500 characters per message, and no block is cut.
### Changed
- **Topic list (usability):** collections with a shared name (`Unregelmäßige Verben Gruppe 1` to `6`) become one heading button and one row of numbered buttons (`1 (14)`, `2 (13)`, ...); the message text names them in full. A long topic name loses its translation before it is cut. Previously six near identical, truncated buttons.
- Stored `forms` of verbs now use the new line (a fresh database is needed, as for baseline-14).
- `render_card` takes the interface language (`ui_language`).
### Tests
- `tests/test_cards_r2.py` (22 tests on the real library), keyboard tests for link buttons, Back and the grouped topic list, two bot tests for the link and Back flow (run on your machine, aiogram is missing in my sandbox).

## baseline-14 - v0.9.1, Content handover 1 (2026-12-06)
Release R1.1: the library and the closed lists now come from the content stream's handover 1. Decisions D78 to D81.
### Changed
- **Closed lists** (pos, features, tags, aux, sources, situations with names in three languages, the 24-row topic catalogue) are replaced by the content stream's lists; a test compares them with the vendored copy.
- **Rules:** `Eigenname` nouns have no article (gender still needed); verb feature `gemischt`; case features belong to prepositions only (a warning elsewhere); missing `imperativ_du` is a warning; verb form alternatives are separated by " · "; only `ru` and `en` meanings forbid ";" (notes may use it); no note length limit.
- **Library:** an empty database seeds from the folder `data/content` (batches B001 to B021, 715 cards, 10 of 24 topics). The interim batch B000 and its seed files are retired from seeding; tests use fixtures.
- **One authoring document** `docs/PROMPT_VOCAB_AUTHORING.md`, generated by `scripts/build_contract.py` (drift is tested).
### Added
- `scripts/content_validate.py` and `scripts/closed_lists.json` (content stream pre-check); `data/content/master/*.csv`; golden fixture B900 (never imported).
- `tests/test_content_handover.py`: lists equal the content stream's, both validators agree on the golden entries and all batches, and reject the same broken entries.
### Handover 1b (included)
- B011 wem (no case feature), B014 weil (one question), B015 and B016 anrufen, der Anruf and die E-Mail in Alltag & Tagesablauf, lowercase russian polite address in B017 and B019, golden file updated. Still 715 cards.
### Known warnings (no errors, 13)
- Headword hints (7), missing `imperativ_du` on geschehen and gelten, `sollen` (feature and Perfekt example), `unregelmäßige Steigerung` on an adverb. Corrections are expected from the content stream.

## baseline-13 - v0.9.0, Contract v3 data layer (2026-12-06)
Release R1 of the road to the first beta (docs/archive/EXECUTION_PLAN_BETA.md). The data layer follows the content stream's contract v3;
the cards keep their current look (display work is R2). Decisions D71 to D77.
### Fixed after the first run
- Import order (ruff) in db, importer and two test files; bot tests use the catalogue topic name `Alltag & Tagesablauf` and no longer assume only two levels in the level row.
### Changed (breaking, clean start D70)
- **Migration 007** rebuilds `topics`, `entries`, `srs_progress` and `review_logs` (a `before-v7` backup is made), adds `batches`; users and
  settings stay. Test progress is not migrated.
- **Import file is an object** `{contract: "3", batch: "B001", entries: [...]}` (VR-13); a bare list is rejected. Batch ids are `B` plus three
  digits and import once; `B000` is the interim batch (exports, bundled test cards) and may repeat.
- **New entry fields:** `tier` T0 to T4 (VR-1), `usage` active or passive (VR-2), `exam_question` de, ru, en (VR-16), `key` on collocations and
  examples, at most 2 per entry (VR-12), `verb_forms` for verbs with `du`, `er`, `praeteritum`, `partizip2`, `aux`, `stem_change`, `imperativ_du`
  (VR-4), `links` (VR-5), `situations` (VR-6), `sources` (VR-9), `set` and `set_order` (VR-7, stored only).
- **Topics come from a closed catalogue** of 18 topics and 6 collections (VR-10, G2); `topic_ru` and `topic_en` must match exactly; `topic_level`
  is dropped. The topic level filter now uses the cards' own `cefr`.
- **Cross references replaced by links** (VR-5): stored as authored and resolved when shown; the automatic detection is removed. The current card
  layout still shows the link lemmas as one related line.
- **Verbs:** `forms` is not used (a warning if given); the current card shows a line derived from `verb_forms` until R2 builds the new one.
- **Re-import** of a word (same lemma, pos, topic) replaces its content, keeps its learning progress, merges `sources`; the report counts
  added, replaced and unchanged (G7).
- **Export** writes the v3 file object (batch B000) and imports back unchanged.
- The 106 bundled cards are interim test content (batch B000, converted by `scripts/convert_seed_v2_to_v3.py`); the content stream replaces
  them with batch B001. The old files are kept in `data/legacy_v2/` as source material.
### Added
- **Validator (VR-14)** with all errors and warnings of the contract: closed lists, verb forms with the regular present rule (G5) and e to i imperative
  check, link rules, exam question rules, key item limit, T0 key warning, one tier per word, batch id rules.
- **Batch report** (`reports/<batch>.report.json`, also for `--dry-run`): counts added, replaced, unchanged; per tier and topic; link targets not
  in the library yet; missing reverse links of antonym, confusable and female links.
- **Closed lists** in `core/lists/*.json` feed the importer, the JSON schema (`data/contract/entry.schema.json`) and the authoring prompt;
  `scripts/build_contract.py` generates schema and prompt tables, a test fails when they drift.
- **`docs/PROMPT_VOCAB_AUTHORING.md` rewritten for contract v3**, with a complete sample file (`data/batches/sample_batch_v3.json`).
- `dt content-reset --yes` (backup first) and `dt health` (read-only, for the container health check).
- **Docker skeleton** (`Dockerfile`, `docker-compose.yml`, `.dockerignore`, `docs/DEPLOY_NAS.md`): amd64, non-root, data volume, 256 MB limit,
  health check. Not built or run yet; R5 verifies it on the NAS.
- Tests: about 35 new contract tests; the existing suites moved to v3 (184 passed here without aiogram; bot tests run on your machine).

## baseline-12 - v0.8.3, Language details and ear test (2026-12-05)
### Changed
- **Both mode grammar line on two lines** (D59): German original with level first, then the English and Russian translation
  (`Verb (unregelmäßig) · A1` / `verb (irregular) · глагол (неправильный)`). English-only and Russian-only stay on one line.
- **Previous and Next are arrows** `←` and `→` in both languages (D59).
- **Topic list shows the translation** (D59): `Wohnen · Housing (5)`, Russian when the card language is Russian, English otherwise.
- **Russian grammar terms are plain by default** (D58): простое прошедшее время, разговорное прошедшее время, сослагательное наклонение,
  страдательный залог, устойчивое выражение. The German-based terms (претерит, перфект, конъюнктив II, пассив, оборот) stay in the
  data (`ru_de`); one constant `RUSSIAN_TERMS` in `core/glossary.py` ("plain" or "german") picks the variant.
- **Language pair on collocation lines uses ` / `** (D57, trial); one constant `PAIR_SEPARATOR` in `core/card.py`.
### Added
- `scripts/separator_samples.py`: prints sample cards with ` / `, ` - ` and ` · ` and both Russian term variants, to choose by eye.
- `scripts/audio_samples.py` and `docs/archive/EAR_TEST.md` (RQ-34, D55): 20-clip ear test with Piper and ffmpeg, writes OGG Opus files and a ratings sheet;
  `--list` needs no tools. No bot or database change.
- Tests: glossary variants and switch, separator constant, two-line grammar, topic translations, arrows, ear test clip list (about 10 new).

## baseline-11 - v0.8.2, Small fixes and audio study (2026-12-05)
### Added
- **Bot version in Settings** (RQ-35): the Settings screen shows `Version 0.8.2` under its title (and `/help` already shows it).
- **Command menu** (LANGUAGE_REVIEW 10): the bot registers its commands at start, English by default and Russian for Russian clients
  (`bot/commands.py`). A failure to register only costs the menu.
- `docs/archive/STUDY_AUDIO.md` (RQ-34): study of audio for words, forms, collocations and examples with measured clip counts
  (732 clips, about 20,000 characters) and a 20-clip ear test; D53 proposes to move audio earlier.
### Changed
- The conjugation link has one name, `Verbformen`, on cards and in review (LANGUAGE_REVIEW 4).
- The caption of the exported file shows the mode in the interface language (LANGUAGE_REVIEW 5).
- **Authoring prompt** (RQ-36): `docs/PROMPT_VOCAB_AUTHORING.md` rewritten for the current contract: all fields and rules, current collections,
  middle dot, irregular verb rules, a complete valid example, a self-check list, task lines, how to import.
### Fixed
- `data/batches/sample_add_bezahlen.json` was still in the old format and was rejected with 7 errors (the README uses it for `dt import --dry-run`).
  It is now a valid contract v2 entry, a test keeps it valid, and a test checks that it is the example printed in the authoring prompt.
### On hold
- Mini App spike and release (D54).

## baseline-10 - v0.8.1, Test fix and consistency (2026-12-05)
### Fixed
- `test_settings_screen_has_one_button_per_option_with_a_check_mark` asserted a button that no longer exists after the check mark
  moves (the test was wrong, not the screen). It now checks the first row exactly: `Card view | Focused | ✓ Extended`.
### Changed
- **Alternatives are separated by a middle dot** (D49): `street · road` instead of `street; road`, in meanings, government
  explanations and notes, in all 106 bundled cards (292 fields) and in `sample_add_bezahlen.json`. The validator warns about ';' in these
  fields and the authoring rules say so. A test keeps the bundled data clean.
- **Export labels follow the interface language** (D50): header, column line and the labels of the full export
  (`Часть речи:`, `Значение:`, `Примечание:`, ...), with Russian word counts (1 слово, 2 слова, 5 слов). The grammar terms stay German;
  the markers `RU:` and `EN:` stay.
- New `docs/archive/LANGUAGE_REVIEW.md`: the places in the language pack that need a decision or a native check.
- Existing databases keep the old text until you import the two bundled files again (see README, step 3; progress is kept).
### Added
- Documents: archive/PROPOSAL_MINI_APP.md (RQ-30), D47 to D50, RQ-31.

## baseline-9 - v0.8.0, Language (2026-12-05)
### Added
- **Russian interface** (RQ-18): one text catalog (`core/i18n.py`, 73 texts in English and Russian) holds every button,
  message, help and error text. The bottom menu is sent again in the new language after you change it, and a tap on
  either language version of a menu button works.
- **Interface language and card language per user** (RQ-11, D44): interface English or Russian; card language English,
  Russian or Both. The card language drives meanings, explanations, notes, the grammar line, word and result buttons
  (Both shows English on buttons) and the export (focused and full).
- **Grammar line with the German original and the translation** (RQ-6): `Verb (unregelmäßig) · verb (irregular) · A1`,
  `Nomen (m) · существительное (м) · A1`; example tags the same (`Präteritum · simple past`).
- **Topic level filter** (RQ-10, D45): a row `All | A1 | A2` above the topic list, remembered per user; the row appears
  only when the database has more than one level.
- **Settings screen redone** (D46): one row of buttons per setting, the selected option marked with a check mark
  (`✓ Focused | Extended`). Settings: Card view, Export mode, Interface language, Card language.
- Migration 006: `ui_language`, `content_language`, `level_filter` in `user_settings` (existing users keep English interface,
  both languages, all levels). Level B2 is allowed in the contract.
- `data/reference/`: the "Auf Deutsch" irregular verb table (PDF and TSV) for checking and for future verb packages.
### Changed
- Topic names stay German in every language (they are data). The access denied text stays English.
- Version 0.8.0; about 135 tests.
### Not in this release
Multi-user onboarding, review rework (the mastered counter), search study, levels of detail (RQ-29, v0.9), audio.

## baseline-8 - v0.7.3, Forms in the focused card (2026-12-05)
### Changed
- The focused card of an irregular verb shows its three forms in an italic line directly under the word
  (`hilft · half · hat geholfen`), in all three styles. Regular verbs, nouns and other words are unchanged.
  Review and search use the same renderer, so they show the line too. No schema or data change.
### Backlog
- Setting "Verb forms in focus" (irregular only / all verbs / off) and a middle level of detail (RQ-29) stay open.


## baseline-7 - v0.7.2, Collections and irregular verbs (2026-12-05)
### Added
- **Irregular verb collection**: 76 verbs in four topics that follow your groups 4, 3, 2 and 1
  (`data/batches/seed_irregular_verbs_a2.json`). Every verb has three or four examples with at least one Präteritum
  and one Perfekt example (right auxiliary), two collocations, the government pattern in German, Russian and English,
  and the three forms with the 3rd person present (`hilft · half · hat geholfen`). Spellings use ß (ließ, aß, maß, vergaß).
- **Same word in several collections** (D37): migration 005 changes the unique key to lemma + pos + collection; data and
  review progress are kept. helfen, bitten and schlafen now exist twice, as separate cards with their own progress.
- **Example tags** (D39): optional `tag` on collocations and examples from a closed list (Präsens, Präteritum, Perfekt,
  Plusquamperfekt, Futur I, Imperativ, Konjunktiv II, Passiv, Modalverb, Nebensatz, Frage). The card shows the tag in the
  italic line under the item (with the note, `Präteritum · note`), the full export as `  Tag: ...`. An unknown tag is an error.
- **Search** (D40): a result button names the collection only when the same word occurs twice in the results
  (`helfen (Alltag & Hilfe) - to help`). A **Topics** button sits under the results.
- **Bundled collections** (D43) are installed at start when their topics are missing, also into an existing database.
### Fixed
- The bottom menu could fold away while you typed a search. It is now sent again with every search reply
  (matches, no matches, search prompt); the placeholder reads "Type a word to search".
### Changed
- The search reply is two messages: the match count (with the bottom menu), then the result buttons.
- The batch validator treats the same lemma in two different topics as two entries; the same lemma and pos in one topic is still a duplicate.
### Known
- Plusquamperfekt is in the tag list but no verb uses it yet; the collection focuses on Präteritum and Perfekt.


## baseline-6 - v0.7.1, Card tidy-up (2026-12-05)
### Changed
- **Notes sit under the item they explain** (D41): a collocation note is one italic line below the collocation,
  an example note one italic line inside the quote block, the word note one line before the quiet line.
  The grouped notes block and the repeated phrase labels are gone. The same rule applies to the full export
  (`  Note: ...` under the item) and to the plain card used by review and the CLI.
- `note_line`: identical RU and EN text is shown once; otherwise `RU / EN` on one line. Single-language modes use the same function.
- Seed audit: notes reduced from 131 to 21. A note stays only if it adds something that is not in `case_gov`,
  `forms` or the sentence; all of them are one short line.
- Validator: a note longer than 90 characters is a warning. Authoring prompt updated (rule 4).
### Not changed
- No schema change, no migration. Contract v2 is unchanged.


## baseline-5 - v0.7.0, Content contract and export v2 (2026-12-05)
### Added
- **Settings** button on the bottom keyboard (third button of row 2, so the keyboard stays at two rows) and `/settings`.
  The screen shows card view and export mode with a button for each; the list of settings is built from one list,
  so later releases add rows without new screens.
- **Entry contract v2** (see docs/SPECIFICATION.md and docs/PROMPT_VOCAB_AUTHORING.md):
  - `pos` and `features` are separate fields from a closed grammar glossary (German, English and Russian forms are stored in code).
  - Nouns: lemma with article (`der Termin`), a separate `plural` field; the card shows `der Termin, -e`.
  - `case_gov_ru` and `case_gov_en` explain every government pattern.
  - `topic_ru`, `topic_en` and `topic_level` (declared per entry; a topic can have packages for several levels).
  - Notes come in pairs (both languages or none); item notes are shown with their phrase ("früh aufstehen: ...").
  - Verb examples: at least three, one Perfekt example; senses of a meaning are separated by ";".
- The validator rejects `|`, line breaks and long dashes in any field, unknown glossary terms, noun/article/gender mismatches,
  and a verb without exactly one of regelmäßig / unregelmäßig. Missing example minimums are **warnings** (printed by `dt import`).
- Migration 004 rebuilds the content tables (backup `before-v4` first; `user_settings` is kept).
- **Export v2**: columns `word | part of speech | features | level | forms | Russian | English`; the header line
  (with the word count) and the column line are repeated at the top of every message; fields are cleaned
  (`|` becomes `/`, no line breaks); full mode uses the same field names and explains the government pattern.
- Seed rewritten to the new contract: 30 entries, every verb has at least three examples, one in Perfekt,
  Russian and English notes everywhere, topic names in three languages.

### Changed
- Long dashes (em and en) removed from bot texts, buttons, export, CLI, seed data and all documents. Word buttons read "lemma - meaning";
  level ranges read A1-A2. A test scans the project for them.
- The legacy aliases `cefr_level`, `notes` (entry and item) and the column `entries.topic` are gone (D26).
- Topic identity is (name, level).

### Not changed
- Card styles, review, stats, languages shown (the grammar line is still German until v0.8).

### Upgrade notes
- The dictionary is rebuilt from the seed on first start and **review progress starts from zero** (accepted). The old file is kept in `backups/`.

## baseline-4 - v0.6.0, Polish and Export (2026-12-05)
### Added
- **More / Less** replace Details / Less. The chosen view is remembered per Telegram user and used for every
  card: opened from a word list, Previous / Next, and opened from search results. It survives restarts.
- Migration 003: `user_settings` table (card view, export mode) keyed by Telegram user id. Existing data is kept;
  a backup is made before the upgrade.
- **Export** replaces LLM pack. Two modes, remembered per user and switched on the Export screen:
  focused (header line, column line, one line per word: word | part of speech | level | forms | Russian | English)
  and full (all card information in compact Markdown). No links. Sent as code blocks (tap to copy), split at word
  boundaries when long, with a **File** button that sends the same text as a `.md` file.
- `/export [topic]`; `/llm_pack` is kept as an alias.
- Icons on the bottom keyboard only: 📚 Topics, 🔍 Search, 🔁 Review, 📊 Stats, 📤 Export.
- `docs/ROADMAP.md`: all planned releases and parked ideas; BACKLOG.md reorganised.

### Changed
- The LLM pack text format (verbose card dump) is gone from the bot.
- Previous, Next, More, Less and the other inline buttons have no icons.

### Not changed
- Card content and styles, review, stats, database content. Export shows Russian and English together until the
  content-language setting exists (v0.8).

## baseline-3 - v0.5.0, interface release (2026-12-05)
### Added
- Permanent reply keyboard: Topics | Search, Review | Stats | LLM pack. `/start` shows the welcome line and the topic list.
- Word list per topic: 8 words per page, one button per word ("lemma - English meaning"), page buttons that wrap,
  Topics button back. The list message is edited in place.
- Cards open from the list with Previous / position / Next (in list order), Details / Less and Back to list
  (returns to the page that holds the word).
- Search by typing: any text that is not a command or a keyboard button is a search. Results are a tappable list
  (up to 20); a tap opens the card as a new message below the list, with Details / Less.
- LLM pack button: topic list, then the study pack chunks. `/llm_pack` without a topic opens the same list.
- Callbacks use topic ids and entry ids instead of list positions.
- Clean Ctrl+C stop: prints "Bot stopped." and exits with code 0.
- `meaning_label` in the card module (English now; the per-user language arrives in the language release).

### Changed
- `/topics`, `/topic <name>` and the topic buttons open the word list instead of a card.
- The conjugation link button is labelled "Verbformen" (the link already pointed to verbformen.com).
- `/search` results are buttons instead of a text list.
- Help text lists the buttons and commands.

### Fixed
- `test_sm2_progression_and_review_recording` compared against a fixed date and would fail after 5 December 2026;
  it now works relative to the current time.

### Not changed
- Database schema (still version 2), review and stats, card styles and the default style (not frozen).

## baseline-2 - v0.4.0, stage v0.2 Card (2026-12-05)
### Added
- Card renderer (`core/card.py`): one pure function from an entry to Telegram HTML.
  Focus view: word, RU and EN meaning, one quiet line (part of speech · level).
  Extended view: forms, case government, meanings, collocations, examples, notes grouped at the bottom
  without labels, quiet line with topic, related words. A long extended view is split at block boundaries.
- Three named styles: `stacked`, `inline`, `spaced`. Default `stacked`; set `CARD_STYLE` in `.env`.
- Bot: `/topics` and `/topic` open one card at a time. Buttons Previous / position / Next (wrapping),
  Details / Less edit the same message; a conjugation link button in the extended view.
- Bot: `/lab <word>` shows one card in every style, focus and extended.
- CLI: `dt card <word> [--style S] [--view focus|extended|both] [--html]`.
- Snapshot tests for every style and view; bot tests for the card buttons and the lab.
- `docs/SPECIFICATION.md` (copy of the specification, revision 50) is now part of the package.

### Changed
- `/topic` and the topic buttons no longer send every card of a topic; they open the first card with navigation.
- Review (`/review`, `dt review`) and `dt topic` keep the old plain card layout.
- Bot help text and CLI banner show the package version.

### Not changed
- Database schema (still version 2, no migration).
- Style winner is not frozen yet: pick one with `/lab`, then it is recorded in BOT_UX.md and the others removed.

## baseline-1.1 - v0.3.3, hotfix (2026-12-05)
### Fixed
- Telegram connection failures on Windows with a VPN (`network name is no longer available`): the bot now uses
  IPv4 only by default. Set `TELEGRAM_FORCE_IPV4=0` in `.env` to allow IPv6.
- Start-up checks the token and the connection, retries up to 5 times, and on failure prints a short message
  (exit code 3) instead of a traceback. A rejected token also gives a short message (exit code 2).
- The HTTP session is closed on exit.
- Import order in `cli/main.py` (ruff I001).

### Not changed
- Clean Ctrl+C stop is still in the backlog (v0.3).

## baseline-1 - v0.3.2, stage v0.1 Data (2026-12-05)
### Added
- Numbered SQL migrations (`001_baseline`, `002_topics_users_notes`) with a `schema_version` table; databases
  are upgraded automatically, each step in its own transaction; newer databases are refused.
- `topics` table (ordered; new topics appended in order of first appearance); entries link by `topic_id`.
  The old `entries.topic` column is still written as a copy of the name for one release.
- `users` table with the single owner row (progress tables are unchanged).
- Optional note fields: card-level `note_ru`, `note_en`; per-item `notes_ru`, `notes_en`
  (old `notes` is read as the English note). Exported in full; shown on the card only when present.
- Import reports every problem in one run (item number, word, field) and stays all-or-nothing;
  unknown fields and duplicate entries in one file are errors; `cefr` is now required.
- Backups: copy of the database file before an upgrade and before importing into a populated database
  (`backups/`, newest 10 kept).
- `dt info` command.

### Changed
- Automatic cross-references are detected after the whole file is stored, so the result no longer depends on
  the order of entries in the file.
- Seed and sample files use the new note fields.

### Not changed
- Card layout, SM-2 review and buttons, topic buttons by list position (these are v0.2/v0.3).

## baseline-0 - v0.3.1 (2026-12-05)
Restructure and hardening of version A (v0.3). No new user-facing features.

### Changed
- Source moved to `src/deutsch_trainer/` (`core`, `bot`, `cli`); imports renamed.
- Console commands `dt` and `dt-bot` replace `mvp_cli.py` and `python -m bot.main`.
- Access check is one middleware; an empty allowlist now refuses everyone (version A let everyone in).
- The bot opens the database once at start-up and uses one shared service (version A opened it in every handler).
- One chunking function replaces two copies; long lines are wrapped instead of cut; `/search` replies are chunked.
- A router factory lets the dispatcher be built more than once (needed for tests).
- Bot start-up reads `.env` as a fallback to real environment variables; the token is never printed.
- Seed data grown from 6 to 30 entries (five per topic).

### Added
- `scripts/check.py` (ruff, mypy strict, pytest), `.gitignore`, `.env.example`, README, docs folder.
- Tests: chunking, seed quality, config, service, CLI, bot access/chunking/wiring.

### Unchanged on purpose (scheduled later)
- Card text layout, SM-2 review and its buttons, topic callbacks by list position, topic stored as text,
  first-error import validation. See `docs/STATUS.md` and `docs/BACKLOG.md`.
