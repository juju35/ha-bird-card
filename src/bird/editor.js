import { words } from "./card.js";
export class BirdEditor extends HTMLElement {
  set hass(h) {
    this.h = h;
    if (this.form) this.form.hass = h;
    if (this.lastLanguage !== h.language) this.render();
  }
  setConfig(c) {
    this._config = c;
    this.render();
  }
  render() {
    if (!this.h || !this._config) return;
    this.lastLanguage = this.h.language;
    const t = words(this.h);
    if (!this.form) {
      this.form = document.createElement("ha-form");
      this.append(this.form);
      this.form.addEventListener("value-changed", (e) =>
        this.dispatchEvent(
          new CustomEvent("config-changed", {
            detail: { config: { ...this._config, ...e.detail.value } },
            bubbles: true,
            composed: true,
          }),
        ),
      );
    }
    this.form.hass = this.h;
    this.form.data = {
      view: "collection",
      animations: true,
      illustration_theme: "auto",
      ...(this.mini ? { zoom: true } : {}),
      ...this._config,
    };
    this.form.computeLabel = (field) => t[field.name];
    const select = (name, values, prefix = "") => ({
      name,
      selector: { select: { options: values.map((value) => ({ value, label: t[prefix + value] })) } },
    });
    this.form.schema = [
      { name: "title", selector: { text: {} } },
      select("view", ["collection", "visits"]),
      { name: "animations", selector: { boolean: {} } },
      select("illustration_theme", ["auto", "day", "night"], "theme_"),
      ...(this.mini ? [{ name: "zoom", selector: { boolean: {} } }] : []),
    ];
  }
}
