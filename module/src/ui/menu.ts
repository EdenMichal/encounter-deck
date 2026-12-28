/** A right-click menu in the module's look. It opens over a pane, so it's solid, never glass. */
export function lookMenu(root: HTMLElement, selector: string, items: any[]): void {
  const Base: new (...args: any[]) => any = foundry.applications.ux.ContextMenu.implementation;
  new class extends Base {
    // Foundry makes the menu's element afresh each time it opens, so the classes go on here.
    async _preRenderEntries(options: any) {
      await super._preRenderEntries(options);
      this.element.classList.add("encounter-deck", "ed-menu");
    }
  }(root, selector, items, { jQuery: false, fixed: true });
}
