import { h } from "../core/view.js";
import { Link } from "../app.js";
export function ErrorPage({ query }) {
  query = {
    status: 404,
    error: "Page not found",
    ...query,
  };
  return h(
    "div",
    {
      class: "container",
    },
    h(
      "div",
      {
        class: "error-container",
      },
      h("h1", null, query.status),
      h("p", null, query.error),
      h(
        Link,
        {
          to: "/",
          class: "btn",
        },
        "Go Home"
      )
    )
  );
}
