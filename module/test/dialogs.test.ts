import { beforeEach, describe, expect, it, vi } from "vitest";

const confirm = vi.fn(async (_config: any) => true);
vi.stubGlobal("foundry", { applications: { api: { DialogV2: { confirm } } }, utils: { escapeHTML: (s: string) => s } });
const { MAIN, RISKY, ask, confirmDelete } = await import("../src/ui/dialogs");

describe("questions", () => {
  beforeEach(() => confirm.mockClear());

  it("lights the safe button when the other one deletes", async () => {
    await confirmDelete("Ambush at the ford");
    const { yes, no } = confirm.mock.calls[0]![0];
    expect([yes.label, yes.class]).toEqual(["Delete", RISKY]);
    expect([no.label, no.class]).toEqual(["Keep it", MAIN]);
  });

  it("lights Yes in every other question", async () => {
    await ask({ title: "XP", text: "", yes: "Turn it off", no: "Keep it on" });
    const { yes, no } = confirm.mock.calls[0]![0];
    expect(yes.class).toBe(MAIN);
    expect(no.class).toBeUndefined();
  });
});
