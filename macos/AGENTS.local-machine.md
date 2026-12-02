# This machine — macOS

Machine-specific setup referenced by `AGENTS.local.md`. Read the section that matches the task before you act on it.

## Node commands — unset `NODE_USE_SYSTEM_CA`

On this Mac, Node 22 waits about 40 seconds when it first uses TLS if `NODE_USE_SYSTEM_CA=1` is set: it reads the macOS keychain and one call stalls. The Claude desktop app sets this variable for every agent shell. The command does not fail. It only looks stuck.

Start every command that runs Node with the variable unset. This includes `node`, `npm`, `npx`, `yarn`, `pnpm`, `vsdlc`, `playwright-cli`, `mise exec -- node` and any script that runs Node:

```bash
env -u NODE_USE_SYSTEM_CA npm install
```

Each shell call starts a new shell, so put the prefix on each command. When a Node command is slow or hangs, check this first. Do not kill it and run it again without the prefix.

## Playwright standalone browser

The browser is the Playwright-managed Chromium build, run via `npx` with a dedicated persistent profile (no OS service manager involved).

For interactive AI Forge browser work, use the Playwright-managed Chromium build with the dedicated persistent profile configured in:

```text
.playwright-cli/ai-forge-chromium.config.json
```

Open the app with:

```bash
npx --yes @playwright/cli \
  --config=.playwright-cli/ai-forge-chromium.config.json \
  open http://localhost:8306/
```

- Use `npx`; a global `playwright-cli` installation is not required.
- Do not add `--browser=chrome`, because that selects branded Chrome rather than the managed Chromium build.
- Do not use the default in-memory profile for authenticated workflows. The configured profile preserves login after the browser is closed.
- The `AutomationControlled` command-line flag warning is expected in this automation-only browser and does not affect the user's normal Chrome profile.
