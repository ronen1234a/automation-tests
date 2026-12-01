import { BasePage } from "./BasePage";

export type Fruit = "apple" | "banana" | "orange" | "grapes";
export type Size = "s" | "m" | "l" | "xl";

/** Checkboxes and radio buttons (section 5). */
export class CheckboxesPage extends BasePage {
  protected readonly rootTestId = "section-checkboxes";

  readonly selectAll = this.el("select-all");
  readonly allFruits = this.root.locator("input.fruit");
  readonly fruitsResult = this.el("fruits-result");
  readonly sizeResult = this.el("size-result");

  fruit = (name: Fruit) => this.el(`fruit-${name}`);
  size = (size: Size) => this.el(`size-${size}`);
}

/** Native <select> elements, including a dependent and a multi-select (section 6). */
export class DropdownsPage extends BasePage {
  protected readonly rootTestId = "section-dropdowns";

  readonly country = this.el("country-select");
  readonly city = this.el("city-select");
  readonly cityOptions = this.city.locator("option:not([value=''])");
  readonly locationResult = this.el("location-result");
  readonly languages = this.el("languages-select");
  readonly languagesResult = this.el("languages-result");

  async chooseLocation(countryCode: string, cityValue?: string): Promise<void> {
    await this.country.selectOption(countryCode);
    if (cityValue) await this.city.selectOption(cityValue);
  }
}
