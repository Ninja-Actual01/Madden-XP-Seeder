Madden XP Seeder - portable edition
===================================

Double-click `run-xp-seed.cmd`. No Node.js installation is needed; this folder includes its own official `node.exe`.

Quick use
---------
Open the folder and double-click:

  run-xp-seed.cmd

It will ask:

  1. Franchise file name or full path
       - You can paste just the name, e.g. CAREER-NEW
       - Bare names are looked up in:
           %USERPROFILE%\Documents\Madden NFL 27\saves
       - Or paste a full path, e.g.
           C:\Users\Ninja\Documents\Madden NFL 27\saves\CAREER-NEW

  2. Make a backup beside the original? [Y/n]
       - Default: yes
       - Backup is written as CAREER-NEW.bak in the same folder

  3. Seed this file in place? [Y/n]
       - Default: yes

What it changes
---------------
Only Player.ExperiencePoints and Player.SkillPoints. No sliders, progression tables, or mod files are touched.

Non-interactive options
-----------------------
  <target> [...]  One or more franchise saves to seed in place
  --donor <path>  Donor save or donor-xp.json (default: bundled donor-xp.json)
  --no-backup     Skip the same-folder .bak backup
  --random        Ignore donor; deterministic random XP for all players
  --strict        Fail if any player has no donor match
  -h, --help      Full help

Examples
--------
  run-xp-seed.cmd
  run-xp-seed.cmd "CAREER-NEW"
  run-xp-seed.cmd "C:\Users\Ninja\Documents\Madden NFL 27\saves\CAREER-NEW"
  run-xp-seed.cmd "CAREER-NEW" "CAREER-OTHER" --no-backup

Portability notes
-----------------
Keep these together:
  node.exe
  run-xp-seed.cmd
  xp-seed.mjs
  donor-xp.json
  vendor\

`node.exe` is the unmodified official Node.js binary, so Windows Defender is much less likely to flag it than a patched/packed single-file executable. If SmartScreen still warns, choose More info -> Run anyway.

Weekly mod updates
------------------
For each new Start Today franchise, run this on the newly created save. The bundled donor covers the known Start Today roster; new/unmatched players get deterministic fallback XP automatically.

For NEW franchises with both mods installed, Franchise Unmod must have priority over Start Today. In this Mod Manager, lower entries load later and win conflicts, so put Franchise Unmod BELOW Start Today.
