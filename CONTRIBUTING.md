# Contributing

## Adding a skill

Create `skills/<name>/SKILL.md` with YAML frontmatter that follows the [Agent Skills](https://agentskills.io) format:

```markdown
---
name: your-skill-name
description: What the skill does and when an agent should trigger it.
---
```

Keep `name` lowercase, hyphenated, and identical to the folder name.

Then:

1. Register an individual entry in `.claude-plugin/marketplace.json` alongside the full bundle.
2. Regenerate the skills table in `README.md`:

```sh
npm run readme:sync
```

3. Validate manifests, frontmatter, and README sync:

```sh
npm run validate
npm run readme:check
```

## Updating README visuals

The icon and hero image in `docs/assets/` are rendered from `docs/shots/*.html` in headless Chrome:

```sh
npm run shots
```

## Writing

Keep docs and skills direct: short sentences, concrete examples, no filler, and no marketing adjectives.
