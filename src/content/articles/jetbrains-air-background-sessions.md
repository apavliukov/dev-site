---
title: Closing a JetBrains Air terminal tab doesn't stop Claude Code or Codex
seoTitle: Why Claude Code and Codex keep running in JetBrains Air
summary: Claude Code and Codex keep running after you close a JetBrains Air terminal tab. See why, how much memory they use, and how to stop them.
published: 2026-12-25
updated: 2026-12-26
---

<aside>

**TL;DR** To end a terminal session in JetBrains Air, type `/exit` or archive the session in Air. The X leaves both agents running. In my Codex Chat test, the X ended the session.

[Ask your agent to check your machine](#ask-your-agent-to-find-background-sessions) or use [my Linux script](#automatically-stop-idle-sessions-on-linux) to find detached terminals and clean up idle sessions in both agents.

I tested on Ubuntu 26.04 with PhpStorm 2026.3.2, Claude Code 2.1.358, Codex 0.179.0 in Terminal and Codex 0.180.0 in Chat.

</aside>

For a while my laptop ran hot and felt slow during ordinary work, although neither memory nor CPU looked especially busy. I went looking for the reason together with Claude, and it found something I did not expect: twelve Claude Code sessions, up to four and a half days old. I had closed all of their tabs.

I can't say those sessions were the only reason for the heat. But I had no idea they were there, and the IDE never warned me.

## What happens when you close a JetBrains Air terminal tab

I use Claude Code in Air terminal tabs in PhpStorm and PyCharm. Once I found those twelve sessions, I tried the same thing with Codex in PhpStorm. For the Codex tests, I closed the tabs after the replies came in.

| Air session          | Click the X   | Archive | Exit command    |
| -------------------- | ------------- | ------- | --------------- |
| Claude Code Terminal | Keeps running | Ends    | `/exit` ends it |
| Codex Terminal       | Keeps running | Ends    | `/exit` ends it |
| Codex Chat           | Ends          | Ends    | —               |

I checked whether the agent session ended. A server that handles several sessions can stay up after one of them ends.

Air runs terminal sessions under a small program called `air-session`. Its help describes it as "the supervisor of an agent session that outlives the IDE". The X disconnects the terminal, so you can leave a task running and come back to it. In my first Codex test, the number of connected terminals dropped from one to zero. The process ID stayed the same.

I found no timeout for detached Claude Code terminals. Some even survived closing the IDE.

The regular IDE terminal had a similar bug. Programs in a closed tab kept hanging until you quit the IDE. JetBrains marked it as fixed in 2026.3.2 ([IJPL-259859](https://youtrack.jetbrains.com/issue/IJPL-259859)). I reproduced the Air behavior on that same IDE version.

## Why Codex Chat behaves differently

In Chat, several conversations ran inside one Codex app server. To check whether a particular conversation was still active, I matched its thread ID in the IDE log to the same ID in the local Codex logs. After I closed the chat with the X, Codex logged `Agent loop exited` for that thread. The server kept handling my other chats.

In Terminal, the X left a client process connected to the Codex server even though the Air tab was gone. When I tried `/exit`, the terminal closed immediately. A minute later, the server logged that the thread was idle and had no subscribers, then shut it down. Archiving a detached terminal also ended its thread.

Air launched different Codex versions in the two modes on my machine. I tested those combinations only.

## How much memory closed sessions use

I added swap to proportional set size (PSS), which splits the cost of shared memory among the processes using it.

### Claude Code

| Closed sessions                     | Memory, RAM + swap |
| ----------------------------------- | ------------------ |
| 1                                   | about 330 MB       |
| 6, closed within the last half hour | 2.0 GB             |
| 8, between 17 and 29 hours old      | 2.7 GB             |

Claude Code itself is less than half of that. The rest is mostly MCP servers, because every session starts its own copies. I have two, Context7 and Playwright, and with their wrappers one closed tab means eight processes. With more servers it will be more.

The CPU cost of an idle session is small: about 1.3% of one core each.

### Codex Terminal

I closed two more Codex terminals with the X. Both used the same server as the first one. After I archived the first session, I measured what the other two had left running.

| Process                                                     |  PSS + swap |
| ----------------------------------------------------------- | ----------: |
| First remaining terminal client                             |      61 MiB |
| Second remaining terminal client                            |      62 MiB |
| Shared Codex server and its children, including MCP servers |     570 MiB |
| **Total**                                                   | **693 MiB** |

I excluded the Air supervisors. The server also holds session state, so the client figures alone don't tell me how much memory another tab would add.

Then I archived both remaining sessions. Both clients exited. Five minutes later the server was still running at about 216 MiB, with no child processes left. Its MCP connection to PhpStorm was gone.

## How to stop JetBrains Air sessions

When I'm done with a terminal session, I can type `/exit`. If I've already closed the tab, I can archive the session in Air's Agent Sessions tool window.

### Find background sessions in the IDE

If the IDE's MCP server is on, the Services tool window lists connections such as `claude-code` and `codex-mcp-client` with their duration. An old connection is a clue. Several chats can share a server, and finished connections can linger in the list for a few minutes.

For terminals, I check `air-session list --json` using the same `--session-dir` as the running supervisor. A row with `role: session` and `clients: 0` means the terminal is detached. A row with `role: server` can also have zero clients while several sessions use it. I match each session's `server` field to the server's `id` and count its memory once.

### Ask your agent to find background sessions

If you are not sure you have this problem, or you are on macOS or Windows, start here. Give this prompt to your own agent. It looks first and changes nothing without your approval:

```text
Read https://pavliukov.com/articles/jetbrains-air-background-sessions/ and check whether my machine has the same problem.

Only inspect at first: list detached Air terminal sessions with their age and memory use. Count shared servers once, separately. A detached agent may still be working. Do not stop or install anything until I approve it.

If the script from the article fits my system, explain what it does before you set it up. If I am on macOS or Windows, suggest an equivalent. The script was tested only on Linux.
```

### Automatically stop idle sessions on Linux

I still click the X, so I run a Python script every ten minutes with a systemd timer. It uses only the standard library.

For Codex, I wanted to know whether a quiet terminal was still working. I opened two sessions on the same server. One replied right away. In the other I asked Codex to run `sleep 120` before replying. Air gave me the thread ID for each terminal. I sent a [`thread/read` request](https://learn.chatgpt.com/docs/app-server#read-a-stored-thread-without-resuming) for each ID over the server's local Unix socket. The first thread reported `idle`, the second `active`. Once the command finished and Codex replied, the second thread also reported `idle`.

Here's what the script checks before stopping a terminal:

1. **The tab is closed.** `air-session` reports how many terminals are connected to the session, and the script needs zero.
2. **The agent is idle.** For Claude Code the script reads the session's status file. For Codex it asks the shared server directly. Only an explicit `idle` qualifies for Codex. A missing ID, an unexpected reply or a connection error leaves the terminal alone.
3. **The grace period has passed.** The default is 30 minutes from the first idle, detached check. A busy or unknown status resets the timer. The script checks again just before stopping the session. To change the delay, edit `GRACE_MINUTES`.

**What happened when I ran the script on Codex.** Once both test terminals were detached and idle, I set the grace period to zero for one run and limited it to those two sessions. The script called `air-session stop` for each one. Both terminal clients exited immediately.

About a minute later, Codex logged `Agent loop exited` for both threads, just as it had after `/exit`. All 18 child processes of the shared server exited, and both MCP connections to PhpStorm closed. The server itself stayed up. Both conversations were still on disk.

Across the two clients, the server and its children, PSS plus swap fell from 975 MiB to 227 MiB. That's **748 MiB freed** in this run.

A few limits matter here:

- The checks are snapshots. A tab can reopen between checks or just after the final check.
- For Claude Code, waiting for your answer counts as idle. The script also stops child processes such as dev servers and watchers. You can resume the conversation with `claude --resume`.
- For Codex, the script asks Air to stop just the terminal client. The shared server manages its own child processes.
- Air's session metadata and Claude's status files can change with an update. Check the dry run again after upgrading.

The comment at the top of the script explains which parts depend on Linux, so an agent can adapt it to another system.

**Install.** Save the script as `~/.local/bin/air-session-reaper`:

<details>
<summary>The full Python script</summary>

```python
#!/usr/bin/env python3
"""Stop detached, idle Codex and Claude Code terminal sessions in JetBrains Air.

THE PROBLEM
Closing an Air terminal tab only detaches it. A supervisor process (`air-session`) keeps the
agent alive even when no terminal is attached.

WHAT THIS SCRIPT DOES
Run it on a schedule, for example every 10 minutes. It stops a session only when, for
--grace-minutes:
  1. no terminal is attached to it: `clients` is 0 in `air-session list --json`, and
  2. Claude reports a stoppable status or the Codex app server reports an idle thread.
For Claude Code, clean up descendants too. For Codex, stop only the Air terminal.
Never infer idleness from a quiet log or a low CPU reading.

RULES TO KEEP WHEN YOU CHANGE IT
  - When in doubt, leave the session alone: unknown status, unreadable file, reused pid.
  - Check the session again right before stopping it. The tab may have been reopened.
  - Never touch entries whose `role` is not "session". They are servers shared by the IDE.

PORTING TO macOS OR WINDOWS
Tested only on Linux. Check these platform-specific parts:
  - PATHS: where Air, Claude Code and this script keep their files.
  - PROCESSES: reads /proc. Rewrite the three functions there with `ps` on macOS, or
    PowerShell / psutil on Windows, and keep what they return.
  - read_thread(): verifies the local Unix socket peer with Linux SO_PEERCRED.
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


# ------------------------------------------------------- Session checks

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


def read_thread(path, server_pid, tid):
    """One local WebSocket exchange. Reject unsupported frames instead of guessing."""
    import base64
    import hashlib
    import socket
    import struct
    from http.client import HTTPResponse

    with socket.socket(socket.AF_UNIX) as sock:
        sock.settimeout(3)
        sock.connect(path)
        peer = sock.getsockopt(socket.SOL_SOCKET, socket.SO_PEERCRED, 12)
        pid, uid, _ = struct.unpack("iII", peer)
        if pid != server_pid or uid != os.getuid():
            raise ValueError("wrong server")
        key = base64.b64encode(os.urandom(16))
        sock.sendall(
            b"GET / HTTP/1.1\r\nHost: localhost\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n"
            b"Sec-WebSocket-Version: 13\r\nSec-WebSocket-Key: " + key + b"\r\n\r\n"
        )
        with HTTPResponse(sock) as response:
            response.begin()
            token = hashlib.sha1(key + b"258EAFA5-E914-47DA-95CA-C5AB0DC85B11").digest()
            if response.status != 101 or response.getheader("Sec-WebSocket-Accept") != base64.b64encode(token).decode():
                raise ValueError("WebSocket handshake failed")

            def request(number, method, params):
                msg = {"method": method, "params": params}
                if number:
                    msg["id"] = number
                data = json.dumps(msg).encode()
                mask = os.urandom(4)
                size = len(data)
                header = bytes([0x81, 128 + size]) if size < 126 else struct.pack("!BBH", 0x81, 254, size)
                sock.sendall(header + mask + bytes(b ^ mask[i % 4] for i, b in enumerate(data)))
                if not number:
                    return
                for _ in range(8):
                    kind, length = response.fp.read(2)
                    if kind != 0x81 or length >= 128:
                        raise ValueError("expected a single text frame")
                    if length in (126, 127):
                        length = struct.unpack("!H" if length == 126 else "!Q", response.fp.read(2 if length == 126 else 8))[0]
                    if length > 1024 * 1024:
                        raise ValueError("large response")
                    reply = json.loads(response.fp.read(length))
                    if reply.get("id") == number:
                        return reply["result"]
                raise ValueError("missing reply")

            request(1, "initialize", {"clientInfo": {"name": "air_check", "version": "1"}})
            request(None, "initialized", {})
            return request(2, "thread/read", {"threadId": tid, "includeTurns": False})["thread"]


def agent_state(session, rows):
    """Return a stable identity, status and last update, or None on uncertainty."""
    pid = session["child_pid"]
    program = executable(pid)
    proc = processes().get(pid)
    if not proc or not program:
        return None
    identity = f"{session['id']}:{pid}:{proc[1]}"
    if not session.get("server") and program.name != "codex":
        state = claude_state(pid)
        if not state or "statusUpdatedAt" not in state:
            return None
        return (identity, state.get("status"), state["statusUpdatedAt"] / 1000)
    if program.name != "codex" or not session.get("server"):
        return None
    try:
        launch = json.loads(session["launch_session"])
        tid = launch["agentSessionId"]
        ref = launch["facts"]["server"]
        server = next(s for s in rows if s["id"] == session["server"])
        host = json.loads(server["launch_session"])
        if (
            launch["agent"] != "codex" or host["agent"] != "codex"
            or not tid or launch["codexThread"]["id"] != tid
            or server["role"] != "server" or server["id"] != ref["id"]
            or ref != host["facts"]["server"] or not ref["url"].startswith("unix:///")
        ):
            return None
        thread = read_thread(ref["url"][7:], server["child_pid"], tid)
        if thread["id"] != tid or type(thread["updatedAt"]) is not int:
            return None
        key = f"{identity}:{server['child_pid']}:{tid}"
        return (key, "codex/" + thread["status"]["type"], thread["updatedAt"])
    except Exception as exc:
        # A missing optional module, a stale socket or a changed protocol must never allow a stop.
        print(f"skip  {session['id']}: Codex check failed ({type(exc).__name__})")
        return None


def stop(binary, session, session_dir):
    tree = {} if session.get("server") else descendants(session["child_pid"])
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
    rows = list_sessions(binary, args.session_dir)
    for session in rows:
        sid = session["id"]
        if session.get("role") != "session":
            continue  # shared agent servers belong to the IDE
        pid = session["child_pid"]
        label = f"{sid} pid={pid} {session.get('cwd', '')}"
        if session.get("clients") != 0:
            print(f"keep  {label}: attached or unknown")
            continue
        state = agent_state(session, rows)
        if not state:
            print(f"keep  {label}: unknown agent state")
            continue
        key, status, updated = state
        label += f" [{status}]"
        if status not in ({"codex/idle"} if session.get("server") else STOPPABLE):
            print(f"keep  {label}")
            continue
        since = detached[key] = max(seen.get(key, now), updated)
        quiet = (now - since) / 60
        if quiet < args.grace_minutes:
            print(f"wait  {label}: idle for {max(quiet, 0):.0f} of {args.grace_minutes:g} min")
            continue
        if args.dry_run:
            print(f"would stop {label}")
            continue
        current = list_sessions(binary, args.session_dir)
        fresh = next((s for s in current if s["id"] == sid), None)
        detached.pop(key)
        if (
            not fresh or fresh.get("role") != "session" or fresh.get("clients") != 0
            or fresh.get("server") != session.get("server") or fresh.get("child_pid") != pid
            or agent_state(fresh, current) != state
        ):
            print(f"keep  {label}: changed just now")
            continue
        if stop(binary, fresh, args.session_dir):
            print(f"stop  {label}")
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

If the list is empty despite open Air terminals, pass the supervisor’s session directory with `--session-dir` both here and in the service below. On my machine it was `/run/user/1000/air-session`.

To schedule the checks, add two files to `~/.config/systemd/user/`. The first one is `air-session-reaper.service`:

```ini
[Unit]
Description=Stop idle Claude Code and Codex terminals detached from JetBrains Air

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
