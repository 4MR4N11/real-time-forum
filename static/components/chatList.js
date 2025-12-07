import { For } from "../core/For.js";
import { createSignal } from "../core/signal.js";
import { h } from "../core/view.js";
import getUsers from "../api/user.js";
import { users } from "../state.js";
import { initUsers } from "../utils/users.js";
import { ChatUserItem } from "./ChatUserItem.js";
export function ChatList() {
  let isOpen = createSignal(false);
  return h("div", {
    class: "chat-windws-list"
  }, h("div", {
    class: () => isOpen.value ? "contacts open" : "contacts"
  }, h("header", {
    class: "contact-header"
  }, h("h2", null, "Contacts"), h("span", {
    onClick: () => isOpen.value = !isOpen.value
  }, "-")), h(For, {
    each: users,
    component: user => h(ChatUserItem, {
      isOpen: isOpen,
      user: user
    }),
    container: h("div", {
      class: "contact-list"
    })
  })));
}