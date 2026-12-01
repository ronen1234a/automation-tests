import { BasePage } from "./BasePage";

/** Tabs + accordion (section 14). */
export class TabsPage extends BasePage {
  protected readonly rootTestId = "section-tabs";

  tab = (n: 1 | 2 | 3) => this.el(`tab-${n}`);
  content = (n: 1 | 2 | 3) => this.el(`tab-content-${n}`);
  accordion = (n: 1 | 2) => this.el(`accordion-${n}`);
  accordionTitle = (n: 1 | 2) => this.el(`accordion-${n}-title`);
  accordionContent = (n: 1 | 2) => this.el(`accordion-${n}-content`);
}

/** Hover menu and native tooltip (section 15). */
export class HoverPage extends BasePage {
  protected readonly rootTestId = "section-hover";

  readonly box = this.el("hover-box");
  readonly menu = this.el("hover-menu");
  readonly tooltipTarget = this.el("tooltip-target");
  readonly result = this.el("hover-result");

  link = (n: 1 | 2) => this.el(`hover-link-${n}`);

  /** Move the real mouse pointer away so the box receives `mouseleave`. */
  async moveMouseAway(): Promise<void> {
    await this.page.mouse.move(0, 0);
  }
}

/** HTML5 drag and drop (section 16). */
export class DragDropPage extends BasePage {
  protected readonly rootTestId = "section-dnd";

  readonly sourceZone = this.el("zone-source");
  readonly targetZone = this.el("zone-target");
  readonly count = this.el("dnd-count");

  item = (n: 1 | 2 | 3) => this.el(`drag-item-${n}`);

  /** Playwright drives a real mouse drag, which fires the native HTML5 drag events. */
  async dragToTarget(n: 1 | 2 | 3): Promise<void> {
    await this.item(n).dragTo(this.targetZone);
  }

  async dragToSource(n: 1 | 2 | 3): Promise<void> {
    await this.item(n).dragTo(this.sourceZone);
  }
}

/** Keyboard events (section 17). */
export class KeyboardPage extends BasePage {
  protected readonly rootTestId = "section-keyboard";

  readonly input = this.el("key-input");
  readonly lastKey = this.el("last-key");
  readonly combo = this.el("key-combo");
  readonly enterResult = this.el("enter-result");
}

/** Autocomplete (section 18). */
export class AutocompletePage extends BasePage {
  protected readonly rootTestId = "section-autocomplete";

  readonly input = this.el("auto-input");
  readonly list = this.el("auto-list");
  readonly options = this.root.getByTestId("auto-option");
  readonly noResults = this.root.getByTestId("auto-no-results");
  readonly result = this.el("auto-result");

  async pick(query: string, option: string): Promise<void> {
    await this.input.fill(query);
    await this.options.filter({ hasText: option }).click();
  }
}
