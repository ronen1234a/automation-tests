import type { Product, ProductField } from "../support/types";
import { BasePage } from "./BasePage";

export type ProductErrorField = ProductField | "category" | "condition" | "confirm";

export class ProductFormPage extends BasePage {
  protected readonly rootTestId = "section-form";

  readonly category = this.el("form-category");
  readonly confirm = this.el("form-confirm");
  readonly featured = this.el("form-featured");
  readonly submitButton = this.el("form-submit");
  readonly resetButton = this.el("form-reset");
  readonly allErrors = this.root.locator(".error");
  readonly successBox = this.el("form-success");
  readonly successText = this.el("form-success-text");
  readonly summary = this.el("form-summary");

  field = (name: ProductField) => this.el(`form-${name}`);
  condition = (value: Product["condition"]) => this.el(`form-condition-${value}`);
  error = (name: ProductErrorField) => this.el(`error-${name}`);

  /** Replace a text/number field value; an empty string just clears it. */
  async setField(name: ProductField, value: string): Promise<void> {
    await this.field(name).fill(value);
  }

  async fill(product: Product): Promise<void> {
    await this.setField("product-name", product.productName);
    await this.setField("sku", product.sku);
    await this.setField("price", product.price);
    await this.setField("sale-price", product.salePrice);
    await this.setField("quantity", product.quantity);
    await this.category.selectOption(product.category);
    await this.condition(product.condition).check();
    await this.confirm.setChecked(product.confirmed);
    await this.featured.setChecked(product.featured);
  }

  async submit(): Promise<void> {
    await this.submitButton.click();
  }
}
