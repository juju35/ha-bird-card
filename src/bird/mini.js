import { BirdCard } from "./card.js";
export class BirdMini extends BirdCard {
  mini = true;
  static getConfigElement() {
    const editor = BirdCard.getConfigElement();
    editor.mini = true;
    return editor;
  }
  getGridOptions() {
    return this.open ? { columns: 12, min_columns: 6 } : { columns: 6, min_columns: 6 };
  }
}
