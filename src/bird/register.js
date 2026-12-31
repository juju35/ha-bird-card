import { pickerDefine } from "../card-picker.js";
import { BirdCard } from "./card.js";
import { BirdMini } from "./mini.js";
import { BirdEditor } from "./editor.js";
const BIRD_CARD_VERSION = "__VERSION__";
pickerDefine("bird-card-editor", BirdEditor);
for (const [type, Card] of [
  ["bird-card", BirdCard],
  ["bird-mini-card", BirdMini],
]) {
  pickerDefine(type, Card);
  (window.customCards ??= []).push({
    type,
    version: BIRD_CARD_VERSION,
    name: type === "bird-card" ? "Bird Observatory" : "Bird Observatory Mini",
    preview: true,
    description: "Bird observations and recorded calls",
    documentationURL: "https://github.com/juju35/ha-bird-card",
  });
}
console.info(`%c HA-BIRD-CARD %c v${BIRD_CARD_VERSION} `, "background:#116951;color:#fff;font-weight:700", "");
