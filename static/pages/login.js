import { createSignal, h } from "../core/index.js";
import { batch } from "../core/signal.js";
import { auth } from "../api/auth.js";
import getUsers from "../api/user.js";
import { ws } from "../api/ws.js";
import { Link, router } from "../app.js";
import { isAuth, userId, username, users } from "../state.js";
import { initUsers } from "../utils/users.js";
import { wait } from "../utils/wait.js";

// async function auth(formData) {
//   const response = await fetchJson("api/login", {
//     method: "POST",
//     body: JSON.stringify(Object.fromEntries(formData)),
//   });
//   const data = response.data;
//   return data;
// }

function setLoginData(data) {
  localStorage.setItem("authToken", data.session_id);
  localStorage.setItem("username", data.username);
  localStorage.setItem("userId", data.user_id);
  isAuth.value = true;
}
export function LoginPage() {
  const error = createSignal("");
  const success = createSignal("");
  async function handleOnSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    try {
      error.value = "";
      const data = await auth(formData);
      setLoginData(data.data);
      const usersData = await getUsers();
      batch(() => {
        success.value = "Login successful. Redirecting...";
        username.value = data.data.username;
        userId.value = data.data.user_id;
        if (users.value.length === 0) users.value = initUsers(usersData, data.data.username);
        ws.connect(data.data.session_id);
      });
      router.navigate("/");
    } catch (err) {
      error.value = err.data.message;
    }
  }
  return h("div", {
    class: "auth-container"
  }, h("div", {
    class: "auth-card"
  }, h("div", {
    class: "logo"
  }, h("span", {
    class: "storked"
  }, "FOR"), h("span", {
    class: "filled"
  }, "UM")), h("h2", null, "Log In to Your Account"), () => {
    if (error.value != "") {
      return h("div", {
        class: "error"
      }, error);
    } else if (success.value != "") {
      return h("div", {
        class: "success"
      }, success);
    }
    return null;
  }, h("form", {
    onSubmit: handleOnSubmit,
    action: "",
    method: "post"
  }, h("input", {
    class: "input",
    type: "text",
    autocomplete: "username",
    name: "username",
    placeholder: "E-mail or Nickname"
  }), h("input", {
    class: "input",
    type: "password",
    name: "password",
    autocomplete: "current-password",
    placeholder: "Password"
  }), h("div", {
    class: "row"
  }, h("input", {
    class: "primary-btn full-width",
    type: "submit",
    value: "Login"
  }), h(Link, {
    to: "/register",
    class: "secondary-btn full-width"
  }, "Register")))));
}