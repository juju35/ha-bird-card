// The sensors with a list of observations, hidden and diagnostic ones left out.
export function discover(hass) {
  return Object.keys(hass.states).filter((id) => {
    const meta = hass.entities?.[id];
    return (
      id.startsWith("sensor.") &&
      !meta?.hidden &&
      !meta?.hidden_by &&
      !meta?.entity_category &&
      Array.isArray(hass.states[id].attributes?.bird_observations)
    );
  });
}

export function records(hass, config, sources = config.entities ?? discover(hass)) {
  const result = [];
  for (const id of new Set(sources)) {
    const entity = hass.states[id];
    if (!entity || ["unknown", "unavailable"].includes(entity.state)) continue;
    const entries = entity.attributes?.bird_observations;
    if (!Array.isArray(entries)) continue;
    for (const row of entries) {
      if (typeof row?.species !== "string" || !row.species.trim() || typeof row.timestamp !== "string") continue;
      const time = Date.parse(row.timestamp);
      if (!Number.isFinite(time)) continue;
      result.push({ name: row.species.trim(), time, audio: recording(row.audio) });
    }
  }
  return result.sort((a, b) => b.time - a.time);
}

export function recording(value) {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//") || /[\s\\]/u.test(value)) return "";
  return value;
}

export function collection(rows) {
  const groups = new Map();
  for (const row of rows) {
    const key = row.name.normalize().toLowerCase();
    const item = groups.get(key) ?? { ...row, count: 0 };
    item.count++;
    item.audio ||= row.audio;
    groups.set(key, item);
  }
  return [...groups.values()];
}
