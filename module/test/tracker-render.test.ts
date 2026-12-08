import { describe, expect, it } from "vitest";
import { coreRenderOptions } from "../src/tracker-render";

/**
 * Foundry 14.360's CombatTracker#_onRender, lines 183 to 187 of combat-tracker.mjs. Returns true when Foundry would
 * scroll to the active combatant, and throws when the viewed combat isn't in the render data.
 */
function coreScrollsToTurn(options: any, viewedId: string | undefined): boolean {
  const { parts, renderContext, renderData } = options;
  let data: any = {};
  if (Array.isArray(renderData)) data = renderData.find((d: any) => d._id === viewedId);
  return parts.includes("tracker") && renderContext === "updateCombat" && "turn" in data;
}

const update = (renderData: unknown) => ({ parts: ["header", "tracker", "footer"], renderContext: "updateCombat", renderData });

describe("coreRenderOptions", () => {
  it("guards a real throw, since Foundry fails when another combat's update reaches the tracker", () => {
    expect(() => coreScrollsToTurn(update([{ _id: "other", turn: 1 }]), "viewed"))
      .toThrow("Cannot use 'in' operator to search for 'turn' in undefined");
  });

  it("drops the render data when the tracker views another combat", () => {
    const options = update([{ _id: "other", turn: 1 }]);
    const safe = coreRenderOptions(options, "viewed");
    expect(safe.renderData).toBeUndefined();
    expect(coreScrollsToTurn(safe, "viewed")).toBe(false);
  });

  it("drops the render data when the tracker views no combat, as on a phone without a canvas", () => {
    const safe = coreRenderOptions(update([{ _id: "scene-linked", round: 1, turn: 0 }]), undefined);
    expect(coreScrollsToTurn(safe, undefined)).toBe(false);
  });

  it("leaves the caller's options alone", () => {
    const options = update([{ _id: "other", turn: 1 }]);
    const safe = coreRenderOptions(options, "viewed");
    expect(safe).not.toBe(options);
    expect(options.renderData).toEqual([{ _id: "other", turn: 1 }]);
    expect(safe).toMatchObject({ parts: options.parts, renderContext: "updateCombat" });
  });

  it("keeps the scroll when the viewed combat's turn changed", () => {
    const options = update([{ _id: "other", turn: 1 }, { _id: "viewed", turn: 2 }]);
    const safe = coreRenderOptions(options, "viewed");
    expect(safe).toBe(options);
    expect(coreScrollsToTurn(safe, "viewed")).toBe(true);
  });

  it("passes on renders that carry no list of updates", () => {
    const own: { parts: string[]; renderData?: unknown } = { parts: ["tracker"] };
    expect(coreRenderOptions(own, "viewed")).toBe(own);
    const single = update({ turn: 2 });
    expect(coreRenderOptions(single, "viewed")).toBe(single);
    expect(coreScrollsToTurn(single, "viewed")).toBe(false);
  });
});
