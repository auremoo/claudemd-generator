import Handlebars from "handlebars";

export function registerCustomHelpers(hbs: typeof Handlebars): void {
  // Equality check
  hbs.registerHelper("eq", (a: unknown, b: unknown) => a === b);

  // Inequality check
  hbs.registerHelper("neq", (a: unknown, b: unknown) => a !== b);

  // Array includes check
  hbs.registerHelper("includes", (arr: unknown, val: unknown) => {
    return Array.isArray(arr) && arr.includes(val);
  });

  // Value is one of several options
  hbs.registerHelper("oneOf", (val: unknown, ...args: unknown[]) => {
    const options = args.slice(0, -1); // last arg is Handlebars options object
    return options.includes(val);
  });

  // Check if a module is selected
  hbs.registerHelper("ifModule", function (this: unknown, moduleId: string, options: Handlebars.HelperOptions) {
    const modules = (options.data?.root as Record<string, unknown>)?.modules;
    if (Array.isArray(modules) && modules.includes(moduleId)) {
      return options.fn(this);
    }
    return options.inverse(this);
  });

  // Greater than
  hbs.registerHelper("gt", (a: number, b: number) => a > b);

  // Less than
  hbs.registerHelper("lt", (a: number, b: number) => a < b);

  // Logical AND
  hbs.registerHelper("and", (...args: unknown[]) => {
    const values = args.slice(0, -1);
    return values.every(Boolean);
  });

  // Logical OR
  hbs.registerHelper("or", (...args: unknown[]) => {
    const values = args.slice(0, -1);
    return values.some(Boolean);
  });

  // Logical NOT
  hbs.registerHelper("not", (val: unknown) => !val);

  // String uppercase
  hbs.registerHelper("upper", (str: string) => (typeof str === "string" ? str.toUpperCase() : str));

  // String lowercase
  hbs.registerHelper("lower", (str: string) => (typeof str === "string" ? str.toLowerCase() : str));
}
