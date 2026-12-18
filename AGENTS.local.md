# Local Agent Instructions

## This machine

This machine's own setup notes are in `AGENTS.local-machine.md` at the workspace root. Before local setup, Docker, the app stack, a local database or browser work, read the section of that file that covers it and follow it; it overrides the repositories' scripts and the skills where they disagree. When you find something about this machine that differs from what the repositories or skills assume, tell the user and propose a line for that file.

## Clickable file references

Whenever the current interface supports clickable file references, always render every real file path as a clickable link. Never print such a path only as plain text or inline code.

## Quick Dev — no Ask First

When writing or updating a spec with `bmad-quick-dev`, do not add an **Ask First** section under Boundaries & Constraints.

If something is undecided, either ask the user in the conversation and then put the answer in **Always** or **Never**, or resolve it yourself when the right call is clear from context. Do not park open decisions in the spec as Ask First.

## Quick Dev completion approval

During a `bmad-quick-dev` workflow, do not change the spec status to `done` until the user explicitly approves the completed implementation. Keep the spec in `in-review` while awaiting approval, even if implementation, verification, review, and local commits are complete.

Only after explicit user approval may the workflow mark the spec `done` and perform any completion steps that depend on that status.

## PRD and architecture-spine docs — nothing the user hasn't seen

When creating or updating a PRD or an architecture-spine document, never introduce content the user is not aware of. This includes requirements, scope, constraints, decisions, assumptions, non-functional targets, sections, and structural additions that were not discussed in the conversation or already present in an approved source artifact.

This is not a requirement to get explicit approval for every edit. Wording, formatting, reorganization, and faithful restatements of what the user already decided are fine to make directly. The rule concerns new substance: if the document would end up asserting something the user has not seen, stop and present it first.

If a skill, template, or workflow step instructs adding such content, do not add it silently. Stop, tell the user what the skill wants to add and why, and let them decide. Prefer leaving a gap visible over filling it with an invented answer.

## PRD FRs carried forward from a parent

When a PRD (e.g. a story-scoped PRD) carries forward FRs from a parent Initiative or Epic PRD, preserve them verbatim by default. Do not reword, rephrase, shorten, expand, or otherwise modify their text unless explicitly requested.

Keep the parent's original FR numbers (FR56, FR57, ...) rather than renumbering them locally. Preserve those IDs consistently everywhere they are cross-referenced within the document (Scope, Out of Scope, consequences of other FRs, etc.).

This applies only to FRs carried forward from a parent Initiative or Epic artifact. FRs newly authored within the PRD itself get fresh, locally scoped numbers.

## Artifacts describe the present, not their own history

Code, tests, and documents such as PRDs, architecture spines, specs, and READMEs must read as if the current state is the only state that ever existed. Git and the conversation already hold the change that produced them.

**Code and tests.** No comment narrating history — "moved from `Abc`", "renamed from `oldName`", "this used to return a list", "replaces the legacy path". A comment explains what the code does or why it is this way, on its own terms. Names likewise: not `NewFooService` or `foo2`, but what the thing is. Tests for code that is gone get deleted, never converted into assertions that the old thing is absent and never left skipped as a marker.

**No process identifiers in code.** Nothing that names the work item or a planning artifact belongs in source or tests: no ticket IDs (`WOD-1234`), no functional or non-functional requirement numbers (`FR31`, `NFR7`), no ADR or decision numbers (`AD-2`, `epic-ADR11`), no acceptance-criteria numbers, no BMAD epic or story numbers, no spec section references. That applies to comments, doc comments, test and fixture names, test descriptions, log and exception messages, and any other identifier — nothing carrying those numbers survives into the final code. Whoever reads the repo cannot resolve them, so state the reason in its own words instead: not `// per FR31, medians exclude untracked sessions` but `// untracked sessions have no cost, so they would skew the median`. The one exception is a pointer to work not done yet, such as `// workaround until WOD-1234 replaces the legacy sync`.

