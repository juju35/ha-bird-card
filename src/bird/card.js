import { records, collection, discover } from "./model.js";
import { css } from "./styles.js";
import { scene, zoomButton } from "./view.js";
import { STRINGS } from "./i18n/strings.js";

export const words = (h) => STRINGS[h?.language] || STRINGS[h?.language?.split("-")[0]] || STRINGS.en;
const escapeText = (value) =>
  String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

// A header written again goes on moving from where it was: every loop counts from the same instant, that of the page.
const keepLoops = (root) => {
  for (const run of root.getAnimations?.() ?? []) if (run.effect.getTiming().iterations === Infinity) run.startTime = 0;
};

// Tiles written at first, then each time the list is scrolled near its end.
const PAGE = 60;

export class BirdCard extends HTMLElement {
  static getStubConfig() {
    return { view: "collection" };
  }
  static getConfigElement() {
    return document.createElement("bird-card-editor");
  }
  constructor() {
    super();
    this.attachShadow({ mode: "open" }).innerHTML = `<style>${css}</style><ha-card></ha-card>`;
    this.card = this.shadowRoot.querySelector("ha-card");
    // A scroll event does not bubble: it is caught on its way down.
    this.card.addEventListener(
      "scroll",
      ({ target }) => {
        if (this.more && target.scrollTop + target.clientHeight > target.scrollHeight - 400) {
          this.limit += PAGE;
          this.draw();
        }
      },
      true,
    );
    this.card.onclick = (e) => {
      const button = e.target.closest("button");
      if (!button) return;
      if (button.dataset.audio) {
        this.stop();
        const audio = document.createElement("audio");
        audio.controls = true;
        audio.src = button.dataset.audio;
        audio.setAttribute("aria-label", button.getAttribute("aria-label"));
        button.hidden = true;
        button.after(audio);
        audio.play().catch(() => audio.focus());
        return;
      }
      const { view } = button.dataset;
      if (view) this.view = view;
      else this.open = !this.open;
      this.draw();
      // The keyboard goes on from the button it pressed.
      if (e.detail === 0) this.card.querySelector(view ? `[data-view="${view}"]` : ".zoom")?.focus({ preventScroll: true });
    };
    this.outside = (e) => {
      if (this.open && !e.composedPath().includes(this)) {
        this.open = false;
        this.draw();
      }
    };
  }
  stop() {
    const audio = this.card.querySelector("audio");
    if (audio) {
      audio.pause();
      audio.previousElementSibling.hidden = false;
      audio.remove();
    }
  }
  connectedCallback() {
    if (this.mini) document.addEventListener("click", this.outside);
    this.draw();
  }
  disconnectedCallback() {
    document.removeEventListener("click", this.outside);
    this.stop();
    this.open = false;
    this.draw();
  }
  setConfig(config) {
    if (
      config.entities !== undefined &&
      (!Array.isArray(config.entities) || config.entities.some((id) => typeof id !== "string"))
    )
      throw new TypeError("entities: [sensor.garden]");
    if (config.view && !["collection", "visits"].includes(config.view))
      throw new TypeError("view: collection | visits");
    if (config.zoom === false) this.open = false;
    if (config.view !== this._config?.view) this.view = config.view;
    this._config = config;
    this.shown = null;
    this.draw();
  }
  set hass(h) {
    this._h = h;
    if (!this._config) return;
    // Home Assistant sends its states several times a second: nothing is computed while those shown are the same.
    const shown = [
      h.language,
      h.config?.time_zone,
      h.themes?.darkMode,
      ...this.sources().flatMap((id) => [id, h.states[id]]),
    ];
    if (this.shown?.length === shown.length && shown.every((part, i) => part === this.shown[i])) return;
    this.shown = shown;
    this.draw();
  }
  // The sensors of the options, or those discovered: looked for again when the entities change, and every 5 seconds
  // for a sensor that just got its list.
  sources() {
    if (this._config.entities) return this._config.entities;
    const { states, entities } = this._h;
    const now = Date.now();
    if (!this.found || this.registry !== entities || !(now >= this.foundAt && now < this.foundAt + 5000)) {
      this.found = discover(this._h);
      this.registry = entities;
      this.foundAt = now;
    }
    return this.found.filter((id) => states[id]);
  }
  get hass() {
    return this._h;
  }
  getGridOptions() {
    return { columns: 12, min_columns: 6 };
  }
  getCardSize() {
    return this.mini && !this.open ? 2 : 6;
  }
  draw() {
    if (!this._h || !this._config) return;
    const h = this._h,
      t = words(h),
      c = this._config;
    const night =
      c.illustration_theme && c.illustration_theme !== "auto" ? c.illustration_theme === "night" : !!h.themes?.darkMode;
    const rows = records(h, c, this.sources()),
      groups = collection(rows),
      grid = this.view !== "visits";
    if (this.previous !== grid) this.limit = PAGE;
    const tiles = grid ? groups : rows;
    this.more = tiles.length > this.limit;
    const dateKey = JSON.stringify([h.language, h.config?.time_zone]);
    if (this.dateKey !== dateKey) {
      this.dateKey = dateKey;
      this.fmt = new Intl.DateTimeFormat(h.language || "en", {
        dateStyle: "short",
        timeStyle: "short",
        timeZone: h.config?.time_zone,
      });
    }
    const fmt = this.fmt;
    const html =
      `<header class="${grid ? "garden" : "pond"}${night ? " night" : ""}"><i><ha-icon icon="mdi:bird"></ha-icon></i><div><strong>${escapeText(c.title || t.birds)}</strong><small>${t.visits} · ${rows.length}</small></div>
  ${scene(night, rows.length, !grid)}<em aria-label="${t.collection}"><ha-icon icon="mdi:feather"></ha-icon> ${groups.length}</em>
  ${this.mini && c.zoom !== false ? zoomButton(!!this.open, t) : ""}</header>` +
      (this.mini && !this.open
        ? ""
        : `<nav>${["collection", "visits"].map((v) => `<button data-view="${v}" aria-pressed="${v === (grid ? "collection" : "visits")}">${t[v]}</button>`).join("")}</nav>
  <section class="${grid ? "grid" : ""}">${
    tiles
      .slice(0, this.limit)
      .map(
        (r, index) => `<article><i><ha-icon icon="mdi:bird"></ha-icon></i>
  ${grid ? `<em>${t.visits} · ${r.count}</em>` : ""}
  <div><b>${escapeText(r.name)}</b><small>${fmt.format(r.time)}</small></div>
  ${!grid ? `<em>#${rows.length - index}</em>` : ""}
  ${r.audio ? `<button aria-label="${t.play} · ${escapeText(r.name)}" data-audio="${escapeText(r.audio)}">▷ ${t.play}</button>` : ""}</article>`,
      )
      .join("") || t.empty
  }</section>`);
    const look = h.themes?.darkMode ? "dark" : "";
    if (this.card.className !== look) this.card.className = look;
    if (this.last === html) return;
    const top = this.previous === grid ? this.card.querySelector("section")?.scrollTop : 0;
    const player = this.card.querySelector("audio");
    const oldButton = player?.previousElementSibling;
    this.previous = grid;
    this.last = html;
    this.card.innerHTML = html;
    keepLoops(this.shadowRoot);
    if (player) {
      const button = [...this.card.querySelectorAll("[data-audio]")].find(
        (el) =>
          el.dataset.audio === oldButton.dataset.audio &&
          el.getAttribute("aria-label") === oldButton.getAttribute("aria-label"),
      );
      if (button) {
        button.hidden = true;
        button.after(player);
      } else player.pause();
    }
    if (top && this.card.querySelector("section")) this.card.querySelector("section").scrollTop = top;
  }
}
