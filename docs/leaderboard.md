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
The "Post to Jeff" route writes `feedback/<account id>` on the published page. It needs one more database rule, declared with
the others at release (it replaces the whole declaration, so keep the board rules):

```
db: rules: [
  { path: "board", read: "view", write: "owner" }, { path: "board/{self}", write: "interact" },
  { path: "feedback", read: "admin", write: "admin" }, { path: "feedback/{self}", write: "interact" }
]
```

Friends can write only their own document and cannot read anyone's; Jeff (an editor) reads them all. Each document holds
the newest ten notes as `RT1:` codes. Until the rule is declared the post may be refused, and the page tells the player to
copy the code instead.
