import { For } from "../core/For.js";
import { createSignal } from "../core/signal.js";
import { h } from "../core/view.js";
let toastItems = createSignal([]);
export function addNotification(title, notification) {
  toastItems.value = [...toastItems.value, {
    key: self.crypto.randomUUID(),
    title,
    notification
  }];
}
export function Toast() {
  return h(For, {
    each: toastItems,
    container: h("div", {
      class: "toast-container",
      id: "toastContainer"
    }),
    component: item => h(ToastItem, {
      item: item,
      items: toastItems
    })
  });
}
function ToastItem({
  item,
  items
}) {
  const onClick = () => {
    items.value = items.value.filter(element => element !== item);
  };
  setTimeout(() => {
    onClick();
  }, 4000);
  return h("div", {
    class: "toast"
  }, h("div", null, h("span", null, item.title), h("p", null, item.notification)), h("button", {
    class: "close-btn",
    onclick: onClick
  }, "x"));
}