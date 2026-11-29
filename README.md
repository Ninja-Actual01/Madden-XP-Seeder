# Madden XP Seeder

A portable Windows tool that seeds player XP and skill points into an existing **Madden NFL 27** franchise save **in place**.

> **Madden NFL 27 only.** This tool and the Franchise Unmod files in this repo are for Madden NFL 27. Madden NFL 26 players do not need the XP Seeder; they should use the mod setup appropriate for 26 instead.

Built for Start Today franchises where weekly player XP is disabled. Run it on a newly created save and normal weekly upgrades come back.

## Download / use

1. Download the release zip.
2. Extract the whole folder somewhere.
3. Double-click `run-xp-seed.cmd`.

No Node.js installation is needed. The folder includes its own official, unmodified `node.exe`.

You will be asked:

1. **Franchise file name or full path**
   - A bare name like `CAREER-NEW` is looked up in `%USERPROFILE%\Documents\Madden NFL 27\saves`
   - A full path also works, including quoted paths copied from Explorer
2. **Make a backup beside the original? [Y/n]** — default yes → `CAREER-NEW.bak`
3. **Seed this file in place? [Y/n]** — default yes

When it finishes it prints a summary and waits for a key press before closing.

## What it changes

Only these two player fields:

- `Player.ExperiencePoints`
- `Player.SkillPoints`

No sliders, progression tables, roster data, or mod files are touched.

## Donor data

`donor-xp.json` is bundled. It contains the known-good XP values from the verified Start Today save `CAREER-S2DTESTXPSEED`, keyed by player name + position. You do not need to supply a donor save.

Players that are not in the bundled donor (for example, after a weekly roster update) get deterministic fallback XP automatically.

## Options

```text
<target> [...]  One or more franchise saves to seed in place
--donor <path>  Donor save or donor-xp.json (default: bundled donor-xp.json)
--no-backup     Skip the same-folder .bak backup
--random        Ignore donor; deterministic random XP for every player
--strict        Fail if any player has no donor match
-h, --help      Full help
```

Examples:

```bat
run-xp-seed.cmd
run-xp-seed.cmd "CAREER-NEW"
run-xp-seed.cmd "C:\Users\Ninja\Documents\Madden NFL 27\saves\CAREER-NEW"
run-xp-seed.cmd "CAREER-NEW" "CAREER-OTHER" --no-backup
```

## Notes

- Keep `node.exe`, `run-xp-seed.cmd`, `xp-seed.mjs`, `donor-xp.json`, and `vendor\` together.
- `node.exe` is the official unmodified Node.js binary, so Windows Defender is much less likely to flag it than a patched single-file executable. If SmartScreen warns, choose **More info → Run anyway**.
- You may see a harmless warning: `Schema doesn't exist for this table. Generating generic schema from table header...`

## Franchise Unmod

The compiled mod and its Frosty project source are in [`Franchise Unmod/`](Franchise%20Unmod/):

- `Franchise Unmod v1.fbmod` — compiled mod; load it in Frosty Mod Manager from MMC
- `Start Today Franchise Unmod v2.fbproject` — Frosty project source, for modders who want to inspect or update the mod

For **new** franchises with both mods installed, Franchise Unmod must have priority over Start Today. In this Mod Manager, lower entries load later and win conflicts, so put **Franchise Unmod BELOW Start Today**.

After creating the new franchise, run the Madden XP Seeder on that save **before playing the first week** to seed the initial XP pool.

**Tradeoff:** this reverts most of Start Today's franchise tuning back to stock. You keep the visuals and get normal weekly player XP back.

This only affects **new** franchises. For any save that already has zero XP — new or existing — use the XP Seeder above.
