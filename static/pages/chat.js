import { For } from "../core/For.js";
import { onUnmount } from "../core/mount.js";
import { createSignal, untrack } from "../core/signal.js";
import { h } from "../core/view.js";
import { fetchMessages } from "../api/messages.js";
import { ws } from "../api/ws.js";
import { TypingIndicator } from "../components/typingIndicator.js";
import {
  gMessages,
  scrollEl,
  setGlobalMessages,
  typing,
  userId,
  username,
} from "../state.js";
import { formatDate } from "../utils/formatDate.js";
import { throttle } from "../utils/throttle.js";
import { router } from "../app.js";
export function ChatPage({ params }) {
  let messages = createSignal([]);
  let message = createSignal("");
  let lastMessageId = null;
  let isDone = createSignal(false);
  let throttledLoadMessages = throttle(loadMessages, 300);
  setGlobalMessages(messages, +params.id);
  let timeoutId = null;
  async function loadMessages(messageId) {
    if (isDone.value) return;
    try {
      let data = (await fetchMessages(params.id, messageId)) || [];
      data = data.reverse();
      if (data.length === 0) {
        isDone.value = true;
        return;
      }
      data = data.map((msg) => ({
        ...msg,
        id: msg.msg_id,
      }));
      lastMessageId = data.at(0)?.msg_id;
      const oldTop = scrollEl.el.scrollHeight;
      if (!lastMessageId) return;
      const oldData = [...messages.value];
      messages.value = [...data, ...oldData];
      if (!messageId)
        scrollEl.el.scrollTo({
          top: scrollEl.el.scrollHeight,
        });
      else
        scrollEl.el.scrollTo({
          top: scrollEl.el.scrollHeight - oldTop,
        });
      console.log("yes");
    } catch (error) {
      console.log(error);
      router.navigate(
        `/error?status${error.data.status}&error=${error.data.message}`
      );
    }
  }
  let throttled = throttle(emitTyping, 1000);
  function onSubmit(e) {
    e.preventDefault();
    const data = message.value;
    message.value = "";
    ws.emit("message", {
      receiver: +params.id,
      message: data,
    });
  }
  loadMessages();
  function onInput(e) {
    message.value = e.target.value;
    throttled();
  }
  function emitTyping() {
    ws.emit("typing", {
      receiver: +params.id,
    });
  }
  function onScroll(e) {
    if (e.currentTarget.scrollTop == 0) {
      throttledLoadMessages(lastMessageId);
    }
  }
  function onMount(div) {
    setGlobalMessages(messages, +params.id);
    scrollEl.el = div;
    div.addEventListener("scroll", onScroll);
  }
  function onUnmount(div) {
    setGlobalMessages(null, null);
  }
  return h(
    "div",
    {
      class: "container",
    },
    h(
      "div",
      {
        class: "chat-window ",
        onUnmount: onUnmount,
      },
      h(
        "div",
        {
          class: "chat-header",
        },
        h("h2", null, gMessages.username)
      ),
      h(
        "div",
        {
          class: "chat-zone",
        },
        () => {
          if (isDone.value) {
            return h(
              "div",
              {
                class: "chat-done",
                onMount: (node) => {
                  setTimeout(() => {
                    node.remove();
                  }, 1000);
                },
              },
              "No more messages"
            );
          }
          return null;
        },
        h(For, {
          each: messages,
          container: h("div", {
            onMount: onMount,
            class: "chat-body",
          }),
          component: (msg) =>
            h(MessageItem, {
              message: msg,
              chatId: +params.id,
            }),
        }),
        h(
          "form",
          {
            onSubmit: onSubmit,
            class: "chat-footer",
          },
          h(
            "div",
            {
              class: "chat-typing",
            },
            () => {
              if (typing.value.has(+params.id)) {
                if (timeoutId) clearTimeout(timeoutId);
                timeoutId = setTimeout(() => {
                  const typingSet = new Set(typing.value);
                  typingSet.delete(+params.id);
                  typing.value = typingSet;
                }, 1000);
                return h(TypingIndicator, null);
              }
              return null;
            }
          ),
          h(
            "div",
            {
              class: "flex ",
            },
            h("input", {
              class: "input full-width",
              type: "text",
              name: "message",
              value: message,
              onInput: onInput,
              placeholder: "Type a message...",
            }),
            h(
              "button",
              {
                type: "submit",
                class: "primary-btn",
              },
              h("i", {
                class: "fa-solid fa-location-arrow",
              })
            )
          )
        )
      )
    )
  );
}
/**
 {
    "msg_id": 2,
    "sender_id": 1,
    "receiver_id": 2,
    "data": "eazeaz",
    "timestamp": "2025-02-28T18:17:40Z"
}
 */

function MessageItem({ message, chatId }) {
  const classValue =
    message.receiver_id === chatId ? "chat-outgoing" : "chat-incoming";
  return h(
    "div",
    {
      class: classValue,
    },
    message.data,
    " ",
    h(
      "div",
      {
        class: "time",
      },
      formatDate(message.timestamp)
    )
  );
}
