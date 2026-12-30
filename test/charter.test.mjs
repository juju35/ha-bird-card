import { test } from "node:test";
import assert from "node:assert/strict";
import { parse } from "css-tree";
import { model, source } from "./source.mjs";
test("CSS syntax and charter", () => {
  const { css } = model;
  parse(css, {
    onParseError: (e) => {
      throw e;
    },
  });
  assert.match(css, /button\{[^}]*background:transparent;border:1px solid color-mix\([^}]*18%/);
  assert.match(css, /button:hover\{[^}]*7%/);
  assert.match(css, /small\{[^}]*font-size:13px/);
  assert.match(css, /article\{[^}]*border-radius:10px/);
  assert.match(css, /header\{height:90px/);
  assert.match(css, /i\{[^}]*width:40px;height:40px/);
  assert.match(source, /pickerDefine\(type,\s*Card\)/);
});
test("day, night, empty and occupied garden", () => {
  assert.equal(new Set([true, false].flatMap((n) => [0, 1].map((a) => model.scene(n, a)))).size, 4);
});

test("visits use a waterside scene distinct from the collection", () => {
  for (const night of [true, false])
    for (const active of [true, false]) {
      assert.notEqual(model.scene(night, active, true), model.scene(night, active, false));
    }
});
