#!/usr/bin/env node
// Validates skills/*/SKILL.md, .claude-plugin manifests, and README skills table sync.
//   node scripts/validate.mjs                 validate skills + manifests
//   node scripts/validate.mjs --check-readme  also verify README skills table matches
//   node scripts/validate.mjs --write-readme  regenerate README skills table in place
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const skillsDir = path.join(root, "skills");
const readmePath = path.join(root, "README.md");
const args = new Set(process.argv.slice(2));
const errors = [];

function fail(msg) {
  errors.push(msg);
}

function parseFrontmatter(text, relPath) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text);
  if (!match) {
    fail(`${relPath}: missing YAML frontmatter block`);
    return null;
  }
  const [, rawYaml, body] = match;
  const meta = {};
  const lines = rawYaml.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const kv = /^([a-zA-Z0-9_-]+):\s*(.*)$/.exec(line);
    if (!kv) continue;
    const [, key, rest] = kv;
    if (rest === ">" || rest === "|") {
      const folded = [];
      while (i + 1 < lines.length && /^\s+/.test(lines[i + 1])) {
        i++;
        folded.push(lines[i].trim());
      }
      meta[key] = folded.join(" ").trim();
    } else {
      meta[key] = rest.replace(/^["']|["']$/g, "").trim();
    }
  }
  return { meta, body: body.trim() };
}

function readJson(relPath) {
  const full = path.join(root, relPath);
  if (!fs.existsSync(full)) {
    fail(`${relPath}: missing file`);
    return null;
  }
  try {
    return JSON.parse(fs.readFileSync(full, "utf8"));
  } catch (err) {
    fail(`${relPath}: invalid JSON (${err.message})`);
    return null;
  }
}

if (!fs.existsSync(skillsDir)) {
  fail("skills/: directory does not exist");
}

const dirs = fs.existsSync(skillsDir)
  ? fs
      .readdirSync(skillsDir, { withFileTypes: true })
      .filter((d) => d.isDirectory() && !d.name.startsWith("."))
      .map((d) => d.name)
      .sort()
  : [];

if (dirs.length === 0) {
  fail("skills/: no skill directories found");
}

const skills = [];
for (const dir of dirs) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(dir)) {
    fail(`skills/${dir}: folder name must be lowercase hyphenated`);
  }
  const skillFile = path.join(skillsDir, dir, "SKILL.md");
  const relPath = `skills/${dir}/SKILL.md`;
  if (!fs.existsSync(skillFile)) {
    fail(`${relPath}: missing SKILL.md`);
    continue;
  }
  const parsed = parseFrontmatter(fs.readFileSync(skillFile, "utf8"), relPath);
  if (!parsed) continue;
  const { meta, body } = parsed;
  if (!meta.name) fail(`${relPath}: frontmatter missing "name"`);
  else if (meta.name !== dir) fail(`${relPath}: frontmatter name "${meta.name}" must match folder "${dir}"`);
  if (!meta.description) fail(`${relPath}: frontmatter missing "description"`);
  if (!body) fail(`${relPath}: skill body is empty`);

  skills.push({
    name: meta.name || dir,
    description: meta.description || "",
    path: relPath,
  });
}

const plugin = readJson(".claude-plugin/plugin.json");
if (plugin) {
  for (const field of ["name", "version", "description"]) {
    if (!plugin[field]) fail(`.claude-plugin/plugin.json: missing "${field}"`);
  }
}

const marketplace = readJson(".claude-plugin/marketplace.json");
if (marketplace) {
  if (!marketplace.name) fail(".claude-plugin/marketplace.json: missing \"name\"");
  if (!Array.isArray(marketplace.plugins) || marketplace.plugins.length === 0) {
    fail(".claude-plugin/marketplace.json: \"plugins\" must be a non-empty array");
  } else {
    const listedSkills = new Set();
    for (const entry of marketplace.plugins) {
      if (!entry.name) fail(".claude-plugin/marketplace.json: plugin entry missing \"name\"");
      if (!entry.source) fail(`.claude-plugin/marketplace.json: plugin "${entry.name}" missing "source"`);
      if (Array.isArray(entry.skills)) {
        for (const sp of entry.skills) {
          const resolved = path.join(root, sp, "SKILL.md");
          if (!fs.existsSync(resolved)) {
            fail(`.claude-plugin/marketplace.json: plugin "${entry.name}" references missing skill "${sp}"`);
          } else {
            listedSkills.add(path.basename(sp));
          }
        }
      }
    }
    for (const skill of skills) {
      if (!listedSkills.has(skill.name)) {
        fail(`.claude-plugin/marketplace.json: skill "${skill.name}" has no individual plugin entry`);
      }
    }
  }
}

function renderSkillsTable(list) {
  const header = [
    "| Skill | What it does | Install |",
    "|---|---|---|",
  ];
  const rows = list.map((s) => {
    const escapedDesc = s.description.replace(/\|/g, "\\|");
    return `| [\`${s.name}\`](${s.path}) | ${escapedDesc} | \`npx skills add bubb4rd/skills --skill ${s.name}\` |`;
  });
  return [...header, ...rows].join("\n");
}

if (args.has("--write-readme") || args.has("--check-readme")) {
  if (!fs.existsSync(readmePath)) {
    fail("README.md: missing file");
  } else {
    const readme = fs.readFileSync(readmePath, "utf8");
    const blockRe = /(<!-- skills:table -->\r?\n)([\s\S]*?)(\r?\n<!-- \/skills:table -->)/;
    if (!blockRe.test(readme)) {
      fail("README.md: missing <!-- skills:table --> markers");
    } else {
      const expected = renderSkillsTable(skills);
      const updated = readme.replace(blockRe, `$1${expected}$3`);
      if (args.has("--write-readme")) {
        fs.writeFileSync(readmePath, updated);
        console.log(`Updated README.md skills table (${skills.length} skill${skills.length === 1 ? "" : "s"}).`);
      } else if (updated !== readme) {
        fail("README.md: skills table is out of date. Run `npm run readme:sync`.");
      }
    }
  }
}

if (errors.length > 0) {
  for (const e of errors) console.error(`error: ${e}`);
  process.exit(1);
}

console.log(`OK: ${skills.length} skill${skills.length === 1 ? "" : "s"} validated (${skills.map((s) => s.name).join(", ")}).`);
