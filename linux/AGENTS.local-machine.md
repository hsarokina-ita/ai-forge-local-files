# This machine — Linux

Machine-specific setup referenced by `AGENTS.local.md`. Read the section that matches the task before you act on it.

Platform: Linux Mint with Cinnamon on X11, kernel 6.8, systemd user services. Docker runs as Docker Desktop for Linux.

## Docker

Docker Desktop for Linux, context `desktop-linux`. If `docker info` does not answer, start it yourself and wait until it does:

```bash
docker desktop start
```

Do not switch the Docker context and do not start the system `docker` service instead. If Docker Desktop fails to start, tell the developer.

## AI Forge local stack — SQL Server 2022

SQL Server 2019 does not run on this machine: `mssql/server:2019-CU25-GDR1-ubuntu-20.04` aborts at startup with `SIGABRT`, even in a fresh container with no data volume. The AI Forge stack (`wod-ai-forge`) therefore runs `mcr.microsoft.com/mssql/server:2022-latest`, and its data volume `wod-ai-forge_sqlserver_data` was created by SQL Server 2022 and cannot go back to 2019. The repository still pins 2019 in `ai.continuousintegration/docker-compose/configurations/localhost.env`; this machine overrides it.

- Every `docker compose` command for the stack exports `SQLSERVER_VERSION=2022-latest`, also when it does not target `sqlserver`: compose recreates any service whose resolved configuration changed.
- Do not run `localhost-start.sh` (`localhost-start.ps1`, `docker-compose-up.ps1`). They bring SQL Server back on the 2019 image from `localhost.env`, and they call `/opt/mssql-tools/bin/sqlcmd`, which the 2022 image does not have. Recreate single services with `docker compose` instead, from `ai/ai.continuousintegration/docker-compose/configurations`:

```bash
export SQLSERVER_VERSION=2022-latest
docker compose -f docker-compose.yml -f docker-compose.services.yml -f docker-compose.persistence.yml \
  -f docker-compose.services.localhost.yml -f docker-compose.logging.yml -f docker-compose.proxies.yml \
  -f /home/ann40a/Projects/ai-forge-local-files/linux/docker-compose.ai-forge-sqlserver-2022.yml \
  --env-file localhost.env -p wod-ai-forge up -d --no-deps <service>
```

  Set the image tag variable of the service you recreate as well (`WOD_AI_FORGE_SERVICE_VERSION`, `WOD_AI_FORGE_API_VERSION`, `AIFORGE_FRONTEND_VERSION`, `METRICSERVICE_VERSION`, `COMPANYAPISERVICE_VERSION`).
- `sqlcmd` in the container is `/opt/mssql-tools18/bin/sqlcmd -C`; add `-I` for inserts. SQL Server listens on `localhost:1933`, database `AiWodAiForge`.
- The repository's compose health check for `sqlserver` calls the 2019 path `/opt/mssql-tools/bin/sqlcmd`. The override `docker-compose.ai-forge-sqlserver-2022.yml` next to this file points it at `/opt/mssql-tools18/bin/sqlcmd -C`. Pass it as the last `-f` file in every `docker compose` command for the stack: without it, compose drops the override the next time it recreates `sqlserver`, and Docker reports the container `unhealthy` again.
- `wod-ai-forge-wodaiforge.api-1` reports `unhealthy` because its image's `HEALTHCHECK` calls `/health`, which the API's authorization fallback policy answers with 401. The API itself works.
- Production runs SQL Server 2019 CU25-GDR (15.0.4360.2) Express on Linux, every AI Forge database at compatibility level 150. To compile queries the way production does, every local database and `model` are at compatibility level 150. A database created later inherits 150 from `model`; one restored or attached from elsewhere keeps its own level, and a recreated data volume starts at 160. Set such a database back to 150:

```bash
docker exec -e SQLCMDPASSWORD="<SQLSERVER_SA_PASSWORD from localhost.env>" wod-ai-forge-sqlserver-1 \
  /opt/mssql-tools18/bin/sqlcmd -C -S localhost -U sa -Q "ALTER DATABASE [<database>] SET COMPATIBILITY_LEVEL = 150"
```

- Level 150 does not hide T-SQL that SQL Server 2022 accepts at every level, such as `GREATEST`, `LEAST` and `IS [NOT] DISTINCT FROM`. A query that uses it runs locally and fails in production; keep hand-written SQL and migrations to what SQL Server 2019 supports.

## Playwright standalone browser

The browser runs from Chrome for Testing in the Playwright cache.

The test browser runs on its own nested X display, `:9`, served by Xephyr. On the desktop it shows up as one window titled "Forge Playwright". Chrome's requests to activate its window (on `tab-select`, or when a page opens a tab or popup) stay inside Xephyr, so the test browser never takes focus from the developer's current app. Never launch the test browser on the main display `:0`.

| Unit | Runs |
|---|---|
| `forge-playwright-display` | Xephyr, display `:9` |
| `forge-playwright-keyboard` | Keeps the keyboard of `:9` on the US layout |
| `forge-playwright-browser` | Chrome for Testing on `:9`, CDP on port 9224 |

### 1. Reuse a running browser

Check whether the existing browser's CDP endpoint is available:

```bash
curl --fail --silent --show-error http://127.0.0.1:9224/json/version
```

- If the command succeeds, the test browser is already running. Reuse it, skip to step 4, and do not launch another browser.
- If it fails, check for both a matching browser process and any active Forge browser unit (the unit may have a numeric suffix):

```bash
pgrep -af '[c]hrome.*--remote-debugging-port=9224'
systemctl --user list-units --type=service --state=active \
  'forge-playwright-browser*.service'
```

