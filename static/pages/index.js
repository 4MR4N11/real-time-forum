import { Fragment } from "../core/Fragment.js";
import { h } from "../core/index.js";
import { router } from "../app.js";
import { PostList } from "../components/postList.js";
import { initAuth } from "../utils/initAuth.js";
export function IndexPage() {
  return h(Fragment, null, h("div", {
    class: "container"
  }, h(PostList, null)));
}