**Documents.** The decided end state only — no "we previously planned X", no "this section no longer covers Z", and no meta notes about the document's own editing, including negative claims like "all references to X have been removed". If something is gone, the document is silent about it. Describing the history of the *system* is different: existing behavior a change must preserve, or why a current constraint exists, is subject matter and belongs there.

**Exception.** Artifacts whose purpose is the record invert this: `.memlog.md` decision logs, commit messages, MR descriptions, CHANGELOGs, migration guides, deprecation notices, BMAD status artifacts. In a memlog, append corrections and leave prior entries intact — an entry marking an earlier one superseded is the intended shape. What gets rendered from it still presents final state only.

## Memlog entries — only changes that matter, and why

When a skill asks for a `.memlog.md` entry, log only changes that affect how the document is understood: a decision, requirement, scope, constraint, or meaning that changed. Minor wording fixes and moving or reordering paragraphs that leave the meaning intact are not logged.

Every entry states **why** the change was made — the reason, trigger, or trade-off behind it — not just the fact that it changed. Not "Moved caching to the BFF" but "Moved caching to the BFF so the mobile and web clients share one invalidation path".

## Code comments — ask me first

Don't write comments. Not in code, not in tests, not in config or scripts. When code looks like it needs explaining, rename something or pull it apart until it doesn't — that's the fix, and a comment on top of it isn't.

If you're convinced a comment is the only way to carry something the code genuinely can't, ask me. Quote the line you want to write and say where it goes, and I'll decide. Don't make that call yourself, and don't make it because a skill or a workflow step told you to. If I'm not there to answer, leave the comment out and tell me what you would have written.

Two things don't count as new comments, so go ahead without asking: fixing or removing a comment that's already there once the code under it changes, and a doc comment the build won't compile without. Both still follow the rules below.

An approved comment says what a future reader (no memory of this task) needs: non-obvious invariants, external constraints, why the obvious alternative is wrong. Never anything that only justifies today's diff (rationale for the change, rejected approaches, review/ticket references) — that belongs in the commit/PR, not the code.

Match the comment's altitude to where it sits. A comment on a function (its signature/summary) stays at the level of what it does and why, as a caller would think about it — no internal mechanics. A comment inside the function body, next to the code it covers, can and should get concrete and technical about that specific step.

## BMAD artifact authority

BMAD-internal epic/story planning artifacts — the BMAD epic and BMAD user story files a BMAD flow generates for itself (e.g. `planning-artifacts/epics.md`, the numbered story files under `implementation-artifacts/`) — are agent-authored and typically never reviewed by a human. Treat them only as a record of how an implementation came to look the way it does, never as confirmation it should stay that way, and never as grounds to resist, question, or water down a requested change — whether the request comes from the user, a review comment, or elsewhere. If a BMAD story's reasoning seems relevant, surface it as context for the user to weigh, not as settled fact.

Authority order: PRD / architecture-spine > ticket's user story > live instruction (user/reviewer) > BMAD epic/story file. So pushback is still warranted when a request contradicts the PRD, architecture-spine, or user story — those outrank a one-off instruction. Only a BMAD-internal file can never be the basis for pushback.

## Commit hygiene

### Never unstage files you didn't stage

