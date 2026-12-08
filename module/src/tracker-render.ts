/**
 * The pure part of the Combat tab's render, which is the options it hands on to Foundry's own tracker. No Foundry
 * here, so it can be tested.
 */

/**
 * The render options for Foundry's CombatTracker#_onRender.
 *
 * After a Combat update, Foundry renders the tracker with the list of updated combats as `renderData`. Its _onRender
 * finds the viewed combat in that list and checks `"turn" in` the result to decide whether to scroll to the active
 * combatant. It never checks that it found one (14.360, combat-tracker.mjs line 185). So when the update was for a
 * combat the tracker isn't viewing, it throws "Cannot use 'in' operator to search for 'turn' in undefined". A client
 * with no canvas never views a scene-linked combat, so there it throws on every update. So does a GM looking at
 * another scene. The throw also skips what comes after it, which is our own additions to the tracker and every
 * module's renderCombatTracker hook.
 *
 * With the viewed combat missing from the list there's no turn to scroll to, so Foundry gets a copy without the
 * list. Otherwise the options pass through untouched and Foundry scrolls as usual.
 */
export function coreRenderOptions<T extends { renderData?: unknown }>(options: T, viewedId: string | undefined): T {
  const { renderData } = options;
  if (!Array.isArray(renderData) || renderData.some(d => d?._id === viewedId)) return options;
  return { ...options, renderData: undefined };
}
