import { For } from "../core/For.js";
import { Fragment } from "../core/Fragment.js";
import { batch, createSignal } from "../core/signal.js";
import { h } from "../core/view.js";
import { addComment } from "../api/comment.js";
import { getPostById } from "../api/post.js";
import { dislikeComment, likeComment } from "../api/reaction.js";
import { ws } from "../api/ws.js";
import { Link, router } from "../app.js";
import { Loader } from "../components/loader.js";
import { formatDate } from "../utils/formatDate.js";
import { wait } from "../utils/wait.js";
export function PostPage({ params }) {
  console.log("posts pages");
  const post = createSignal({});
  const comments = createSignal([]);
  const loading = createSignal(true);
  const error = createSignal("");
  const loadPostData = async () => {
    try {
      loading.value = true;
      const data = await getPostById(params.id);
      post.value = data.Post;
      comments.value = data.Comments || [];
      error.value = false;
    } catch (e) {
      error.value = true;
    } finally {
      loading.value = false;
    }
  };
  loadPostData();
  return () => {
    if (error.value === true) {
      router.navigate("/error?status=404&error=Post not found");
      return null;
    } else if (error.value === false)
      return h(
        "div",
        {
          class: "container",
        },
        h(
          "div",
          {
            class: "post-container",
          },
          () => {
            if (loading.value == true) {
              return h(Loader, null);
            }
            return h(
              Fragment,
              null,
              h(Post, {
                post: post,
              }),
              h(CommnetForm, {
                comments: comments,
                postId: post.value.id,
              }),
              h(For, {
                each: comments,
                component: (comment) =>
                  h(CommentItem, {
                    comments: comments,
                    comment: comment,
                  }),
                container: h("div", {
                  class: "comments",
                }),
              })
            );
          }
        )
      );
  };
}
function Post({ post }) {
  return h(
    "div",
    {
      class: "post",
    },
    h(
      "div",
      {
        class: "post-header",
      },
      h(
        "h1",
        {
          class: "post-title",
        },
        post.value.title
      ),
      h(
        "div",
        {
          class: "post-info",
        },
        h(
          "span",
          {
            class: "avatar avatar--large",
          },
          post.value.username[0].toUpperCase()
        ),
        h(
          "div",
          {
            class: "post-details",
          },
          h(
            "span",
            {
              class: "post-author",
            },
            post.value.username
          ),
          h(
            "span",
            {
              class: "post-date",
            },
            formatDate(post.value.createdAt)
          )
        )
      )
    ),
    h(
      "div",
      {
        class: "post-content",
      },
      post.value.content
    )
  );
}
function CommnetForm({ postId, comments }) {
  const error = createSignal("");
  const success = createSignal("");
  const comment = createSignal("");
  const onSubmit = async (e) => {
    e.preventDefault();
    batch(() => {
      error.value = "";
      success.value = "";
    });
    let requestData = {};
    requestData.comment = comment.value;
    requestData.postId = postId;
    try {
      const data = await addComment(requestData);
      success.value = data.data.message;
      await wait(1000);
      batch(() => {
        comments.value = [data.data.data, ...comments.value];
        success.value = "";
        comment.value = "";
      });
    } catch (err) {
      error.value = err.data.message;
    }
  };
  return h(
    "div",
    {
      class: "comment-form",
    },
    h(
      "h2",
      {
        class: "comment-form-header",
      },
      "Leave a Comment"
    ),
    () => {
      if (error.value !== "") {
        return h(
          "div",
          {
            class: "error",
          },
          error
        );
      } else if (success.value !== "") {
        return h(
          "div",
          {
            class: "success",
          },
          success
        );
      }
    },
    h(
      "form",
      {
        onSubmit: onSubmit,
        method: "POST",
      },
      h("textarea", {
        name: "comment",
        rows: "4",
        class: "input",
        value: comment,
        onInput: (e) => (comment.value = e.target.value),
        placeholder: "Leave a comment",
      }),
      h(
        "button",
        {
          class: "primary-btn",
          type: "submit",
        },
        h("i", {
          class: "fa-solid fa-location-arrow",
        }),
        " Comment"
      )
    )
  );
}
function CommentItem({ comments, comment }) {
  const onLikeComment = async () => {
    try {
      const data = await likeComment(comment.id);
      comments.value = comments.value.map((c) => {
        if (c.id === comment.id) {
          return {
            ...c,
            ...data,
          };
        }
        return c;
      });
    } catch (error) {}
  };
  const onDislikeComment = async () => {
    try {
      const data = await dislikeComment(comment.id);
      comments.value = comments.value.map((c) => {
        if (c.id === comment.id) {
          return {
            ...c,
            ...data,
          };
        }
        return c;
      });
    } catch (error) {}
  };
  return h(
    "div",
    {
      class: "comment-item",
    },
    h(
      "div",
      {
        class: "avatar avatar--large",
      },
      comment.username[0].toUpperCase()
    ),
    h(
      "div",
      {
        class: "commnet-content",
      },
      h(
        "div",
        {
          class: "comment-info",
        },
        h(
          "span",
          {
            class: "comment-author",
          },
          comment.username
        ),
        h(
          "span",
          {
            class: "comment-date",
          },
          formatDate(comment.createdAt)
        )
      ),
      h(
        "div",
        {
          class: "comment-text",
        },
        comment.comment
      ),
      h(
        "div",
        {
          class: "comment-actions",
        },
        h(
          "a",
          {
            class: "react like",
            onClick: onLikeComment,
          },
          h("i", {
            class: "fa-solid fa-thumbs-up",
          }),
          " ",
          comment.likes,
          " likes"
        ),
        h(
          "a",
          {
            class: "react dislike",
            onClick: onDislikeComment,
          },
          h("i", {
            class: "fa-solid fa-thumbs-down",
          }),
          " ",
          comment.dislikes,
          " dislikes"
        )
      )
    )
  );
}
