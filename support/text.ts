import uiText from "../test-data/ui-text.json";

/**
 * Expected UI copy lives in one data file: when the product copy changes,
 * we update one JSON file instead of hunting strings across specs.
 */
export const text = uiText;

/** Fill `{placeholders}` in a template: fmt("Hi {name}", { name: "Bob" }). */
export const fmt = (template: string, values: Record<string, string | number>): string =>
  template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? `{${key}}`));
