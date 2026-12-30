// Load the assembled script in an isolated module so Node can measure its coverage.
import { mkdirSync, writeFileSync } from "node:fs";
import { bundle } from "../scripts/bundle.mjs";

export const source = bundle("src/index.js");
const file = new URL(`../report/assembled-${process.pid}.mjs`, import.meta.url);
mkdirSync(new URL(".", file), { recursive: true });
writeFileSync(
  file,
  `
const HTMLElement=class {};
const customElements={define(){}};
const window={};
${source}
export {collection,records,recording,STRINGS,scene,css};
`,
);
export const model = await import(file.href);
