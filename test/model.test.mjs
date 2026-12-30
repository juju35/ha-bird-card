import test from "node:test";
import assert from "node:assert/strict";
import { model } from "./source.mjs";
const { records, collection, recording, STRINGS } = model;
const sensor = {
  state: "2",
  attributes: {
    bird_observations: [
      { species: "Robin", timestamp: "2026-01-01", audio: "/local/1.wav" },
      { species: " robin ", timestamp: "2026-02-01" },
      null,
      { species: "bird", timestamp: "bad" },
    ],
  },
};
const h = {
  states: { "sensor.one": sensor, "sensor.hidden": sensor },
  entities: { "sensor.hidden": { hidden: true } },
};
test("latest observation and latest recording are independent", () => {
  const rows = records(h, {});
  assert.equal(rows.length, 2);
  assert.deepEqual(structuredClone(collection(rows)), [
    { name: "robin", time: Date.parse("2026-02-01"), count: 2, audio: "/local/1.wav" },
  ]);
});
test("explicit selection overrides discovery", () =>
  assert.equal(records(h, { entities: ["sensor.hidden"] }).length, 2));
test("reject nonlocal recordings", () => {
  for (const path of ["https://example.com", "//example.com", "/\\evil", "javascript:alert()"])
    assert.equal(recording(path), "");
});
test("all 22 translations have English keys", () => {
  assert.equal(Object.keys(STRINGS).length, 22);
  for (const t of Object.values(STRINGS)) assert.deepEqual(Object.keys(t), Object.keys(STRINGS.en));
});
test("ignore unavailable, diagnostic and duplicate sources", () => {
  const registry = {
    states: { "sensor.dead": { ...sensor, state: "unavailable" }, "sensor.diag": sensor },
    entities: { "sensor.diag": { entity_category: "diagnostic" } },
  };
  assert.equal(records(registry, {}).length, 0);
  assert.equal(records(h, { entities: ["sensor.one", "sensor.one"] }).length, 2);
});
test("no recording is fetched for missing or untrusted paths", () => {
  assert.equal(recording("/local/robin.wav"), "/local/robin.wav");
  assert.equal(recording("/path with spaces"), "");
  assert.equal(recording(undefined), "");
});
