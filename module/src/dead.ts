/**
 * Dead monsters. A monster at 0 HP is dead: it counts as defeated, so Next Turn passes it by, and it stays in the
 * tracker and on the Carousel so the GM can heal it back as another of the same creature. Healing it above 0 brings
 * it back with a fresh initiative roll. Heroes at 0 HP are dying, not dead, and keep their turns for death saves.
 */
import { MODULE_ID } from "./constants";

export interface Vitals {
  type?: string;
  hasPlayerOwner?: boolean;
  hp?: { value?: unknown; max?: unknown } | null;
}

/** A monster (an NPC no player owns) at 0 HP or below. */
export function isDeadMonster(v: Vitals): boolean {
  if (v.type !== "npc" || v.hasPlayerOwner || v.hp?.value == null) return false;
  const value = Number(v.hp.value), max = Number(v.hp.max);
  return Number.isFinite(value) && Number.isFinite(max) && max > 0 && value <= 0;
}

/** What an HP change did, given whether the monster is dead now and whether it was marked dead before. */
export function deathChange(dead: boolean, wasDead: boolean): "died" | "revived" | null {
  if (dead && !wasDead) return "died";
  if (!dead && wasDead) return "revived";
  return null;
}

const vitalsOf = (combatant: any): Vitals => {
  const actor = combatant?.actor;
  return { type: actor?.type, hasPlayerOwner: !!actor?.hasPlayerOwner, hp: actor?.system?.attributes?.hp ?? null };
};

/**
 * Every combatant counts a dead monster as defeated, and every combat skips the defeated, whatever the tracker's
 * "Skip Defeated" setting says. Run at init, after the system has set its own document classes.
 */
export function patchCombatClasses(): void {
  const Combatant = CONFIG.Combatant.documentClass;
  CONFIG.Combatant.documentClass = class EncounterDeckCombatant extends Combatant {
    get isDefeated(): boolean {
      return super.isDefeated || isDeadMonster(vitalsOf(this));
    }
  };
  const Combat = CONFIG.Combat.documentClass;
  CONFIG.Combat.documentClass = class EncounterDeckCombat extends Combat {
    get settings(): any {
      return { ...super.settings, skipDefeated: true };
    }
  };
}

/** Combatants whose death or revival is being handled, so the two hooks one HP change fires don't do it twice. */
const busy = new Set<string>();

async function checkCombatant(combat: any, combatant: any): Promise<void> {
  const key = `${combat.id}.${combatant.id}`;
  if (busy.has(key)) return;
  const change = deathChange(isDeadMonster(vitalsOf(combatant)), !!combatant.getFlag(MODULE_ID, "dead"));
  if (!change) return;
  busy.add(key);
  try {
    if (change === "died") return void (await combatant.setFlag(MODULE_ID, "dead", true));
    await combatant.unsetFlag(MODULE_ID, "dead");
    // Back as a new creature: it rolls a fresh initiative, and the current turn stays where it is.
    await combat.rollInitiative([combatant.id], { updateTurn: true, messageMode: "gm" });
  } catch (err) {
    console.error("Encounter Deck | Couldn't update a dead monster", err);
  } finally {
    busy.delete(key);
  }
}

/** The active GM marks monsters dead as they drop to 0 HP, and rerolls their initiative when healed back up. */
export function startDeadMonsters(): void {
  const check = (actor: any) => {
    if (!actor || !game.users.activeGM?.isSelf) return;
    for (const combat of game.combats ?? []) {
      if (!combat.started) continue;
      // Compare the actor itself: an imported monster's unlinked tokens all share their base actor's id.
      for (const combatant of combat.combatants) if (combatant.actor === actor) checkCombatant(combat, combatant);
    }
  };
  Hooks.on("updateActor", (actor: any) => check(actor));
  // An imported token's actor is synthetic: its HP lives in the token's ActorDelta.
  Hooks.on("updateActorDelta", (delta: any) => check(delta?.parent?.actor));
}
