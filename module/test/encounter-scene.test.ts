import { afterEach, describe, expect, it, vi } from "vitest";
import { importSceneFor, sceneGroups, showScene } from "../src/encounter-scene";

const crypt = { id: "crypt", name: "Crypt" };
const tavern = { id: "tavern", name: "Tavern" };
const find = (id: string) => [crypt, tavern].find(s => s.id === id);

describe("importSceneFor", () => {
  it("uses the scene being viewed when the Encounter has none", () => {
    expect(importSceneFor(null, find, tavern)).toEqual({ scene: tavern, assigned: false, gone: false });
    expect(importSceneFor(undefined, find, null)).toEqual({ scene: null, assigned: false, gone: false });
  });

  it("uses the Encounter's own scene over the one being viewed", () => {
    expect(importSceneFor("crypt", find, tavern)).toEqual({ scene: crypt, assigned: true, gone: false });
  });

  it("doesn't fall back to the viewed scene when the Encounter's own was deleted", () => {
    expect(importSceneFor("burned", find, tavern)).toEqual({ scene: null, assigned: true, gone: true });
  });
});

describe("sceneGroups", () => {
  const scenes = [
    { id: "b", name: "Bridge", folder: "Act 1" },
    { id: "t", name: "Tavern", folder: null },
    { id: "a", name: "Abbey", folder: "Act 1" },
    { id: "z", name: "Attic", folder: null },
  ];

  it("lists loose scenes first, then each folder, all by name", () => {
    expect(sceneGroups(scenes, null).map(g => [g.label, g.scenes.map(s => s.name)])).toEqual([
      ["", ["Attic", "Tavern"]],
      ["Act 1", ["Abbey", "Bridge"]],
    ]);
  });

  it("marks the chosen scene and only that one", () => {
    const chosen = sceneGroups(scenes, "b").flatMap(g => g.scenes).filter(s => s.selected);
    expect(chosen.map(s => s.id)).toEqual(["b"]);
  });

  it("has no groups in a world with no scenes", () => {
    expect(sceneGroups([], null)).toEqual([]);
  });
});

describe("showScene", () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

  /** A canvas that takes a moment to draw, as Foundry's does: activate() resolves before the scene is up. */
  function table({ active = false, viewing = "tavern", noCanvas = false } = {}) {
    const canvas: any = { ready: !noCanvas, loading: false, scene: noCanvas ? null : { id: viewing } };
    const calls: string[] = [];
    const draw = () => {
      if (noCanvas || canvas.scene.id === "crypt") return;
      canvas.ready = false;
      setTimeout(() => { canvas.scene = { id: "crypt" }; canvas.ready = true; }, 120);
    };
    const scene = {
      id: "crypt", active,
      activate: async () => { calls.push(canvas.loading ? "activate while loading" : "activate"); scene.active = true; draw(); },
      view: async () => { calls.push("view"); draw(); },
    };
    vi.stubGlobal("canvas", canvas);
    vi.stubGlobal("game", { settings: { get: () => noCanvas } });
    return { canvas, scene, calls };
  }

  it("activates the scene and waits until it is drawn", async () => {
    const { canvas, scene, calls } = table();
    await showScene(scene);
    expect(calls).toEqual(["activate"]);
    expect([canvas.ready, canvas.scene.id]).toEqual([true, "crypt"]);
  });

  it("only views a scene that is already active", async () => {
    const { canvas, scene, calls } = table({ active: true });
    await showScene(scene);
    expect(calls).toEqual(["view"]);
    expect(canvas.scene.id).toBe("crypt");
  });

  it("activates a scene the GM is already viewing, for the players", async () => {
    const { scene, calls } = table({ viewing: "crypt" });
    await showScene(scene);
    expect(calls).toEqual(["activate"]);
  });

  it("does nothing when it is active and on screen", async () => {
    const { scene, calls } = table({ active: true, viewing: "crypt" });
    await showScene(scene);
    expect(calls).toEqual([]);
  });

  it("waits for a scene that is still loading, since Foundry won't switch during one", async () => {
    const { canvas, scene, calls } = table();
    canvas.loading = true;
    setTimeout(() => { canvas.loading = false; }, 120);
    await showScene(scene);
    expect(calls).toEqual(["activate"]);
  });

  it("doesn't wait for a canvas on a computer that has it turned off", async () => {
    const { scene, calls } = table({ noCanvas: true });
    await showScene(scene);
    expect(calls).toEqual(["activate"]);
  });
});
