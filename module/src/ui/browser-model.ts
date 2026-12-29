/** Render context for the encounter browser in the Combat tab. Built from the pack's index only. */
import { MODULE_ID, STATUS_LABELS, type EncounterFlags, type Status } from "../constants";
import { activeCampaign, advancementOf, partyOf } from "../campaigns";
import { BAND_LABELS, bandOf, budgetWithAllies, type Budget } from "../difficulty";
import { readAllies, readEntries, totalCount, totalXp } from "../entries";
import { setting } from "../settings";
import { lookupMonster } from "../sources";
import { campaignFolders, childFolders, depthOf, encountersIn, kindOf, libraryFolder, pack } from "../store";

export interface BrowserUi { query: string; openEncounter: string | null }

const fmt = (n: number) => new Intl.NumberFormat(game.i18n.lang).format(n);

/** The Active Campaign's present PCs and their difficulty budget, raised by an Encounter's Allies when given. */
export function partyContext(campaign: any, allies: { cr: number | null; count: number }[] = []) {
  const party = campaign ? partyOf(campaign) : [];
  const levels = party.filter(m => m.present).map(m => m.level);
  const budget: Budget = budgetWithAllies(levels, allies, CONFIG.DND5E.ENCOUNTER_DIFFICULTY);
  return {
    budget,
    levels,
    /** Allies that count toward this budget (none without present PCs). */
    allyCount: levels.length ? allies.reduce((n, a) => n + Math.max(0, a.count), 0) : 0,
    members: party.map(({ actor, present, level }) => ({ id: actor.id, name: actor.name, img: actor.img, level, present })),
    presentCount: party.filter(m => m.present).length,
    budgetSteps: budget.high ? (["low", "moderate", "high"] as const).map(band => ({ band, label: BAND_LABELS[band], xp: fmt(budget[band]) })) : [],
  };
}

export function browserContext(ui: BrowserUi) {
  if (!pack()) return { ready: false };
  const campaign = activeCampaign();
  const party = partyContext(campaign);
  const showCompleted = !!setting("showCompleted");
  const collapsed: Record<string, boolean> = setting("collapsedFolders") ?? {};
  const words = ui.query.toLowerCase().split(/\s+/).filter(Boolean);
  let hiddenCompleted = 0;

  /** What Import does with an Encounter's scene, for its row's icon and its button. */
  const sceneOf = (id: string | null | undefined) => (id ? { name: game.scenes.get(id)?.name ?? null } : null);

  const row = (e: any, isLibrary: boolean) => {
    const flags: EncounterFlags = e.flags?.[MODULE_ID] ?? {};
    const status: Status = flags.status ?? "draft";
    const entries = readEntries(e.system?.members ?? [], flags.entries ?? [], lookupMonster);
    const allies = readAllies(flags.allies ?? [], lookupMonster);
    const xp = totalXp(entries);
    const budget = allies.length ? budgetWithAllies(party.levels, allies, CONFIG.DND5E.ENCOUNTER_DIFFICULTY) : party.budget;
    const band = entries.length ? bandOf(xp, budget) : "empty";
    const allyCount = totalCount(allies);
    return {
      id: e._id, name: e.name, status, statusLabel: STATUS_LABELS[status], isLibrary,
      tags: flags.tags ?? [], count: totalCount(entries), xp: fmt(xp), band, bandLabel: BAND_LABELS[band],
      allyCount, missing: [...entries, ...allies].some(en => en.missing), linked: !!flags.link, scene: sceneOf(flags.scene), inLair: !!flags.inLair, active: ui.openEncounter === e._id,
      summary: [
        entries.map(en => `${en.name} ×${en.count}`).join(", "),
        allies.length ? `Allies: ${allies.map(en => `${en.name} ×${en.count}`).join(", ")}` : "",
      ].filter(Boolean).join(" · "),
    };
  };
  const matches = (r: ReturnType<typeof row>) =>
    words.every(w => r.name.toLowerCase().includes(w) || r.tags.some(t => t.toLowerCase().includes(w)) || r.summary.toLowerCase().includes(w));

  const node = (folder: any, isLibrary: boolean): any => {
    // A Campaign's Completed folder only shows with "Show completed"; until then its Encounters just count as hidden.
    const shown = childFolders(folder.id).filter(f => {
      if (showCompleted || kindOf(f) !== "completed") return true;
      hiddenCompleted += encountersIn(f.id).length;
      return false;
    });
    const folders = shown.map(f => node(f, isLibrary)).filter(n => !words.length || n.hasContent);
    const encounters = encountersIn(folder.id).map(e => row(e, isLibrary)).filter(r => {
      if (r.status === "completed" && !showCompleted) { hiddenCompleted++; return false; }
      return matches(r);
    });
    const depth = depthOf(folder.id);
    const isCompleted = kindOf(folder) === "completed";
    return {
      id: folder.id, name: folder.name, isLibrary, isCompleted, root: depth === 1, depth,
      collapsed: !words.length && !!collapsed[folder.id],
      canNest: depth < CONST.FOLDER_MAX_DEPTH && !isCompleted,
      folders, encounters, hasContent: folders.length + encounters.length > 0,
    };
  };

  const library = libraryFolder();
  const campaignTree = campaign ? node(campaign, false) : null;
  const libraryTree = library ? node(library, true) : null;
  return {
    ready: true,
    campaigns: campaignFolders().map(f => ({ id: f.id, name: f.name, active: f.id === campaign?.id })),
    campaign: campaign ? { id: campaign.id, name: campaign.name, advancement: advancementOf(campaign) === "xp" ? "XP" : "Milestone" } : null,
    party,
    query: ui.query,
    showCompleted,
    hiddenCompleted,
    campaignTree,
    library: libraryTree,
  };
}
