import { For, h } from "../core/index.js";
import { Link } from "../app.js";
import { formatDate } from "../utils/formatDate.js";
export function PostItem({
  post
}) {
  return h("div", {
    class: "post-item"
  }, h(Link, {
    to: `/post/${post.id}`,
    class: "post-title"
  }, post.title), h("header", {
    class: "post-header"
  }, h("div", {
    class: "avatar avatar--large"
  }, post.username.at(0)), h("div", {
    class: "user-info"
  }, h("span", {
    class: "username"
  }, post.username), h("span", {
    class: "date"
  }, formatDate(post.createdAt)))), h(For, {
    each: post.tags || [],
    component: tag => h("span", {
      class: "tag"
    }, tag),
    container: h("div", {
      class: "tags"
    })
  }), h("div", {
    class: "post-content"
  }, post.content), h(Link, {
    to: `/post/${post.id}`,
    class: "post-read-more"
  }, "read more"));
}