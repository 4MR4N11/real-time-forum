import { h } from "../core/view.js";
export function TypingIndicator() {
  return h("div", {
    class: "typing-indicator"
  }, h("span", {
    class: "dot"
  }), h("span", {
    class: "dot"
  }), h("span", {
    class: "dot"
  }));
}