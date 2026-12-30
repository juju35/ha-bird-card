import { readFileSync, readdirSync, existsSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";
test("no orphan captures", () => {
  const readme = readFileSync("README.md", "utf8");
  for (const file of existsSync("screenshots") ? readdirSync("screenshots") : [])
    assert.ok(readme.includes(`screenshots/${file}`), file);
});
