---
# TODO(copy): draft, not approved.
title: Closing a JetBrains Air tab doesn't stop the Claude Code session
seoTitle: Claude Code keeps running after closing a JetBrains Air tab
summary: Close a JetBrains Air tab with the X, and Claude Code keeps running in the background with its MCP servers. What that costs in memory, and how to stop it.
---

<aside>

**TL;DR** Type `exit` or archive the session instead of closing the tab with the X. If you already have sessions left behind, [copy my prompt](#let-your-agent-check-it) and your own agent will check your machine. There is also [a script for Linux](#do-it-yourself-on-linux) that stops them automatically.

Tested in December 2026 with PhpStorm 2026.3.2 and Claude Code 2.1.358 on Ubuntu 26.04.

</aside>

For a while my laptop ran hot and felt slow during ordinary work, although neither memory nor CPU looked especially busy. I went looking for the reason together with Claude, and it found something I did not expect: twelve Claude Code sessions, up to four and a half days old. I had closed all of their tabs.

I can't say those sessions were the only reason for the heat. But I had no idea they were there, and the IDE never warned me.

## Closing the tab is not `exit`

I run Claude Code in PhpStorm and PyCharm, in the terminal tabs of JetBrains Air. There are three ways to finish a chat, and on the screen they look the same:

| What you do         | The tab | The processes    |
| ------------------- | ------- | ---------------- |
| Type `exit`         | closes  | all stop         |
| Archive the session | closes  | all stop         |
| Click the X         | closes  | all keep running |

Air works this way by design. Each session runs under a small program called `air-session`, and its own help describes it as "the supervisor of an agent session that outlives the IDE". The X only disconnects the terminal from it. That is useful if you want to come back to a running task. But I found no timeout and no setting for it, so a session you never come back to just stays.

The regular IDE terminal had a bug with the same symptom: programs in a closed tab kept hanging until you quit the IDE. JetBrains marked it as fixed in 2026.3.2 ([IJPL-259859](https://youtrack.jetbrains.com/issue/IJPL-259859)). Air is a different case: I tested it on 2026.3.2, and its sessions keep running even after the IDE is closed.

## What a closed tab costs

I counted memory as PSS plus swap, so shared pages are not counted twice.

| Closed sessions                     | Memory, RAM + swap |
| ----------------------------------- | ------------------ |
| 1                                   | about 330 MB       |
| 6, closed within the last half hour | 2.0 GB             |
| 8, between 17 and 29 hours old      | 2.7 GB             |

Claude Code itself is less than half of that. The rest is mostly MCP servers, because every session starts its own copies. I have two, Context7 and Playwright, and with their wrappers one closed tab means eight processes. With more servers it will be more.

The CPU cost of an idle session is small: about 1.3% of one core each.

Whether this matters depends on your machine and your habits. The common advice for coding agents is to start a new session for every task, to keep the context clean. If you do that and close tabs with the X, the sessions add up.

## Fix it

The simplest fix is a habit: type `exit` or archive the session in Air instead of clicking the X.

For the sessions that are already there, and for the days when the habit fails, here is how to find and stop them.

### See it in the IDE

If the MCP server of your IDE is on, open the Services tool window. Connected sessions are listed there as `claude-code`, with their duration. An old row that matches none of your open tabs is a session left behind. Ignore the newest rows: finished sessions stay in the list for a few minutes.

### Let your agent check it

If you are not sure you have this problem, or you are on macOS or Windows, start here. Give this prompt to your own agent. It looks first and changes nothing without your approval:

```text
Read https://pavliukov.com/articles/jetbrains-air-closed-tab-claude-code/ and check whether my machine has the same problem.

Only inspect at first: list the agent sessions that have no open tab, with their age and memory use. Do not stop or install anything until I approve it.

If the script from the article fits my system, explain what it does before you set it up. If I am on macOS or Windows, suggest an equivalent. The script was tested only on Linux.
```

### Do it yourself on Linux

I still click the X, so I have a script that runs every ten minutes and stops the sessions I left behind. It works only on Linux with systemd. For each session it checks three things:

1. **The tab is closed.** `air-session` reports how many terminals are connected to the session, and the script needs zero.
2. **The agent is not working.** You may close a tab on purpose while a long task is running. The script leaves a session alone if it is busy or if its status is unknown.
3. **It has been like this for 30 minutes.** That leaves time to change your mind. To change the limit, edit `GRACE_MINUTES` at the top of the script. Right before stopping a session, the script checks it once more, in case you have just reopened it.

Then it stops the session together with everything the session started. The conversation is not lost: it is saved on disk, and `claude --resume` opens it again.

Before you use it:

- Dev servers and watchers started by the session stop with it.
- A session that is waiting for your answer counts as idle, so it is stopped too.
- It handles only Claude Code sessions, not other agents.
- It reads internal files of Air and Claude Code, not a public API. An update can break it.

The comment at the top of the script explains which parts depend on Linux, so an agent can adapt it to another system.

**Install.** Save the script as `~/.local/bin/air-session-reaper`:

<details>
<summary>The full script, Python, 231 lines</summary>

```python
#!/usr/bin/env python3
"""Stop Claude Code sessions that JetBrains Air keeps running after their tab is closed.

THE PROBLEM
Closing an Air terminal tab only detaches it. A supervisor process (`air-session`) keeps the
agent and its MCP servers alive on purpose, and there is no timeout.

WHAT THIS SCRIPT DOES
Run it on a schedule, for example every 10 minutes. It stops a session only when, for
--grace-minutes:
  1. no terminal is attached to it: `clients` is 0 in `air-session list --json`, and
  2. Claude is not working: `status` in ~/.claude/sessions/<pid>.json is in STOPPABLE.
Everything the session started (MCP servers, dev servers, watchers) is stopped with it.
The conversation stays on disk: `claude --resume <id>`.

RULES TO KEEP WHEN YOU CHANGE IT
  - When in doubt, leave the session alone: unknown status, unreadable file, reused pid.
  - Check the session again right before stopping it. The tab may have been reopened.
  - Never touch entries whose `role` is not "session". They are servers shared by the IDE.

PORTING TO macOS OR WINDOWS
Tested only on Linux. Everything that depends on the system is in two sections below:
  - PATHS: where Air, Claude Code and this script keep their files.
  - PROCESSES: reads /proc. Rewrite the three functions there with `ps` on macOS, or
    PowerShell / psutil on Windows, and keep what they return.
Then check these on a real session before you trust the result:
  - `procStart` in Claude's session file equals the process start time from /proc on Linux.
    Look at what it holds on your system, and make processes() return the same format.
  - Windows has no SIGKILL. Use `taskkill /T /F` or psutil in stop().
  - Scheduling: a systemd user timer on Linux, launchd on macOS, Task Scheduler on Windows.
Start with: --dry-run --grace-minutes 0
"""
import argparse
import json
import os
import signal
import subprocess
import sys
import time
from pathlib import Path

# ------------------------------------------------------------------------------- SETTINGS

# How long a session must be closed and idle before it is stopped (--grace-minutes).
GRACE_MINUTES = 30
# How long to wait for `air-session list` and `air-session stop` to answer.
LIST_TIMEOUT_SECONDS = 30
STOP_TIMEOUT_SECONDS = 60
# How long processes get to exit after SIGTERM, and again after SIGKILL.
EXIT_TIMEOUT_SECONDS = 5

# ---------------------------------------------------------------- PATHS: system-dependent

HOME = Path.home()
# Claude Code writes <pid>.json here for every running session.
CLAUDE_SESSIONS = Path(os.environ.get("CLAUDE_CONFIG_DIR") or HOME / ".claude") / "sessions"
# Where this script remembers when it first saw each session closed. Any writable place works.
STATE_FILE = Path(os.environ.get("XDG_STATE_HOME") or HOME / ".local/state") / "air-session-reaper.json"
# The default "system directory" of JetBrains IDEs, used only if no running supervisor shows
# the real one. macOS: ~/Library/Caches/JetBrains. Windows: %LOCALAPPDATA%\JetBrains.
JETBRAINS = Path(os.environ.get("XDG_CACHE_HOME") or HOME / ".cache") / "JetBrains"
AIR_SESSION = "air-session"  # air-session.exe on Windows

# ------------------------------------------------------------ PROCESSES: system-dependent


def processes():
    """{pid: (parent pid, start time)} of all live processes, without zombies."""
    table = {}
    for entry in Path("/proc").iterdir():
        if not entry.name.isdigit():
            continue
        try:
            fields = (entry / "stat").read_text().rpartition(")")[2].split()
        except OSError:
            continue  # it has just exited
        if fields[0] != "Z":
            table[int(entry.name)] = (int(fields[1]), fields[19])
    return table


def executable(pid):
    """Path of the program a process runs, or None."""
    try:
        return Path(os.readlink(f"/proc/{pid}/exe"))
    except OSError:
        return None


def kill(pid, sig):
    try:
        os.kill(pid, sig)
    except ProcessLookupError:
        pass


# ------------------------------------------------------- Portable from here on

# Statuses in which nothing is lost by stopping. Anything else ("busy", or one we don't know) protects.
STOPPABLE = {"idle", "waiting", "shell"}


def find_binary():
    """The air-session program: from a running supervisor, else from the default directory."""
    running = {executable(pid) for pid in processes()}
    found = [p for p in running if p and p.name == AIR_SESSION and p.exists()]
    found = found or list(JETBRAINS.glob(f"*/air/bin/air-session-*/{AIR_SESSION}"))
    return max(found, key=lambda p: p.stat().st_mtime) if found else None


def list_sessions(binary, session_dir):
    cmd = [str(binary), "list", "--json"] + (["--session-dir", session_dir] if session_dir else [])
    out = subprocess.run(cmd, capture_output=True, text=True, timeout=LIST_TIMEOUT_SECONDS, check=True).stdout
    data = json.loads(out)
    if data.get("unreadable"):
        print(f"warning: unreadable sessions: {data['unreadable']}")
    return data["sessions"]


def descendants(root):
    """{pid: start time} of root and everything below it."""
    table, children = processes(), {}
    for pid, (parent, _) in table.items():
        children.setdefault(parent, []).append(pid)
    tree, queue = {}, [root]
    while queue:
        pid = queue.pop()
        if pid in table:
            tree[pid] = table[pid][1]
            queue += children.get(pid, [])
    return tree


def alive(tree):
    table = processes()
    return [pid for pid, start in tree.items() if pid in table and table[pid][1] == start]


def claude_state(pid):
    try:
        state = json.loads((CLAUDE_SESSIONS / f"{pid}.json").read_text())
    except (OSError, ValueError):
        return None
    process = processes().get(pid)
    # The start time guards against a stale file whose pid was reused.
    return state if process and str(state.get("procStart")) == process[1] else None


def stop(binary, session, session_dir):
    tree = descendants(session["child_pid"])
    cmd = [str(binary), "stop", session["id"]] + (["--session-dir", session_dir] if session_dir else [])
    result = subprocess.run(cmd, capture_output=True, text=True, timeout=STOP_TIMEOUT_SECONDS)
    # Shells the agent put in the background run in their own process group and may outlive it.
    for sig in (signal.SIGTERM, signal.SIGKILL):
        for pid in alive(tree):
            kill(pid, sig)
        deadline = time.monotonic() + EXIT_TIMEOUT_SECONDS
        while alive(tree) and time.monotonic() < deadline:
            time.sleep(0.1)
    left = alive(tree)
    if result.returncode or left:
        print(f"error: {session['id']}: {result.stderr.strip() or 'processes left'} {left}")
        return False
    return True


def main():
    formatter = argparse.RawDescriptionHelpFormatter
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=formatter)
    parser.add_argument("--grace-minutes", type=float, default=GRACE_MINUTES)
    parser.add_argument("--dry-run", action="store_true", help="only print; keeps no state")
    parser.add_argument("--air-session", type=Path, help="path to air-session (default: found automatically)")
    parser.add_argument("--session-dir", help="air-session directory (default: the one Air uses)")
    parser.add_argument("--state-file", type=Path, default=STATE_FILE)
    args = parser.parse_args()

    binary = args.air_session or find_binary()
    if not binary:
        print(f"air-session is not running and not in {JETBRAINS}: nothing to check")
        return 0
    try:
        seen = json.loads(args.state_file.read_text())
    except (OSError, ValueError):
        seen = {}

    now, detached, failed = time.time(), {}, False
    for session in list_sessions(binary, args.session_dir):
        sid = session["id"]
        if session.get("role") != "session":
            continue  # shared agent servers belong to the IDE
        state = claude_state(session["child_pid"])
        label = f"{sid} [{(state or {}).get('name') or '?'}] {session.get('cwd', '')}"
        if session.get("clients") != 0:
            print(f"keep  {label}: open")
            continue
        # The key includes the pid: Air can start a new process under the same id.
        key = f"{sid}:{session['child_pid']}"
        detached[key] = since = seen.get(key, now)
        if not state:
            print(f"keep  {label}: closed, agent state unknown")
            continue
        if state.get("status") not in STOPPABLE:
            print(f"keep  {label}: closed, status {state.get('status')}")
            continue
        quiet = (now - max(since, state.get("statusUpdatedAt", now * 1000) / 1000)) / 60
        if quiet < args.grace_minutes:
            print(f"wait  {label}: closed and idle for {max(quiet, 0):.0f} of {args.grace_minutes:g} min")
            continue
        if args.dry_run:
            print(f"would stop {label}")
            continue
        # The tab may have been reopened, or work resumed, since the list was read.
        fresh = next((s for s in list_sessions(binary, args.session_dir) if s["id"] == sid), None)
        recheck = claude_state(session["child_pid"])
        if not fresh or fresh.get("clients") != 0 or not recheck or recheck.get("status") not in STOPPABLE:
            print(f"keep  {label}: changed just now")
            continue
        if stop(binary, session, args.session_dir):
            detached.pop(key)
            print(f"stop  {label}: resume with `claude --resume {state.get('sessionId')}`")
        else:
            failed = True

    if not args.dry_run:
        args.state_file.parent.mkdir(parents=True, exist_ok=True)
        args.state_file.write_text(json.dumps(detached))
    return int(failed)


if __name__ == "__main__":
    sys.exit(main())
```

</details>

Make it executable and see what it would stop right now. This command changes nothing:

```bash
chmod +x ~/.local/bin/air-session-reaper
~/.local/bin/air-session-reaper --dry-run --grace-minutes 0
```

Then add two files to `~/.config/systemd/user/`. The first one is `air-session-reaper.service`:

```ini
[Unit]
Description=Stop Claude sessions JetBrains Air keeps running after their tab is closed

[Service]
Type=oneshot
ExecStart=%h/.local/bin/air-session-reaper
```

The second one is `air-session-reaper.timer`:

```ini
[Unit]
Description=Check for closed JetBrains Air sessions every 10 minutes

[Timer]
OnStartupSec=10min
OnUnitActiveSec=10min

[Install]
WantedBy=timers.target
```

Turn it on:

```bash
systemctl --user daemon-reload
systemctl --user enable --now air-session-reaper.timer
```

To see what it has done, run `journalctl --user -u air-session-reaper`.
