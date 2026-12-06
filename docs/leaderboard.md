# Friends leaderboard

Opt-in, private by design, and only on the published artifact page. Any other copy of the page (a downloaded
single file, a local build) has no database, shows "The board is on the published page" and works as before.

## What is shared
Only after the player presses "Share my scores" (off by default, remembered in localStorage as `board.optin.v1`).
One document per player at `board/<account id>`:

```
{ v: 1, t: <ms>, s: { "<spec>.<mode>": { sessions, answers, recent, acc, best, avgMs, t } } }
```

Numbers only: no keypresses, timeline, mistakes list or free text. The name is looked up from the Claude profile
each time the board is drawn and never stored. "Stop sharing and remove me" deletes the document. The page writes
when sharing is switched on and after each saved session, one write at a time.

## Ranking
Per spec and mode (Practice and Combat sim are separate boards), by accuracy over the newest 5 sessions; ties go to
more answers. A player needs 20 answers before being ranked, until then they are listed under "Warming up".

## Setup (once, when this ships)
The published artifact must declare the capabilities, and each friend needs Contributor access to write (Viewers can read):

```
db:   rules: [ { path: "board", read: "view", write: "owner" }, { path: "board/{self}", write: "interact" } ]
user: scopes: ["profile"]
```

Per the artifact docs: declare, then publish the build that uses them. Until then the Friends tab just says the board is unavailable.

## Feedback posts (added with the Feedback button)
The "Post to Jeff" route writes `feedback/<account id>` on the published page. The rule is declared on the published
artifact (2026-12-06). Declaring replaces the whole declaration, so keep the board rules when changing it:

```
db: rules: [
  { path: "board", read: "view", write: "owner" }, { path: "board/{self}", write: "interact" },
  { path: "feedback", read: "admin", write: "admin" }, { path: "feedback/{self}", read: "interact", write: "interact" }
]
```

(The server needs `read` stated on the last rule, because a write level below the inherited read level is refused.)
A friend can only reach their own document, and only Jeff (admin) reads them all. Each document holds the newest ten
notes as `{ t, code }` with `RT1:` codes.

## Reading feedback
One reader for every route: `npm run feedback -- <file>` (or paste on stdin) prints each note readably: category,
nickname, build/spec/mode/screen, the text, and a per-spec summary when progress was attached. It finds codes
anywhere in the text (a Discord paste, a saved feedback file, a JSON dump of `feedback/*`), shows duplicates once and
lists damaged codes. `--json` gives machine-readable output. It lives in `scripts/feedback/`, not the page, so it adds nothing to page size.
For posts made on the page, ask Claude to "read the feedback" (it lists `feedback/` in the artifact database as admin and runs the reader).
