import { records, collection } from "./model.js";
import { css } from "./styles.js";
import { scene, zoomButton } from "./view.js";
import { STRINGS } from "./i18n/strings.js";

export const words = (h) => STRINGS[h?.language] || STRINGS[h?.language?.split("-")[0]] || STRINGS.en;
const escapeText = (value) =>
  String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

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
      if (button.dataset.view) this.view = button.dataset.view;
      else this.open = !this.open;
      this.draw();
      if (button.classList.contains("zoom") && e.detail === 0)
        this.card.querySelector(".zoom").focus({ preventScroll: true });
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
    this.draw();
  }
  set hass(h) {
    this._h = h;
    this.draw();
  }
  get hass() {
    return this._h;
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
    const rows = records(h, c),
      groups = collection(rows),
      grid = this.view !== "visits";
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
      `<header class="${grid ? "garden" : "pond"}"><i><ha-icon icon="mdi:bird"></ha-icon></i><div><strong>${escapeText(c.title || t.birds)}</strong><small>${t.visits} · ${rows.length}</small></div>
  ${scene(night, rows.length, !grid)}<em aria-label="${t.collection}"><ha-icon icon="mdi:feather"></ha-icon> ${groups.length}</em>
  ${this.mini && c.zoom !== false ? zoomButton(!!this.open, t) : ""}</header>` +
      (this.mini && !this.open
        ? ""
        : `<nav>${["collection", "visits"].map((v) => `<button data-view="${v}" aria-pressed="${v === (grid ? "collection" : "visits")}">${t[v]}</button>`).join("")}</nav>
  <section class="${grid ? "grid" : ""}">${
    (grid ? groups : rows)
      .map(
        (r, index) => `<article><i><ha-icon icon="mdi:bird"></ha-icon></i>
  ${grid ? `<em>${t.visits} · ${r.count}</em>` : ""}
  <div><b>${escapeText(r.name)}</b><small>${fmt.format(r.time)}</small></div>
  ${!grid ? `<em>#${rows.length - index}</em>` : ""}
  ${r.audio ? `<button aria-label="${t.play} · ${escapeText(r.name)}" data-audio="${escapeText(r.audio)}">▷ ${t.play}</button>` : ""}</article>`,
      )
      .join("") || t.empty
  }</section>`);
    if (this.last === html) return;
    const top = this.previous === grid ? this.card.querySelector("section")?.scrollTop : 0;
    const player = this.card.querySelector("audio");
    const oldButton = player?.previousElementSibling;
    this.previous = grid;
    this.last = html;
    this.card.className = night ? "dark" : "";
    this.card.innerHTML = html;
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
