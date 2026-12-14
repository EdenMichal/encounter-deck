import { describe, expect, it } from "vitest";
import { deathChange, isDeadMonster } from "../src/dead";

const monster = (value: unknown, max: unknown = 7) => ({ type: "npc", hasPlayerOwner: false, hp: { value, max } });

describe("isDeadMonster", () => {
  it("is true for a monster at 0 HP or below", () => {
    expect(isDeadMonster(monster(0))).toBe(true);
    expect(isDeadMonster(monster(-3))).toBe(true);
  });

  it("is false while the monster has HP left", () => {
    expect(isDeadMonster(monster(1))).toBe(false);
  });

  it("leaves Heroes alone: a PC or a player's companion at 0 HP is dying, not dead", () => {
    expect(isDeadMonster({ type: "character", hp: { value: 0, max: 30 } })).toBe(false);
    expect(isDeadMonster({ ...monster(0), hasPlayerOwner: true })).toBe(false);
  });

  it("is false without real HP numbers", () => {
    expect(isDeadMonster({ type: "npc", hp: null })).toBe(false);
    expect(isDeadMonster(monster(null))).toBe(false);
    expect(isDeadMonster(monster(0, 0))).toBe(false);
    expect(isDeadMonster(monster("x"))).toBe(false);
  });
});

describe("deathChange", () => {
  it("reports a death once, then a revival once", () => {
    expect(deathChange(true, false)).toBe("died");
    expect(deathChange(true, true)).toBe(null);
    expect(deathChange(false, true)).toBe("revived");
    expect(deathChange(false, false)).toBe(null);
  });
});
