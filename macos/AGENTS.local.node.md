# Node commands — unset `NODE_USE_SYSTEM_CA`

Machine-specific procedure referenced by `AGENTS.local.md`. Platform: macOS.

On this Mac, Node 22 waits about 40 seconds when it first uses TLS if `NODE_USE_SYSTEM_CA=1` is set: it reads the macOS keychain and one call stalls. The Claude desktop app sets this variable for every agent shell. The command does not fail. It only looks stuck.

Start every command that runs Node with the variable unset. This includes `node`, `npm`, `npx`, `yarn`, `pnpm`, `vsdlc`, `playwright-cli`, `mise exec -- node` and any script that runs Node:

```bash
env -u NODE_USE_SYSTEM_CA npm install
```

Each shell call starts a new shell, so put the prefix on each command. When a Node command is slow or hangs, check this first. Do not kill it and run it again without the prefix.