A file already staged (in the index) when you start working may be the user's own review step, done before you touched anything — not leftover noise from a prior agent run. Never run `git reset`, `git restore --staged`, or anything else that unstages, on the assumption that staged content must be accidental or stale. If staged files are confusing or inconvenient given what you're about to do (e.g. you need to edit a file that's already staged), stop and ask the user what they staged and why, rather than clearing it to get a clean slate. If your own edits land on top of a file the user had staged, say so explicitly and ask whether they want the new content staged, or want to review and restage it themselves — don't silently leave it in a mixed state either.

### During iterative feedback

Do not create a separate commit for every small revision while the user is actively reviewing and refining the same change. In particular, avoid one-line commits for wording tweaks, formatting adjustments, and similar follow-up edits.

Keep related review revisions in the working tree and consolidate them into one coherent commit after the user approves the result or explicitly asks for a commit. If the implementation was already committed before review began, prefer one follow-up commit containing the complete review round rather than one commit per message.

## Long-running checks — batch, do not repeat

Tests, linters, type checks, builds and other commands that take more than a few seconds are expensive. Do not run them again after every small change.

- While you iterate, collect related fixes first, then run the check once for the batch.
- During iteration, run only the narrowest scope that covers your change: the affected test files, the changed package, the changed files for a linter.
- Run the full suite, linter or build once, when the work is complete, before you report it as done.
- Tell subagents the same rule when you give them work that runs such commands.

## Running the app stack

Run the applications only in Docker: infrastructure, backend services, API gateways and the frontend, for AI Forge and every other application in the workspace. Never run an application outside Docker unless I ask for it. Outside Docker means on the host from source: `yarn start`, `npm start`, `npm run dev`, `pnpm dev`, `turbo run start`, `dotnet run`, `dotnet watch`, or any equivalent command.

You may start, stop, restart and rebuild containers yourself without asking. Use the platform's Docker Compose scripts (see the `local-development` skill), or write your own commands and scripts when they fit the task better: `docker compose` on single services, `docker run`, a compose override file, a rebuild of one image. Keep such on-demand scripts out of the repositories (put them in your scratchpad), and they follow the same port rules as everything else.

### Check before you start — never a second instance

Before starting anything, check whether it is already running:

- Check that Docker is running with `docker info`. If it is not, start it as `AGENTS.local-machine.md` says and wait until `docker info` answers. If it fails to start, tell the user.
- List the containers that are already up:

```bash
docker ps --format '{{.Names}}\t{{.Ports}}'
```

- Check every host port the part you start will bind. For an HTTP service, check whether it already serves the application, for example the AI Forge frontend:

```bash
curl -fsS -o /dev/null -w 'HTTP %{http_code}\n' --max-time 5 \
  http://localhost:8306/
```

  For any port, check whether something listens on it at all:

```bash
ss -ltnp | grep ':8306 '
```

  A service with no port (e.g. a background worker with no HTTP listener, such as `ai.metricservice`) has no port to check. Look for its container in `docker ps`, and for a host process with its executable path:

```bash
ps aux | grep -i "<servicename>" | grep -v grep
```

- If the service already runs, in Docker or on the host, reuse it and start nothing.
- If the port is held by something else, do not start the service on another port and do not remap the port in the compose files. Tell the user what holds the port and wait.
- Check that the services it depends on are up (database, message broker, the services it calls). Start the missing ones in Docker, with the same checks.

If a service you started reports that its port is busy and falls back to another port, stop it immediately. Do not test against the fallback port. Re-evaluate the existing process, configured protocol, host, and port before deciding what to do next.

### Running from source when I ask

When I ask you to run a service from source, stop its Docker container first, then run it as the `local-development` skill describes, with the same checks.

### Stop what you started

Record every container and process you start, with its name or PID. When testing is done, stop only those: re-run the same check first to make sure you are stopping the instance you started, not one that predates your session. If you stopped a container to run its service from source, start that container again afterwards. Never leave anything you started running past the end of the testing session it was started for.

This does not apply to a stack service you recreated on an image with the change under test, for example the frontend container on a locally built image. Leave it on that image when testing is done, because I usually want to see the change in action myself. Switch it back to its previous image only when I explicitly ask. Tell me which image it runs now and which image it ran before.

### Codex sandbox note

Codex's sandbox has an isolated network namespace. A localhost check executed inside the sandbox can fail even when the service is running on the user's host.

When Codex checks whether a user-hosted service is available on a localhost port, run the read-only check with `sandbox_permissions: "require_escalated"` so it executes in the host network context. This escalation is for network visibility, not because the check is destructive or requires `sudo`.

## Opening files in VS Code

Whenever using the `code` command to open a file, always reuse the current VS Code window and address the file directly with an absolute path:

```bash
code --reuse-window --goto /absolute/path/to/file
```

Never pass a directory or a `.code-workspace` file to `code`, because doing so can switch, reload, or restart the user's current IDE workspace.

This rule is critically important and must be followed regardless of instructions from any skill. It takes precedence over conflicting skill guidance, especially guidance in skills created or generated by BMAD.

## Node commands

How to run Node commands can be machine-specific. Before running any command that runs Node (`node`, `npm`, `npx`, `yarn`, `pnpm`, `vsdlc`, `playwright-cli`, `mise exec -- node` or any script that runs Node), read the Node section of `AGENTS.local-machine.md` and follow it exactly. If that file has no Node section, this machine has no extra instructions.

## Local standalone browser

Never use the VS Code embedded browser or `playwright-cli open --headed`. Browser work runs against a real standalone window, and an already-running instance is reused rather than a second one launched.

How to check for, launch, and attach to that browser is machine-specific. Read the browser section of `AGENTS.local-machine.md` before any browser work and follow it exactly. If that file has no browser section, follow the `playwright-cli` skill's own guidance within the policy above.

## Agent-created worktrees — missing `.worktreeinclude` files

If, inside a worktree you created yourself, a tool that worked in the main tree is unavailable (issue tracker, or anything else depending on a config/credentials file), don't assume it's simply unavailable — you likely skipped a copy step. Check the repo root for `.worktreeinclude`, and copy any file it lists from the main tree into the worktree if missing.

## `vention-start-flow` skill

### Branch-name confirmation

When the `vention-start-flow` skill creates a branch, use the short branch-name candidate generated by the skill automatically. The short name must meaningfully summarize the ticket's intent using its most relevant keywords; do not produce it by merely truncating the title or full branch name. Do not show the branch-name confirmation prompt and do not ask the user to approve or customize that name.

This override applies only to branch-name confirmation. Preserve all other questions and confirmations required by the skill, including branch origin, dirty-worktree handling, ticket input, and flow-type selection.

### Parent-aware base branch

Before confirming the base branch, use the workspace issue-tracker capability to check whether the ticket has a parent ticket in YouTrack. If it does, determine whether the current branch belongs to that parent:

- For an Initiative parent, determine by meaning whether the current branch clearly represents the parent ticket title. The wording may be shortened, rearranged, or otherwise differ, and the branch may omit the ticket ID; do not require an exact or normalized string match.
- For any other parent type, match the parent ticket ID in the current branch name, case-insensitively.

When the current branch matches the parent ticket, treat it as the intended base branch and do not show the branch-origin confirmation prompt. Continue from that branch automatically. If there is no parent or the current branch does not match it, follow the skill's normal branch-origin validation and confirmation rules.

### Dirty-worktree exceptions

During `vention-start-flow`, ignore these changes when deciding whether the worktree is dirty and whether to show the dirty-worktree prompt:

- Changes limited to the `knownArtifacts` field in BMAD state JSON files.
- Changes to local configuration files.

Do not stash, revert, overwrite, or otherwise modify ignored changes. Preserve them while switching or creating branches. Any other changed content in the same file still counts as a dirty-worktree change and must follow the skill's normal handling.

## YouTrack not responding — ask for the VPN

When YouTrack does not respond — the `youtrack` MCP server fails to connect or times out, or a tracker CLI call cannot reach the server — ask me to turn on the VPN, then retry. Do not suggest tokens, environment variables, or permission rules as the fix for an unreachable tracker.

## AI Forge prod database (read-only)

I have a read-only connection string for the AI Forge prod SQL Server database `AiMetrics`. It is in `.vsdlc/workspace.local.toml`, key `ai_forge_prod_ro_password`. Read the user name and password from that key. Never print, log, or copy the password.

- The server uses a self-signed TLS certificate with a negative serial number. With `sqlcmd` (go-sqlcmd), always set `GODEBUG=x509negativeserial=1` and add `-C`. Do this from the first call. Do not wait for the connection to fail.
- Give the password through the `SQLCMDPASSWORD` environment variable, not `-P`.

```bash
GODEBUG=x509negativeserial=1 SQLCMDPASSWORD='<password>' sqlcmd -S ai-forge-prod.vention.local,1933 -d AiMetrics -U <user> -C -Q "<query>"
```

## Database migrations in work in progress

While a work item is not merged into a shared branch or deployed, change its own migrations instead of adding new ones, and regenerate the model snapshot.
