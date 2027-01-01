import assert from "node:assert/strict";
import { test } from "node:test";
import { model } from "./source.mjs";

const { css, scene } = model;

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
