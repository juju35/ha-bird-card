import { chromium, webkit } from "playwright";
import { mdiBird, mdiFeather } from "@mdi/js";
import { mkdirSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { recordGif } from "./gif.mjs";
export async function verify(capture = false) {
  const safari = !!process.env.WEBKIT_PATH;
  const engine = safari ? webkit : chromium;
  if (capture) mkdirSync("screenshots", { recursive: true });
  const browser = await engine.launch({
    executablePath: process.env.WEBKIT_PATH || process.env.CHROMIUM_PATH,
    args: safari ? [] : ["--disable-partial-raster"],
  });
  try {
    const page = await browser.newPage({ viewport: { width: 460, height: 800 } });
    page.setDefaultTimeout(4000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    async function inspect(locator, name, darkMode) {
      if (process.env.INSPECT_SCENE) {
        await locator.evaluate((el) => {
          const svg = el.shadowRoot.querySelector(".scene").cloneNode(true);
          svg.setAttribute("width", "810");
          svg.setAttribute("height", "510");
          svg.id = "detail";
          document.body.append(svg);
        });
        await page.locator("#detail").screenshot({ path: `${process.env.INSPECT_SCENE}/${name}-${darkMode}.png` });
        await page.locator("#detail").evaluate((el) => el.remove());
      }
    }
    async function shot(locator, name, dark) {
      if (!capture) return;
      await page.evaluate(() => {
        function freeze(root) {
          for (const anim of root.getAnimations()) {
            anim.pause();
            anim.currentTime = 0;
          }
          for (const el of root.querySelectorAll("*")) if (el.shadowRoot) freeze(el.shadowRoot);
        }
        freeze(document);
      });
      const path = `screenshots/${name}${dark ? "-dark" : ""}.png`;
      const pixels = await locator.screenshot({ animations: "disabled" });
      if (!existsSync(path) || !readFileSync(path).equals(pixels)) writeFileSync(path, pixels);
    }

    await page.route("https://bird.test/**", (route) => {
      const file = new URL(route.request().url()).pathname.slice(1);
      if (file === "local/bird.wav") {
        // A silent PCM fixture, no real recording.
        const wav = Buffer.alloc(8044, 128);
        wav.write("RIFF");
        wav.writeUInt32LE(8036, 4);
        wav.write("WAVEfmt ", 8);
        wav.writeUInt32LE(16, 16);
        wav.writeUInt16LE(1, 20);
        wav.writeUInt16LE(1, 22);
        wav.writeUInt32LE(8000, 24);
        wav.writeUInt32LE(8000, 28);
        wav.writeUInt16LE(1, 32);
        wav.writeUInt16LE(8, 34);
        wav.write("data", 36);
        wav.writeUInt32LE(8000, 40);
        return route.fulfill({ contentType: "audio/wav", body: wav });
      }
      if (file.startsWith("bird-card"))
        return route.fulfill({ path: `dist/${file}`, contentType: "text/javascript; charset=utf-8" });
      return route.fulfill({
        contentType: "text/html",
        body: '<meta charset="utf-8"><style>ha-card{border-radius:14px;background:white}body{background:#eee;overflow-anchor:none;padding-top:850px}ha-icon{display:inline-flex;vertical-align:middle}</style><script src="/bird-card.js"></script>',
      });
    });
    await page.goto("https://bird.test/");
    await page.evaluate(
      ([bird, feather]) => {
        customElements.define(
          "ha-card",
          class extends HTMLElement {
            connectedCallback() {
              const root = this.attachShadow({ mode: "open" });
              queueMicrotask(() => root.append(document.createElement("slot")));
            }
          },
        );
        customElements.define(
          "ha-icon",
          class extends HTMLElement {
            connectedCallback() {
              this.innerHTML =
                '<svg width="22" height="22" viewBox="0 0 24 24"><path fill="currentColor" d="' +
                (this.getAttribute("icon") === "mdi:bird" ? bird : feather) +
                '"/></svg>';
            }
          },
        );
        const bird_observations = Array.from({ length: 16 }, (_, i) => ({
          species: ["Robin", "Blue tit", "Chaffinch", "Blackbird"][i % 4],
          timestamp: new Date(Date.UTC(2026, 11, 30, 10, 42 - i * 21)).toISOString(),
          audio: "/local/bird.wav",
        }));
        window.h = {
          language: "en",
          config: { time_zone: "UTC" },
          states: { "sensor.garden": { state: "16", attributes: { bird_observations } } },
        };
        for (const type of ["bird-card", "bird-mini-card"]) {
          const el = document.body.appendChild(document.createElement(type));
          el.setConfig({});
          el.hass = window.h;
        }
      },
      [mdiBird, mdiFeather],
    );
    async function checkZoom(mini, expanded) {
      const button = mini.locator("button.zoom");
      const header = await mini.locator("header").boundingBox();
      const box = await button.boundingBox();
      const icon = await button.locator("svg").boundingBox();
      assert.deepEqual([box.width, box.height, icon.width, icon.height], [24, 24, 16, 16]);
      assert.equal(box.y - header.y, 5);
      assert.equal(header.x + header.width - box.x - box.width, 5);
      assert.equal(await button.getAttribute("aria-expanded"), String(expanded));
      assert.equal(await button.getAttribute("title"), expanded ? "Back to the compact view" : "Show the full card");
    }
    assert.ok(
      await page.evaluate(async () => {
        const cards = [...document.querySelectorAll("bird-card,bird-mini-card")];
        const initial = cards.map((c) => [c.shadowRoot.querySelector("header"), c.offsetHeight]);
        let changes = 0;
        const observer = new MutationObserver((records) => {
          changes += records.length;
        });
        for (const c of cards)
          observer.observe(c.shadowRoot, { subtree: true, attributes: true, childList: true, characterData: true });
        window.scrollTo(0, document.documentElement.scrollHeight);
        const y = window.scrollY;
        const base = Date.UTC(2026, 11, 30);
        for (let i = 1; i <= 100; i++) {
          Date.now = () => base + i * 160;
          for (const c of cards)
            c.hass = {
              ...window.h,
              states: { ...window.h.states, "sensor.extra": { state: String(i * 1e-5), attributes: {} } },
            };
        }
        await new Promise((resolve) => requestAnimationFrame(resolve));
        observer.disconnect();
        const stable =
          !changes &&
          cards.every(
            (c, i) => c.shadowRoot.querySelector("header") === initial[i][0] && c.offsetHeight === initial[i][1],
          );
        for (const c of cards) c.setConfig({ title: "Garden" });
        await new Promise((resolve) => requestAnimationFrame(resolve));
        const moved = window.scrollY !== y;
        const visible = cards.every((c, i) => c.shadowRoot.querySelector("header") !== initial[i][0]);
        for (const c of cards) c.setConfig({});
        return y > 0 && !moved && stable && visible;
      }),
      "layout shift, redraw and page scroll",
    );
    const card = page.locator("bird-card");
    await card.getByText("Visits", { exact: true }).waitFor();
    assert.equal(await card.locator("article").count(), 4);
    for (const darkMode of [false, true]) {
      await page.evaluate((dark) => {
        document.body.style.setProperty("--primary-text-color", dark ? "#eef6ff" : "#213447");
        document.querySelector("style").textContent += `ha-card{background:${dark ? "#192635" : "white"}}`;
        for (const el of document.querySelectorAll("bird-card,bird-mini-card")) {
          const shell = el.shadowRoot.querySelector("ha-card");
          shell.style.background = dark ? "#192635" : "white";
          shell.style.borderRadius = "14px";
        }
        window.h.themes = { darkMode: dark };
        for (const c of document.querySelectorAll("bird-card,bird-mini-card")) c.hass = window.h;
      }, darkMode);
      const folded = page.locator("bird-mini-card");
      await checkZoom(folded, false);
      assert.equal((await folded.boundingBox()).height, 90);
      await shot(folded, "mini", darkMode);
      if (capture) await recordGif(page, "bird-mini-card", `screenshots/singing${darkMode ? "-dark" : ""}.gif`, 4500);
      await inspect(folded, "bird", darkMode);
      await folded.locator(".zoom").click();
      await folded.locator('[data-view="visits"]').click();
      await shot(folded, "mini-expanded", darkMode);
      await folded.locator('[data-view="collection"]').click();
      await folded.locator(".zoom").click();
      for (const view of ["collection", "visits"]) {
        await card.locator(`[data-view="${view}"]`).click();
        await shot(card, view, darkMode);
        if (view === "visits") await inspect(card, "pond", darkMode);
      }
    }
    assert.equal(await card.locator("article").count(), 16);
    assert.ok(
      await card.evaluate((el) => {
        const root = el.shadowRoot,
          shell = root.querySelector("ha-card"),
          list = root.querySelector("section");
        list.scrollTop = 51;
        el.hass = { ...window.h };
        if (list !== root.querySelector("section") || list.scrollTop !== 51) return false;
        const [first, ...others] = window.h.states["sensor.garden"].attributes.bird_observations;
        const bird_observations = [{ ...first, species: "Blackbird" }, ...others];
        const garden = { ...window.h.states["sensor.garden"], attributes: { bird_observations } };
        window.h = { ...window.h, states: { ...window.h.states, "sensor.garden": garden } };
        for (const c of document.querySelectorAll("bird-card,bird-mini-card")) c.hass = window.h;
        return root.querySelector("ha-card") === shell && root.querySelector("section").scrollTop === 51;
      }),
    );
    // A long history is written a part at a time, and the other entities cost nothing.
    assert.deepEqual(
      await page.evaluate(async () => {
        const el = document.body.appendChild(document.createElement("bird-card"));
        const bird_observations = Array.from({ length: 150 }, (_, i) => ({
          species: "Robin",
          timestamp: new Date(Date.UTC(2026, 11, 30) - i * 60000).toISOString(),
        }));
        let reads = 0;
        const long = {
          state: "150",
          get attributes() {
            reads++;
            return { bird_observations };
          },
        };
        el.setConfig({ view: "visits", entities: ["sensor.long"], illustration_theme: "night" });
        el.hass = { ...window.h, themes: { darkMode: false }, states: { "sensor.long": long } };
        const root = el.shadowRoot;
        await new Promise((resolve) => setTimeout(resolve, 50));
        const count = () => root.querySelectorAll("article").length;
        const counts = [count()];
        reads = 0;
        for (let i = 0; i < 100; i++) el.hass = { ...el.hass, states: { "sensor.long": long, "sensor.x": { state: i } } };
        const idle = reads;
        for (let i = 0; i < 2; i++) {
          const list = root.querySelector("section");
          const top = (list.scrollTop = list.scrollHeight);
          await new Promise((resolve) => setTimeout(resolve, 100));
          counts.push(count(), root.querySelector("section").scrollTop <= top && root.querySelector("section").scrollTop > 0);
        }
        const night = [root.querySelector("ha-card").className, root.querySelector("header").classList.contains("night")];
        el.remove();
        return { counts, idle, night };
      }),
      { counts: [60, 120, true, 150, true], idle: 0, night: ["", true] },
    );
    const mini = page.locator("bird-mini-card");
    await mini.locator("button").click();
    await mini.locator('[data-view="collection"]').click();
    assert.equal(await mini.locator("article").count(), 4);
    await mini.locator('[data-view="visits"]').click();
    assert.equal(await mini.locator("article").count(), 16);
    await page.setViewportSize({ width: 360, height: 800 });
    await checkZoom(mini, true);

    await card.locator("header").click();
    assert.equal(await mini.locator("article").count(), 0);
    await checkZoom(mini, false);
    await mini.locator(".zoom").press("Enter");
    await checkZoom(mini, true);
    await page.keyboard.press("Enter");
    await checkZoom(mini, false);
    await card.locator('[data-view="collection"]').press("Enter");
    await card.locator('[data-view="visits"]').press("Enter");
    assert.equal(await card.evaluate((el) => el.shadowRoot.activeElement?.dataset.view), "visits");
    await card.locator("[data-audio]").first().click();
    await page.waitForFunction(
      () => document.querySelector("bird-card").shadowRoot.querySelector("audio")?.currentTime > 0,
    );
    await card.locator('[data-view="collection"]').click();
    await page.evaluate(() => {
      const el = document.querySelector("bird-card");
      const editor = customElements.get("bird-mini-card").getConfigElement();
      document.body.append(editor);
      editor.setConfig({ type: "custom:bird-mini-card" });
      editor.hass = el.hass = { ...window.h, language: "fr" };
    });
    await card.getByText("Visites", { exact: true }).waitFor();
    await page.waitForFunction(
      () => document.querySelector("ha-form").computeLabel({ name: "zoom" }) === "Bouton détail",
    );
    assert.ok(
      await page.evaluate(() => {
        const el = document.querySelector("bird-mini-card");
        el.setConfig({ zoom: false });
        return (
          !el.shadowRoot.querySelector(".zoom") &&
          window.customCards.every((c) => c.preview && customElements.get(c.type).getStubConfig().view === "collection")
        );
      }),
    );
    assert.deepEqual(errors, []);
    console.log(`${engine.name()} OK`);
  } finally {
    await browser.close();
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await verify(true);
