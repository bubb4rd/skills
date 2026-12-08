---
name: terse-git-writing
description: Write commit messages, PR titles, PR descriptions, and review comments that are short, scannable, and skimmable in seconds. Use whenever writing or editing any git or GitHub text (commit, PR, issue, release note, review reply). Cuts the diff-restating prose; keeps the why.
---

# Terse git writing

Reader = a developer skimming a list of 30 PRs. They should get the point in 5 seconds and can open the diff for the rest. **The diff already says *what* changed. Your text says *why*, and only when the why isn't obvious.**

## Rules (all git/GitHub text)

1. **Lead with the outcome.** First line = what is now true, not what you did.
2. **Never restate the diff.** No file lists, no "added X to Y", no method names unless the name *is* the point.
3. **Cut filler.** No "This PR", "This commit", "Now", "In order to", "Additionally", "Also". No hedging. No praise of your own change.
4. **One idea per line.** Fragments beat sentences. Drop articles where meaning holds.
5. **Why > what.** Include a why only if a reviewer couldn't infer it from the diff: root cause, constraint, non-obvious tradeoff.
6. **No body if the subject says it all.** Most commits need no body.
7. **Concrete over abstract.** "Pull on chips dragged the row" beats "improved refresh behavior".

## Commit message

```
<scope>: <imperative outcome, ≤ 60 chars, no period>

<optional: 1–3 lines of WHY. Wrap at 72.>
```

- Body budget: **≤ 3 lines**. If you need more, the commit is probably two commits.
- Bullets only for genuinely separate facts. Max 3.
- Bug fix body pattern: `Cause: <one line>. Fix: <one line>.` — skip Fix if the subject has it.
- Keep required trailers (Co-Authored-By, session links) exactly as the harness/user specify. They don't count toward the budget.

**Before (74 words):**
> businesses: stop pull-to-refresh from showing a "cancelled" error
> SwiftUI cancels the .refreshable task when the view updates mid-refresh, which cancelled the URLSession request and surfaced URLError.cancelled as an error banner. Run the refresh load in its own Task so it completes, and treat cancellation in load() as a no-op rather than an error.

**After (22 words):**
> businesses: ignore cancelled error on pull-to-refresh
>
> Cause: view update mid-refresh cancels the request.
> Own Task + treat cancellation as no-op.

## PR title

- ≤ 60 chars, same `scope: outcome` shape as commits.
- Describes the user-visible or dev-visible result, not the work.

## PR description

Default template. Delete any section that would be empty or obvious.

```
**What:** <one line>
**Why:** <one line, only if not obvious>
**Risk:** <one line, only if non-trivial: migration, API change, perf, flag>
**Test:** <how to verify, ≤ 3 bullets, or "n/a">
```

- Hard cap: **~50 words** for a normal PR; ~120 for a large one. Past that, the PR is too big or you're narrating.
- Screenshots/recordings > prose for UI changes. Say `See screenshot`, don't describe it.
- Link issues with `Closes #N` instead of re-summarizing them.
- Call out **breaking changes, migrations, config/env changes, and follow-ups** explicitly. Those are the things a skimmer must not miss. Put them first.
- No "Changes" section listing files or components. GitHub already shows the diff.
- Keep the required PR footer exactly as specified. It doesn't count toward the cap.

## Tests

Test *code* may be as verbose as it needs. Test *descriptions in git text* are not: one line ("Adds tests for X edge cases") or nothing. Don't list each test case.

## Review comments and replies

- One sentence when possible. State the problem and the fix: "Nil here if `user` is unset → guard or default."
- Reply to a resolved comment with `Done` / `Fixed in <sha>`. Nothing more.

## Self-check before sending

- Could I delete a sentence without the reader losing anything they can't see in the diff? Delete it.
- Is the body longer than the diff is complex? Cut it.
- Would I skim past this in a list of 30 PRs? Tighten the first line.