- If either check finds a browser, it is still starting or its CDP endpoint is unhealthy. Do not launch another instance. Inspect matching units with `systemctl --user status 'forge-playwright-browser*.service'`, then retry the CDP check.
- Go on to step 2 only when the CDP check fails, no matching browser process exists, and no matching Forge browser unit is active.

### 2. Make sure the Xephyr display is up

```bash
systemctl --user is-active forge-playwright-display.service
ls -l /tmp/.X11-unix/X9
```

- If the unit is active and the socket exists, reuse the display and go to step 3.
- If the socket exists but the unit is not active, something else holds display `:9`. Do not start Xephyr and do not pick another display number. Tell the developer what holds it and wait.
- If neither exists, start Xephyr and wait for its socket:

```bash
systemctl --user reset-failed forge-playwright-display.service 2>/dev/null
systemd-run --user --unit=forge-playwright-display \
  --setenv=DISPLAY=:0 \
  --setenv=XAUTHORITY=/home/ann40a/.Xauthority \
  /usr/bin/Xephyr :9 -screen 2560x1600 -resizeable -no-host-grab \
  -title "Forge Playwright" -nolisten tcp
for i in $(seq 1 20); do [ -S /tmp/.X11-unix/X9 ] && break; sleep 0.25; done
```

The Xephyr window takes focus once when it first appears, because it is a new window on the desktop. Starting or restarting the browser inside it does not.

Whether you started the display or reused it, make sure its keyboard watcher runs. Xephyr copies the desktop's `ru,us` keymap with Russian as the first group, copies it again whenever the desktop keymap is reloaded, and does not follow the desktop's layout switch, so without the watcher the developer types Cyrillic in the test browser. A one-off `setxkbmap` does not last. The watcher checks the keymap of `:9` twice a second, sets it back to US when Xephyr has replaced it, and exits with the display:

```bash
systemctl --user is-active forge-playwright-keyboard.service || {
  systemctl --user reset-failed forge-playwright-keyboard.service 2>/dev/null
  systemd-run --user --unit=forge-playwright-keyboard --setenv=DISPLAY=:9 /bin/bash -c '
while keymap="$(xmodmap -pke 2>/dev/null)"; do
  grep -q "^keycode  31 = i I" <<<"$keymap" || setxkbmap -layout us -model pc105 -rules evdev
  sleep 0.5
done'
}
```

### 3. Launch Chrome on the Xephyr display

The desktop runs at 192 DPI, so Chrome gets a device scale factor of 2. `--window-size` is in CSS pixels: 1280×800 fills the 2560×1600 Xephyr screen. The profile lives in `~/.cache/forge-playwright-profile` so the developer's sign-ins survive a reboot; `/tmp` is cleared on every boot.

The local AI Forge proxy (`https://localhost:9505`) serves `certificates/web/web-localhost-*.crt` from `ai.continuousintegration`, signed by "DreamTeam WOD Root CA", which neither the system nor the test browser trusts, so Chrome stops with `ERR_CERT_AUTHORITY_INVALID`. `--ignore-certificate-errors-spki-list` makes the test browser accept that one certificate key and nothing else; it works only together with `--user-data-dir`. Do not use `--ignore-certificate-errors`, which turns off the check for every site, sign-in pages included. When the certificate is replaced with a new key, compute the new hash and change the flag:

```bash
echo | openssl s_client -connect localhost:9505 -servername localhost 2>/dev/null \
  | openssl x509 -pubkey -noout | openssl pkey -pubin -outform der \
  | openssl dgst -sha256 -binary | base64
```

```bash
systemctl --user reset-failed forge-playwright-browser.service 2>/dev/null
systemd-run --user --unit=forge-playwright-browser \
  --setenv=DISPLAY=:9 \
  /home/ann40a/.cache/ms-playwright/chromium-1232/chrome-linux64/chrome \
  --user-data-dir=/home/ann40a/.cache/forge-playwright-profile \
  --ignore-certificate-errors-spki-list=hfPRvi+8tzwmfq8/EdB+xjx9rqxWglHmgm9SLGKLQOI= \
  --remote-debugging-port=9224 \
  --class=ForgePlaywright \
  --force-device-scale-factor=2 \
  --window-position=0,0 \
  --window-size=1280,800 \
  --new-window \
  --no-first-run \
  --no-default-browser-check \
  http://localhost:8306
for i in $(seq 1 30); do curl -fsS --max-time 1 http://127.0.0.1:9224/json/version >/dev/null && break; sleep 0.5; done
```

### 4. Attach Playwright

Attach to the same browser and keep using the named session:

```bash
playwright-cli -s=forge-test attach --cdp=http://127.0.0.1:9224
playwright-cli -s=forge-test snapshot
```

### 5. Stop what you started

When testing is done, stop only the units you started in this session. Stop the browser and the keyboard watcher before the display, because both exit with their display:

```bash
playwright-cli -s=forge-test close
systemctl --user stop forge-playwright-browser.service
systemctl --user stop forge-playwright-keyboard.service
systemctl --user stop forge-playwright-display.service
```

If you reused a display or a browser that was already running, leave it running.

### Limits of the nested display

- Xephyr runs no window manager. Popups and undocked DevTools open as stacked windows inside it and cannot be moved or maximized. Resizing the outer window does not resize Chrome.
- The clipboard is not shared between the desktop and the test browser.
- Xephyr renders without the GPU, so heavy animations and WebGL use more CPU.

Run the display launch, the browser launch and the CDP interaction commands with desktop/network sandbox escalation when required.
