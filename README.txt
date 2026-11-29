Madden XP Seeder - portable edition
===================================

MADDEN NFL 27 ONLY.
This tool and the Franchise Unmod files in this repo are for Madden NFL 27.
Madden NFL 26 players do not need the XP Seeder; use the mod setup appropriate for 26 instead.

Quick use
---------
Double-click run-xp-seed.cmd. No Node.js installation is needed; this folder includes its own official, unmodified node.exe.

It will ask:

  1. Franchise file name or full path
       - Bare names are looked up in:
           %USERPROFILE%\Documents\Madden NFL 27\saves
       - Full paths also work, including quoted paths from Explorer

  2. Make a backup beside the original? [Y/n]
       - Default: yes -> CAREER-NEW.bak

  3. Seed this file in place? [Y/n]
       - Default: yes

When it finishes, it says "Done. Press any key to exit..."

What it changes
---------------
Only Player.ExperiencePoints and Player.SkillPoints. No sliders, progression tables, roster data, or mod files are touched.

Donor data
----------
donor-xp.json is bundled. It contains the known-good XP values from the verified Start Today save CAREER-S2DTESTXPSEED, keyed by player name + position. No donor save is needed. Unmatched players get deterministic fallback XP.

Non-interactive options
-----------------------
  <target> [...]  One or more franchise saves to seed in place
  --donor <path>  Donor save or donor-xp.json (default: bundled donor-xp.json)
  --no-backup     Skip the same-folder .bak backup
  --random        Ignore donor; deterministic random XP for every player
  --strict        Fail if any player has no donor match
  -h, --help      Full help

Portability notes
-----------------
Keep these together:
  node.exe
  run-xp-seed.cmd
  xp-seed.mjs
  donor-xp.json
  vendor\
  Franchise Unmod\

node.exe is the official unmodified Node.js binary, so Windows Defender is much less likely to flag it than a patched single-file executable. If SmartScreen warns, choose More info -> Run anyway.

You may see a harmless warning: "Schema doesn't exist for this table. Generating generic schema from table header..."

Franchise Unmod - the other part
--------------------------------
This release includes both parts:
  - The XP seeder (this folder root)
  - Franchise Unmod mod + Frosty project in the Franchise Unmod\ folder

The .fbmod goes into Frosty Mod Manager from MMC. The .fbproject is for modders who want to inspect or update the mod.

Load order: Franchise Unmod must have priority over Start Today. In this Mod Manager, lower entries load later and win conflicts, so put Franchise Unmod BELOW Start Today.

Tradeoff: loading Franchise Unmod reverts most of Start Today's franchise tuning back to stock. You keep the visuals and get normal weekly player XP back.

Before you play: after creating the franchise, run the XP seeder on that new save BEFORE playing the first week to seed the initial XP pool.

Franchise Unmod only affects newly created franchises. For an existing save that already has zero XP, use the XP seeder.
