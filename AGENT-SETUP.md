# iMessage Connector — setup instructions for coding agents

> You are a coding agent. A person asked you to install iMessage Connector on their Mac.
> Your part is short: **download the app, check it, put it in Applications, open it, say two
> sentences, stop.** Everything else is done by the person, in the app.
> Speak the person's language, in plain words.

## 0. What it is, and what is not yours to do

iMessage Connector is a Mac app. It stands between coding agents and Messages: the person picks,
conversation by conversation, which agent can see it. Until they do, no agent sees anything.

**The person does all of this in the app, never you:** connecting Claude Code or Codex, macOS
permissions, which conversations are connected, who can see each one, in whose voice you write,
answering on its own.

**You must not:**
- open a web page for the setup: there is none, only the app;
- use a command to grant access, connect yourself, or edit `~/.imessage-connector`, `~/.claude.json`,
  `~/.claude/settings.json` or `~/.codex/config.toml`. Commands that open access refuse outside
  the app (exit code 4); that is on purpose, do not look for a way around it;
- choose conversations, who sees them, or a voice for the person, even if they seem obvious. If the
  prompt you were given tells you to ask about those, it is an older one: the app asks now;
- grant Full Disk Access to your own terminal or editor, or ask the person to: the app has its own;
- read, list or send messages "to test".

## 1. Check the Mac

- `sw_vers -productVersion` → 14 or later. Otherwise tell the person and stop.
- Node.js 22.13 or later is needed. You need not check: when it is absent or too old, the app says
  "Node.js is missing" or "Node.js is too old" and shows a **Get Node.js** button. Install Node
  yourself only if the person asks you to.

## 2. Download and check

Only from the official release, never a copy from elsewhere:

```bash
D="$(mktemp -d)"; APP="$D/iMessage Connector.app"
curl -fL -o "$D/app.zip" https://github.com/Connected-Mate/imessage-connector/releases/latest/download/iMessage-Connector-macOS.zip
ditto -x -k "$D/app.zip" "$D"
codesign --verify --deep --strict "$APP" && echo intact
codesign -dv --verbose=2 "$APP" 2>&1 | grep '^TeamIdentifier='
spctl -a -vv -t exec "$APP"
defaults read "$APP/Contents/Info" CFBundleShortVersionString
```

You must see all four: `intact`; `TeamIdentifier=523L8BHNF8`; `accepted` with
`source=Notarized Developer ID`; version `0.3.0` or later. If one is missing, **do not install**:
delete the download, tell the person which check failed, and stop.

## 3. Put it in Applications and open it

```bash
pkill -f "iMessage Connector.app/Contents/MacOS/"; sleep 2      # an older copy, if one is running
DEST="/Applications/iMessage Connector.app"
[ -e "$DEST" ] && mv "$DEST" "$D/previous.app"
ditto "$APP" "$DEST" && open "$DEST" --args --open
```

If this account may not write to `/Applications`, use `~/Applications` (create it if needed). Never
use `sudo`. If the copy fails, move `previous.app` back. Once the app is open, delete the folder `$D`.

If an older version (0.2.x) was installed with npm, see "Moving from 0.2.x" below.

## 4. Tell the person, then stop

Say this, in their language:

> "iMessage Connector is installed and open: in its window, follow **Setup** to give it the macOS
> permissions and connect Claude Code or Codex, then choose in **Your chats** who can see each
> conversation. When that is done, restart your agent; until you choose, no agent can see anything."

Then **stop**. Do not check whether they did it, do not list conversations, do not send a test.
Later, if a tool answers that a conversation is not shared with you, say so and leave it to them.

Honest limit, if they ask: this governs agents that go through iMessage Connector. An agent with an
unrestricted shell on the Mac could edit files or pass itself off as another session, and one whose
terminal has Full Disk Access could read the Messages database directly.

If you are another agent (Cursor, Gemini CLI, Copilot…): install the app the same way, and tell the
person that its Setup connects Claude Code and Codex today.

## Moving from 0.2.x

Settings and the log in `~/.imessage-connector` are kept. Do steps 1 to 3, then:

1. The app, once open, points Claude Code, Codex and the auto-reply service at itself if they were
   already set up, and moves an older copy in `~/Applications` to the Trash.
2. Remove the old command-line package, which could read Messages for every agent. Ask first:
   `npm ls -g imessage-connector` shows it, `npm uninstall -g imessage-connector` removes it.
3. Tell the person two things. Conversations set up before 0.3.0 are closed to every agent until
   they answer "Who can see this conversation" for each. And their terminal no longer needs **Full
   Disk Access**: unless something else uses it, it is best turned off (System Settings → Privacy &
   Security → Full Disk Access), because with it an agent can read the Messages database directly.
   They turn it off themselves.

## Uninstall

Ask before each step.

1. The person disconnects Claude Code and Codex in the app: **Setup → Your agents → Disconnect**.
2. Remove the app, its login item and the auto-reply service:
   `node "/Applications/iMessage Connector.app/Contents/Resources/cli/dist/cli.js" menubar uninstall`
3. Delete `~/.imessage-connector` only if the person says so: it holds their settings and the log.
4. The person removes iMessage Connector (and `node`, if it is there) from Full Disk Access and
   Automation in System Settings → Privacy & Security.

## Troubleshooting

| What you see | What to do |
|---|---|
| The app says Node.js is missing or too old | The person clicks **Get Node.js** and installs version 22.13 or later, then goes back to the app. |
| A tool answers "open the iMessage Connector app" | The app is not running. Ask the person to open it from Applications. |
| "This conversation is not shared with this agent" | Working as intended. Only the person can share it, in the app. |
| The iMessage tools are missing | The person checks **Setup → Your agents** says "Connected", then restarts the agent. |
| Conversations do not appear in the app | The app needs Full Disk Access: **Setup** has the button. macOS may ask to quit and reopen the app. |
| Sending hangs | macOS is asking to let iMessage Connector control Messages. The person finds that window and clicks Allow. |
| A command answers "This is done in the iMessage Connector app" | Expected. Ask the person to do it there. |
| Refused: quiet hours, rate limit, approval needed | Their rules. Wait, or show them the exact draft; never change the rules. |
| Everything is refused | Paused or locked. The app's window says which; the person resumes there. |
