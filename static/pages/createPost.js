import { batch, createSignal } from "../core/signal.js";
import { h } from "../core/view.js";
import { createPost } from "../api/post.js";
import { router } from "../app.js";
import { wait } from "../utils/wait.js";
export function CreatePostPage() {
  const error = createSignal("");
  const success = createSignal("");
  const onSubmit = async e => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    let tags = tagsToArray(formData.get("tags"));
    const requestData = {
      title: formData.get("title"),
      content: formData.get("content"),
      tags: tags
    };
    try {
      const data = await createPost(requestData);
      batch(() => {
        success.value = "Post created successfully";
        error.value = "";
      });
      await wait(1000);
      router.navigate("/");
    } catch (err) {
      error.value = err.data.message;
    }
  };
  return h("div", {
    class: "container"
  }, h("div", {
    class: "post-form"
  }, h("h2", {
    class: "comment-form-header"
  }, "New Post"), () => {
    if (error.value !== "") {
      return h("div", {
        class: "error"
      }, error);
    } else if (success.value !== "") {
      return h("div", {
        class: "success"
      }, success);
    }
  }, h("form", {
    class: "post-form",
    onSubmit: onSubmit,
    method: "POST"
  }, h("input", {
    type: "text",
    name: "title",
    placeholder: "Title",
    class: "input"
  }), h("textarea", {
    name: "content",
    rows: "4",
    class: "input",
    placeholder: "what's on your mind?"
  }), h("input", {
    type: "text",
    name: "tags",
    placeholder: "Tags (comma seprator)",
    class: "input"
  }), h("button", {
    class: "primary-btn",
    type: "submit"
  }, h("i", {
    class: "fa-solid fa-location-arrow"
  }), " NEW POST"))));
}
function tagsToArray(categoryString) {
  const categoriesArray = categoryString.split(",").map(category => category.trim()).filter(cate => cate.length > 0);
  return categoriesArray;
}