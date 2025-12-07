import { h } from "../core/view.js";
import { Link, router } from "../app.js";
import { gMessages, users } from "../state.js";
export function ChatUserItem({
  user,
  isOpen
}) {
  return h("a", {
    onClick: e => {
      e.preventDefault();
      isOpen.value = false;
      gMessages.username = user.username;
      router.navigate(`/chat/${user.id}`);
    },
    class: "user-chat"
  }, h("div", {
    class: "avatar-status"
  }, h("div", {
    class: "avatar avatar--large"
  }, user.username[0].toUpperCase()), h("span", {
    class: user.online ? "status active" : "status"
  })), h("div", {
    class: "user-info"
  }, h("span", {
    class: "username"
  }, user.username)));
}