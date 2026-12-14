# Encounter Deck

A GM-only Foundry VTT tool for preparing encounters ahead of time, organized by campaign, without placing anything on a scene until it's needed.

## Organization

**Campaign**:
A named group of Encounters plus the party that will face them. Several Campaigns can exist in one world.
_Avoid_: Game, world, adventure

**Active Campaign**:
The one Campaign the GM is currently working in. Only its Encounters (and the Shared Library) are shown.
_Avoid_: Current campaign, selected campaign

**Shared Library**:
A set of reusable Encounters that is always shown, whichever Campaign is active.
_Avoid_: Global, common, templates folder

**Master Copy**:
An Encounter in the Shared Library. Using it in a Campaign makes an independent copy, and the Master Copy is never Completed.
_Avoid_: Template, prefab

## Party

**Party Folder**:
The folder in the Actors tab linked to a Campaign. Only the player characters directly inside it (not subfolders, not NPCs) make up the Campaign's party.
_Avoid_: Party, group

**Present**:
Whether a party member is at the table tonight. Absent members don't count toward difficulty.
_Avoid_: Active, attending

**Party Bar**:
A small GM-only bar of the Active Campaign's Present PCs that the GM drags anywhere on screen. Each PC shows AC, passive Perception, Investigation and Insight, an HP bar, a spell save DC if they cast, and Inspiration. Its Request Roll button posts dnd5e's own request card with a Roll button per PC. It follows the Party Folder, so it shows the same PCs on every scene, with or without tokens.
_Avoid_: Token bar, party HUD, party panel

## Encounters

**Encounter**:
A prepared set of creatures with notes, optionally linked to a journal page or scene. It stays off every scene until the GM starts it.
_Avoid_: Fight, combat (in Foundry, "combat" means the combat tracker)

**Creature Entry**:
One line in an Encounter: a reference to an actor plus how many of it appear ("Goblin ×4").
_Avoid_: Token, combatant, monster

**Ally**:
An NPC fighting on the party's side, kept in the Builder's Allies section below the enemies. Each Ally raises the difficulty budget as one more character whose level is its CR, from 1 to 20. The 2024 DMG has no rule for this, so it is a house rule. Import brings Allies in on Friendly tokens. They earn no XP, and Finish doesn't count their XP. Players see them like monsters, with the ally colour on the Carousel.
_Avoid_: Friendly, helper, companion (a companion a player owns is a Hero)

**Import**:
Bringing an Encounter's creatures into the world for a fight: their actors go into a hidden folder, their tokens go into the scene's margin, and they (plus the present PCs) join the combat tracker. It can be repeated during a fight for reinforcements, and it is undone at Finish. A single monster dropped on the tracker mid-fight is imported the same way and added to the fight's Encounter.
_Avoid_: Deploy, spawn, stage

**Margin**:
The empty area of a scene outside the background image, where imported tokens sit so they never appear on the table display.
_Avoid_: Padding, off-map

**Stat Block**:
A monster's own dnd5e sheet, opened in one fixed spot beside the sidebar and replacing the previous one. The tracker's book button and a double-click on a monster row open it, and Next/Previous Turn opens the monster whose turn it is (skipping PCs).
_Avoid_: Follow turn, auto-open

**Carousel**:
The running fight across the top of the screen for the whole table: one card per combatant in initiative order, the current one larger. Players see monsters' Bloodied state, never their numbers.
_Avoid_: Dock, initiative bar, combat strip

**Dead**:
A monster at 0 HP, meaning an NPC no player owns. Foundry counts it as defeated, so Next Turn skips it in every fight, whatever the tracker's "Skip Defeated" setting says. It stays in the tracker and on the Carousel. Healing it above 0 brings it back as a new creature with a fresh initiative roll. A Hero at 0 HP is dying, not Dead, and keeps its turns.
_Avoid_: Killed, removed. Defeated is Foundry's flag, which a Dead monster also carries.

**Hero**:
A player character, or anything a player owns. Heroes get the gold trim on the Carousel and players see their numbers.
_Avoid_: PC (fine in prose, but a companion is a Hero too), party member. An NPC on the party's side that no player owns is an Ally, not a Hero.

**Legendary Menu**:
The small GM-only window that opens when you hover a legendary monster's pips on the Carousel: its legendary actions as buttons, its legendary resistances left, and its recharge abilities, ready or spent. It replaced the Legendary Prompt (a strip under the Carousel after each turn) in v0.9.
_Avoid_: Legendary Prompt (the old strip), legendary bar, legendary popup

**In its lair**:
An Encounter whose monsters fight inside their lair. Under the 2024 rules each one with a lair gets one more legendary action and legendary resistance; there is no Lair turn.
_Avoid_: Lair mode, lair action turn

**Builder**:
The screen for creating and editing Encounters: search and filter monsters, add them, and see the difficulty live.
_Avoid_: Creator, editor, suite

**Source**:
A compendium of monsters the GM has switched on as a place to search. The Builder only searches Sources, and labels each monster with where it comes from (its book and rules version, such as "SRD 5.1 · 2014").
_Avoid_: Pack, library

**Finish**:
What happens when the GM ends the fight with Foundry's own "End combat" confirmation. The Encounter is marked Completed. In XP mode, the whole Encounter's XP (defeated or not) is awarded to present PCs with no approval step. Then everything Import added is removed. An Encounter that never reaches combat earns no XP.
_Avoid_: End, close, complete

**Advancement Mode**:
Whether the party levels by **XP** or by **Milestone**. Under Milestone, Finish never awards XP, but XP values are still used for difficulty.
_Avoid_: Leveling type, XP setting

**Status**:
Where an Encounter stands: **Draft** (still being built), **Ready** (prepped to run) or **Completed** (already played; hidden and not loaded by default).

**Completed Folder**:
The folder in each Campaign that holds its Completed Encounters, hidden unless "Show completed" is on. Completing an Encounter moves it there; making it Ready or Draft again moves it back to where it was.
_Avoid_: Archive, done folder
_Avoid_: Used, done
