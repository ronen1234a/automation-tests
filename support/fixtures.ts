import { test as base } from "@playwright/test";
import * as pages from "../pages";

/**
 * Page objects are injected as Playwright fixtures: a spec asks for what it needs
 * (`async ({ loginPage }) => ...`) and gets a fresh instance bound to its own page.
 * Specs import `test` and `expect` from here, never from "@playwright/test".
 */
type PageObjects = {
  apiPage: pages.ApiPage;
  asyncPage: pages.AsyncPage;
  alertsPage: pages.AlertsPage;
  autocompletePage: pages.AutocompletePage;
  buttonsPage: pages.ButtonsPage;
  checkboxesPage: pages.CheckboxesPage;
  dragDropPage: pages.DragDropPage;
  dropdownsPage: pages.DropdownsPage;
  hoverPage: pages.HoverPage;
  iframePage: pages.IframePage;
  inputsPage: pages.InputsPage;
  keyboardPage: pages.KeyboardPage;
  loginPage: pages.LoginPage;
  miscPage: pages.MiscPage;
  modalPage: pages.ModalPage;
  productFormPage: pages.ProductFormPage;
  specialInputsPage: pages.SpecialInputsPage;
  storagePage: pages.StoragePage;
  tablePage: pages.TablePage;
  tabsPage: pages.TabsPage;
  todoPage: pages.TodoPage;
  visibilityPage: pages.VisibilityPage;
};

export const test = base.extend<PageObjects>({
  apiPage: async ({ page }, use) => use(new pages.ApiPage(page)),
  asyncPage: async ({ page }, use) => use(new pages.AsyncPage(page)),
  alertsPage: async ({ page }, use) => use(new pages.AlertsPage(page)),
  autocompletePage: async ({ page }, use) => use(new pages.AutocompletePage(page)),
  buttonsPage: async ({ page }, use) => use(new pages.ButtonsPage(page)),
  checkboxesPage: async ({ page }, use) => use(new pages.CheckboxesPage(page)),
  dragDropPage: async ({ page }, use) => use(new pages.DragDropPage(page)),
  dropdownsPage: async ({ page }, use) => use(new pages.DropdownsPage(page)),
  hoverPage: async ({ page }, use) => use(new pages.HoverPage(page)),
  iframePage: async ({ page }, use) => use(new pages.IframePage(page)),
  inputsPage: async ({ page }, use) => use(new pages.InputsPage(page)),
  keyboardPage: async ({ page }, use) => use(new pages.KeyboardPage(page)),
  loginPage: async ({ page }, use) => use(new pages.LoginPage(page)),
  miscPage: async ({ page }, use) => use(new pages.MiscPage(page)),
  modalPage: async ({ page }, use) => use(new pages.ModalPage(page)),
  productFormPage: async ({ page }, use) => use(new pages.ProductFormPage(page)),
  specialInputsPage: async ({ page }, use) => use(new pages.SpecialInputsPage(page)),
  storagePage: async ({ page }, use) => use(new pages.StoragePage(page)),
  tablePage: async ({ page }, use) => use(new pages.TablePage(page)),
  tabsPage: async ({ page }, use) => use(new pages.TabsPage(page)),
  todoPage: async ({ page }, use) => use(new pages.TodoPage(page)),
  visibilityPage: async ({ page }, use) => use(new pages.VisibilityPage(page)),
});

export { expect } from "@playwright/test";
