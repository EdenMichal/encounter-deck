/** The module's dialogs, so they all share one look: glass, one amber button, and no check mark or cross on a button. */
const { DialogV2 } = foundry.applications.api;
const esc = (s: string) => foundry.utils.escapeHTML(String(s ?? ""));

/** The classes every window of the module needs. Without the theme classes its fields come out in light colours. */
export const PANE = ["encounter-deck", "ed-ui", "themed", "theme-dark"];
export const DIALOG = [...PANE, "ed-dialog"];
/** Button classes: the lit amber one, at most one per dialog, and the soft red one that deletes. */
export const MAIN = "ed-main";
export const RISKY = "ed-risky";

/** A field with its label above it and an optional line of help below. `control` and `hint` are HTML. */
export const field = (label: string, control: string, hint = "") =>
  `<label class="ed-field"><span>${esc(label)}</span>${control}${hint ? `<small>${hint}</small>` : ""}</label>`;

/** Ask for a name. `ok` is the button, which says what it will do ("Make folder"). */
export async function askName(title: string, label: string, ok: string, value = ""): Promise<string | null> {
  const result = await DialogV2.input({
    classes: DIALOG,
    window: { title },
    content: field(label, `<input type="text" name="name" value="${esc(value)}" autofocus>`),
    // Foundry adds a check mark unless it's told not to.
    ok: { label: ok, icon: "", class: MAIN },
    rejectClose: false,
  }).catch(() => null);
  return result?.name?.trim() || null;
}

interface Question {
  title: string;
  /** HTML. */
  text: string;
  yes: string;
  no: string;
  /** Yes deletes something, so it's soft red instead of amber. */
  risky?: boolean;
}

/** Ask a yes or no question. Focus starts on No, so a stray Enter changes nothing. When Yes deletes, No is the amber one. */
export async function ask({ title, text, yes, no, risky = false }: Question): Promise<boolean> {
  return (await DialogV2.confirm({
    classes: DIALOG,
    window: { title },
    content: text,
    yes: { label: yes, icon: "", class: risky ? RISKY : MAIN },
    no: { label: no, icon: "", ...(risky ? { class: MAIN } : {}) },
    rejectClose: false,
  }).catch(() => false)) === true;
}

export const confirmDelete = (what: string) =>
  ask({ title: "Delete", text: `<p>Delete <strong>${esc(what)}</strong>? This can't be undone.</p>`, yes: "Delete", no: "Keep it", risky: true });
