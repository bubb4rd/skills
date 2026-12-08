<p align="center">
  <a href="https://github.com/bubb4rd/skills">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/assets/icon-light.png">
      <img src="docs/assets/icon-dark.png" alt="skills" width="120" height="120">
    </picture>
  </a>
</p>

<h1 align="center">skills</h1>

<p align="center">
  <a href="https://github.com/bubb4rd/skills/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/bubb4rd/skills/actions/workflows/ci.yml/badge.svg"></a>
  <a href="https://agentskills.io"><img alt="Agent Skills spec" src="docs/assets/badges/agent-skills.svg"></a>
  <a href="#install"><img alt="Install with npx skills" src="docs/assets/badges/skills-cli.svg"></a>
  <a href="#claude-code"><img alt="Claude Code plugin" src="docs/assets/badges/claude-code.svg"></a>
  <a href="LICENSE"><img alt="License: MIT" src="docs/assets/badges/license.svg"></a>
</p>

<p align="center">Agent skills for coding workflows. Built on the open Agent Skills format for Claude Code, Codex, Cursor, Gemini CLI, Antigravity, and OpenCode.</p>

<p align="center">
  <a href="#install">Install</a> ·
  <a href="#skills">Skills</a> ·
  <a href="#terse-git-writing">terse-git-writing</a> ·
  <a href="#claude-code">Claude Code</a> ·
  <a href="#structure">Structure</a> ·
  <a href="#faq">FAQ</a>
</p>

<p align="center"><img src="docs/assets/hero.png" alt="Side-by-side comparison of default agent git writing against terse-git-writing. Left, default output: a 53-word commit message with a 65-character subject and dense paragraph restating the diff, and a 60-word PR description with Summary, Changes file list, and Testing sections, marked with redline cuts. Right, with terse-git-writing: a 21-word commit with a 53-character subject and 2-line Cause/Fix body, and a 31-word PR description using What, Why, and Test fields with no file list."></p>

Focused, reusable `SKILL.md` instruction sets for everyday engineering work. Each skill targets one recurring habit where coding agents drift toward verbose or generic output, gives concrete rules and budgets, and stays short enough to load without eating context.

## Install

Install with the [Skills CLI](https://skills.sh/) (works across Claude Code, Codex, Cursor, Gemini CLI, Antigravity, OpenCode, Windsurf, and other compatible harnesses):

```sh
# Install all skills from this repo
npx skills add bubb4rd/skills

# Install a single skill
npx skills add bubb4rd/skills --skill terse-git-writing
```

Check for or pull updates later with `npx skills check` and `npx skills update`.

<details>
<summary><b>Manual install (clone or symlink)</b></summary>

Clone the repo and symlink or copy any folder under `skills/` into your agent's skills directory:

```sh
git clone https://github.com/bubb4rd/skills.git
ln -s "$PWD/skills/skills/terse-git-writing" ~/.agents/skills/terse-git-writing
```

Common global skill locations:

| Harness | Global directory |
|---|---|
| Cross-agent standard | `~/.agents/skills/` |
| Claude Code | `~/.claude/skills/` |
| Codex | `~/.codex/skills/` |
| Gemini CLI / Antigravity | `~/.gemini/skills/` |

For repo-scoped installation, place the skill under `.agents/skills/` or `.claude/skills/` inside the project.

</details>

## Skills

<!-- skills:table -->
| Skill | What it does | Install |
|---|---|---|
| [`terse-git-writing`](skills/terse-git-writing/SKILL.md) | Write commit messages, PR titles, PR descriptions, and review comments that are short, scannable, and skimmable in seconds. Use whenever writing or editing any git or GitHub text (commit, PR, issue, release note, review reply). Cuts the diff-restating prose; keeps the why. | `npx skills add bubb4rd/skills --skill terse-git-writing` |
<!-- /skills:table -->

## terse-git-writing

Coding agents default to narrating the diff back to you: file lists GitHub already renders, method names visible in two seconds, and filler like "This PR updates..." or "In order to...". [`terse-git-writing`](skills/terse-git-writing/SKILL.md) resets git and GitHub writing for a developer skimming 30 PRs in five seconds each.

The core rule: **the diff already says what changed. Your text says why, and only when the why isn't obvious.**

### What it enforces

| Surface | Budget & shape | Key rules |
|---|---|---|
| **Commit subject** | `scope: imperative outcome`, ≤ 60 chars, no period | Lead with what is now true, not what you did. |
| **Commit body** | ≤ 3 lines, wrapped at 72 chars (omit if subject says it all) | Bug-fix pattern: `Cause: <one line>. Fix: <one line>.` Skip `Fix` if the subject has it. |
| **PR title** | ≤ 60 chars, `scope: outcome` | User-visible or dev-visible result, not the task. |
| **PR description** | ~50 words normal (~120 max for large PRs) | `What` / `Why` / `Risk` / `Test`. Drop obvious or empty fields. No `Changes` file list. Put breaking changes and migrations first. |
| **Test summaries** | One line or nothing | Test code can be verbose; git prose should not enumerate every test case. |
| **Review comments** | One sentence | State problem → fix. Resolve with `Done` or `Fixed in <sha>`. |

Required trailers (`Co-Authored-By`, session links, harness PR footers) are preserved verbatim and excluded from word/line budgets.

Read the full skill in [`skills/terse-git-writing/SKILL.md`](skills/terse-git-writing/SKILL.md).

## Claude Code

This repo is also a Claude Code plugin marketplace. Add it once, then install either the full bundle or an individual skill:

```
/plugin marketplace add bubb4rd/skills
/plugin install skills@bubb4rd-skills
```

To install only `terse-git-writing`:

```
/plugin install terse-git-writing@bubb4rd-skills
```

## Structure

```
.claude-plugin/
  marketplace.json             Claude Code marketplace (bundle + per-skill plugins)
  plugin.json                  Plugin metadata
skills/
  terse-git-writing/
    SKILL.md                   Skill instructions + YAML frontmatter
docs/
  shots/                       HTML sources for the icon and hero image
  assets/                      Rendered PNGs and flat SVG badges
scripts/
  validate.mjs                 Checks frontmatter, manifests, and README table sync
  shots.mjs                    Renders docs/shots/*.html via headless Chrome
```

Run checks locally (Node 20+, zero dependencies):

```sh
npm run validate               # verify SKILL.md frontmatter and plugin manifests
npm run readme:check           # verify the Skills table matches skills/*/SKILL.md
npm run readme:sync            # regenerate the Skills table after adding a skill
npm run shots                  # re-render docs/assets/*.png (needs Chrome)
```

## FAQ

<details>
<summary><b>Which coding agents work with these skills?</b></summary>

Every skill follows the [Agent Skills](https://agentskills.io) `SKILL.md` specification (`name` + `description` YAML frontmatter). They load natively in Claude Code, Codex, Cursor, Gemini CLI, Antigravity, OpenCode, Windsurf, and any harness supported by `npx skills`.

</details>

<details>
<summary><b>How do I keep installed skills updated?</b></summary>

If you installed via the Skills CLI, run `npx skills check` to see what changed and `npx skills update` to pull the latest version. If you installed via Claude Code's plugin marketplace, update from `/plugin`.

</details>

<details>
<summary><b>Does <code>terse-git-writing</code> strip required trailers or PR footers?</b></summary>

No. `Co-Authored-By`, commit sign-offs, session links, and required PR footers are explicitly kept as specified by your harness or repo, and they don't count toward the word or line limits.

</details>

## Contributing

New improvements, tighter rules, or bug reports are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE).
