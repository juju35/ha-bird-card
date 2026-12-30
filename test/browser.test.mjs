import { test } from "node:test";
import { verify } from "../scripts/screenshots.mjs";
test("layout shift, redraw, scroll, same content, audio, editor, picker and zoom", async () => verify());
