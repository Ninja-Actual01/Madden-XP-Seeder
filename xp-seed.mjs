#!/usr/bin/env node
// Madden XP Seeder - seed player XP into a franchise save IN PLACE.
// Optional backup is written beside the original file.

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { pathToFileURL, fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_DONOR_JSON = path.join(HERE, 'donor-xp.json');
const SAVES_DIR = process.env.MADDEN_SAVES_DIR || path.join(os.homedir(), 'Documents', 'Madden NFL 27', 'saves');
const FRANCHISE_MODULE = path.join(HERE, 'vendor', 'node_modules', 'madden-franchise', 'dist', 'index.mjs');
const { FranchiseFile } = await import(pathToFileURL(FRANCHISE_MODULE).href);

function usage() {
  console.log(`Madden XP Seeder (in-place)

Run with no arguments for interactive mode:

  run-xp-seed.cmd

You will be asked for:
  1. The franchise file name (e.g. CAREER-NEW) or a full path
  2. Whether to make a backup beside the original
  3. Confirmation before seeding

A bare name is resolved against:
  ${SAVES_DIR}

Options (non-interactive mode):
  <target> [...]  One or more franchise saves to seed in place
  --donor <path>  Donor save or donor-xp.json (default: bundled donor-xp.json)
  --no-backup     Skip the same-folder .bak backup
  --random        Ignore donor; deterministic random XP for every player
  --strict        Fail if any player has no donor match
  -h, --help      Show this help

Examples:
  run-xp-seed.cmd
  run-xp-seed.cmd "CAREER-NEW"
  run-xp-seed.cmd "C:\\Users\\Ninja\\Documents\\Madden NFL 27\\saves\\CAREER-NEW"
  run-xp-seed.cmd "CAREER-NEW" "CAREER-OTHER" --no-backup

Notes:
  - Modifies the target file itself. Make a backup first.
  - Only Player.ExperiencePoints and Player.SkillPoints are changed.
`);
}

function parseArgs(argv) {
  const opt = { donor: null, backup: true, random: false, strict: false, targets: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h' || a === '--help') return { help: true };
    if (a === '--no-backup') { opt.backup = false; continue; }
    if (a === '--backup') { opt.backup = true; continue; }
    if (a === '--random') { opt.random = true; continue; }
    if (a === '--strict') { opt.strict = true; continue; }
    if (a === '--donor') {
      const v = argv[++i];
      if (v == null) throw new Error('Missing value for --donor');
      opt.donor = v;
      continue;
    }
    if (a.startsWith('--')) throw new Error(`Unknown option: ${a}`);
    opt.targets.push(a.replace(/^"|"$/g, '').replace(/^'|'$/g, ''));
  }
  return opt;
}

function sha(p) { return crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex'); }

function resolveTarget(raw) {
  let s = String(raw).trim().replace(/^"|"$/g, '').replace(/^'|'$/g, '');
  if (!s) throw new Error('Empty file name.');
  const hasSep = s.includes('/') || s.includes('\\');
  if (!hasSep && !path.isAbsolute(s)) s = path.join(SAVES_DIR, s);
  return path.resolve(s);
}

function backupPathFor(target) {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\..+/, '').replace('T', '-');
  let p = target + '.bak';
  if (fs.existsSync(p)) p = `${target}.${stamp}.bak`;
  return p;
}

function keyOf(rec) {
  return [
    rec.fields.FirstName && rec.fields.FirstName.value,
    rec.fields.LastName && rec.fields.LastName.value,
    rec.fields.Position && rec.fields.Position.value,
  ].join('|');
}
function hash32(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function fallbackFor(key) {
  const h = hash32(key);
  return {
    xp: 500 + (h % 20000),
    skill: (h % 100) < 5 ? 1 + ((h >>> 8) % 2) : 0,
  };
}

async function openPlayers(file) {
  const f = new FranchiseFile(file);
  await f.parse();
  try { await f.tables[0].readRecords(); } catch {}
  const t = f.getAllTablesByName('Player')[0];
  if (!t) throw new Error(`No Player table in ${file}`);
  await t.readRecords();
  return { f, recs: t.records };
}

async function loadDonor(donorArg) {
  if (!donorArg) {
    if (!fs.existsSync(DEFAULT_DONOR_JSON)) throw new Error(`Missing bundled donor: ${DEFAULT_DONOR_JSON}`);
    const doc = JSON.parse(fs.readFileSync(DEFAULT_DONOR_JSON, 'utf8'));
    return { map: doc.players || {}, label: doc.source || DEFAULT_DONOR_JSON };
  }
  if (path.extname(donorArg).toLowerCase() === '.json') {
    const doc = JSON.parse(fs.readFileSync(donorArg, 'utf8'));
    return { map: doc.players || {}, label: doc.source || donorArg };
  }
  const { recs } = await openPlayers(donorArg);
  const map = {};
  for (const r of recs) {
    if (r.isEmpty) continue;
    map[keyOf(r)] = {
      xp: Number(r.fields.ExperiencePoints && r.fields.ExperiencePoints.value) || 0,
      skill: Number(r.fields.SkillPoints && r.fields.SkillPoints.value) || 0,
    };
  }
  return { map, label: donorArg };
}

async function seedOne(targetArg, opt, donor) {
  const target = resolveTarget(targetArg);
  if (!fs.existsSync(target)) {
    throw new Error(`File not found: ${target}\nDefault saves folder: ${SAVES_DIR}`);
  }
  const before = sha(target);

  let backup = null;
  if (opt.backup) {
    backup = backupPathFor(target);
    fs.copyFileSync(target, backup);
  }

  const { f, recs } = await openPlayers(target);
  let usedDonor = 0, fallback = 0, xpTotal = 0, skillTotal = 0, changed = 0;

  for (const rec of recs) {
    if (rec.isEmpty) continue;
    const key = keyOf(rec);
    let v = opt.random ? null : donor.map[key];
    if (v && Number.isFinite(Number(v.xp))) {
      rec.ExperiencePoints = Number(v.xp) || 0;
      rec.SkillPoints = Number(v.skill) || 0;
      usedDonor++;
    } else {
      if (opt.strict && !opt.random) throw new Error(`No donor match for player: ${key}`);
      v = fallbackFor(key);
      rec.ExperiencePoints = v.xp;
      rec.SkillPoints = v.skill;
      fallback++;
    }
    xpTotal += Number(rec.fields.ExperiencePoints && rec.fields.ExperiencePoints.value) || 0;
    skillTotal += Number(rec.fields.SkillPoints && rec.fields.SkillPoints.value) || 0;
    changed++;
  }
  await f.save(target);
  const after = sha(target);

  console.log(`file:     ${target}`);
  console.log(`donor:    ${opt.random ? 'RANDOM' : donor.label}`);
  console.log(`players:  ${changed} (donor=${usedDonor}, fallback=${fallback})`);
  console.log(`seeded:   xp=${xpTotal} skill=${skillTotal}`);
  console.log(`backup:   ${backup || 'none'}`);
  console.log(`before:   ${before}`);
  console.log(`after:    ${after}`);
  console.log('');
}

async function askYes(rl, question, defaultYes = true) {
  const ans = (await rl.question(question)).trim().toLowerCase();
  if (!ans) return defaultYes;
  return ans.startsWith('y');
}

async function main() {
  const opt = parseArgs(process.argv.slice(2));
  if (opt.help) { usage(); return; }

  if (!opt.targets.length) {
    const rl = readline.createInterface({ input, output });
    try {
      console.log(`Madden XP Seeder (in-place)`);
      console.log(`Bare names resolve under: ${SAVES_DIR}\n`);
      const raw = await rl.question('Franchise file name or full path: ');
      opt.targets.push(resolveTarget(raw));

      opt.backup = await askYes(rl, 'Make a backup beside the original? [Y/n]: ', true);
      const proceed = await askYes(rl, 'Seed this file in place? [Y/n]: ', true);
      if (!proceed) { console.log('Cancelled.'); return; }
    } finally {
      rl.close();
    }
  }

  const donor = opt.random ? { map: {}, label: 'RANDOM' } : await loadDonor(opt.donor);
  if (!opt.random && !Object.keys(donor.map).length) throw new Error('Donor map is empty.');
  for (const t of opt.targets) await seedOne(t, opt, donor);
}

main().catch((e) => {
  console.error('ERROR: ' + (e && e.message ? e.message : e));
  process.exitCode = 1;
});
