import { h } from "../core/view.js";
export function Loader() {
  return h("div", {
    class: "loader-container"
  }, h("div", {
    class: "loader"
  }), " Loading ...");
}