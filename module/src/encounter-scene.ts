/**
 * An Encounter's own scene: which scene Import uses, the Builder's list to pick it from, and bringing it up for the
 * whole table.
 */

interface SceneLike { id: string; name: string }

/**
 * The scene to import into: the Encounter's own, or the one being viewed when it has none. When its own was deleted
 * there is no scene, rather than the viewed one: the GM meant the fight to be somewhere else.
 */
export function importSceneFor<S>(sceneId: string | null | undefined, find: (id: string) => S | undefined, viewed: S | null) {
  if (!sceneId) return { scene: viewed, assigned: false, gone: false };
  const scene = find(sceneId) ?? null;
  return { scene, assigned: true, gone: !scene };
}

export interface SceneGroup { label: string; scenes: (SceneLike & { selected: boolean })[] }

/** Every scene for the Builder's list, by name: the loose ones first (no label), then folder by folder. */
export function sceneGroups(scenes: (SceneLike & { folder: string | null })[], selectedId: string | null | undefined): SceneGroup[] {
  const groups = new Map<string, SceneGroup>();
  for (const { id, name, folder } of [...scenes].sort((a, b) => a.name.localeCompare(b.name))) {
    const label = folder ?? "";
    if (!groups.has(label)) groups.set(label, { label, scenes: [] });
    groups.get(label)!.scenes.push({ id, name, selected: id === selectedId });
  }
  return [...groups.values()].sort((a, b) => a.label.localeCompare(b.label));
}

async function until(done: () => boolean, seconds = 30): Promise<void> {
  for (let i = 0; !done() && i < seconds * 20; i++) await new Promise(r => setTimeout(r, 50));
}

/**
 * Activate a scene, which moves every player and the table display to it, and wait until this GM's canvas shows it.
 * Foundry's activate() resolves while the canvas is still drawing, too early to put tokens on it. It also refuses to
 * switch while another scene is loading, so that is waited out first.
 */
export async function showScene(scene: any): Promise<void> {
  const noCanvas = !!game.settings.get("core", "noCanvas");
  const onScreen = () => canvas.ready && canvas.scene?.id === scene.id;
  if (!noCanvas) await until(() => !canvas.loading);
  if (!scene.active) await scene.activate();
  else if (!noCanvas && !onScreen()) await scene.view();
  if (!noCanvas) await until(onScreen);
}
