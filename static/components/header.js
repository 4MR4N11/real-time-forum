import { Fragment } from "../core/Fragment.js";
import { h } from "../core/view.js";
import { logout } from "../api/auth.js";
import { Link, router } from "../app.js";
import { isAuth, username } from "../state.js";
import { handleLogout } from "../utils/logout.js";
export function Header() {
  return h("div", {
    class: "container"
  }, h("header", {
    id: "header"
  }, h(Link, {
    to: "/"
  }, h("div", {
    class: "logo"
  }, h("span", {
    class: "storked"
  }, "FOR"), h("span", {
    class: "filled"
  }, "UM"))), () => {
    if (isAuth.value == false) {
      return h("div", {
        class: "links"
      }, h(Link, {
        to: "/login"
      }, "Login"), h(Link, {
        to: "/register"
      }, "Register"));
    }
    return h("div", {
      class: "links"
    }, h(Link, {
      to: "/create",
      class: "btn btn--primary"
    }, "Create Post"), h("a", {
      onClick: async () => {
        handleLogout();
      },
      href: "#"
    }, h("span", {
      class: "avatar avatar--md"
    }, username.value[0]?.toUpperCase()), h("span", null, "logout")));
  }));
}