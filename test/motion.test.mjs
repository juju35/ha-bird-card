import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { model } from "./source.mjs";

const { css, scene } = model;
const code = readFileSync(new URL("../src/bird/card.js", import.meta.url), "utf8");

test("only transforms and opacities move, never against the reduced motion setting", () => {
  const frames = [...css.matchAll(/@keyframes [\w-]+\s*\{((?:[^{}]*\{[^{}]*\})*)/g)].map((m) => m[1]);
  assert.ok(frames.length);
  for (const body of frames) for (const [, name] of body.matchAll(/[{;]\s*([\w-]+):/g)) assert.match(name, /^(transform|opacity)$/);
  const at = css.search(/@media ?\(prefers-reduced-motion: ?no-preference\)/);
  const end = css.indexOf("\n}", at);
  assert.doesNotMatch(css.slice(0, at) + css.slice(end), /animation(-delay)?:/);
});

test("the bird and its notes are there once there are visits", () => {
  for (const night of [false, true]) {
    assert.equal(scene(night, 3).match(/class="(bird|lid|note n\d)"/g).length, 5);
    assert.doesNotMatch(scene(night, 0), /class="(bird|lid|note)/);
  }
});

test("a header written again does not send its loops back to the start", () => {
  const loop = { effect: { getTiming: () => ({ iterations: Number.POSITIVE_INFINITY }) }, startTime: 900 };
  const once = { effect: { getTiming: () => ({ iterations: 1 }) }, startTime: 900 };
  const keepLoops = new Function(`${code.slice(code.indexOf("const keepLoops"), code.indexOf("};", code.indexOf("const keepLoops")) + 2)}\nreturn keepLoops;`)();
  keepLoops({ getAnimations: () => [loop, once] });
  assert.deepEqual([loop.startTime, once.startTime], [0, 900]);
  keepLoops({});
  assert.match(code, /innerHTML ?= ?(html|after\[name\]);[\s\S]{0,160}keepLoops\(this\.shadowRoot\)/);
});
