# Franchise Unmod

Restores normal weekly player XP for **new** Start Today franchises.

> **Madden NFL 27 only.** These mod/project files are for Madden NFL 27. Madden NFL 26 players do not need the XP Seeder; use the mod setup appropriate for 26 instead.

## Files

- `Franchise Unmod v1.fbmod` — compiled mod; load it in Frosty Mod Manager from MMC
- `Start Today Franchise Unmod v2.fbproject` — Frosty project source, for modders who want to inspect or update the mod

## Load order

Franchise Unmod must have priority over Start Today.

In this Mod Manager, entries lower in the list load later and win conflicts, so put:

```text
Start Today
Franchise Unmod   <-- below Start Today
```

If Start Today loads last, its franchise data takes over and player XP is disabled again.

## Before you play

After creating the franchise, run `run-xp-seed.cmd` from the root of this repo on the new save **before playing the first week**. Franchise Unmod restores stock franchise data, but the new save still needs its initial XP pool seeded.

## Tradeoff

Loading Franchise Unmod reverts most of Start Today's franchise tuning back to stock.

You keep:

- Start Today visuals
- Normal weekly player XP

You lose:

- Most of Start Today's franchise tuning

## Scope

This only affects **newly created franchises**. It does not retroactively repair an existing save.

Run the seeder on the new save before playing. For an existing Start Today save that already has zero XP, use the Madden XP Seeder in the root of this repo instead.

## Why

Start Today intentionally disables in-game player XP in favor of the MyFranchise Tool progression tool. Franchise Unmod restores stock franchise data so weekly XP works again for new franchises.
