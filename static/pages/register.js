import { createSignal } from "../core/signal.js";
import { h } from "../core/view.js";
import { register } from "../api/auth.js";
import { Link, router } from "../app.js";
import { wait } from "../utils/wait.js";


export function RegisterPage() {
  const error = createSignal("");
  const success = createSignal("");
  async function handleOnSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    try {
      error.value = "";
      await register(formData);
      success.value = "Registration successful. You can now login.";
      await wait(2000);
      router.navigate("/login");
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
  }, "UM")), h("h2", null, "Create Your Account"), () => {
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
    name: "username",
    autocomplete: "username",
    placeholder: "Nickname"
  }), h("input", {
    class: "input",
    type: "email",
    autocomplete: "username",
    name: "email",
    placeholder: "E-mail"
  }), h("input", {
    class: "input",
    type: "password",
    name: "password",
    placeholder: "Password",
    autocomplete: "current-password"
  }), h("div", {
    class: "row"
  }, h("input", {
    class: "input full-width",
    type: "text",
    name: "firstname",
    placeholder: "First Name"
  }), h("input", {
    class: "input full-width",
    type: "text",
    name: "lastname",
    placeholder: "Last Name"
  })), h("input", {
    class: "input",
    type: "number",
    value: 0,
    name: "age",
    placeholder: "Age"
  }), h("select", {
    class: "input",
    name: "gender"
  }, h("option", {
    value: "male"
  }, "male"), h("option", {
    value: "female"
  }, "female")), h("div", {
    class: "row"
  }, h("input", {
    class: "primary-btn full-width",
    type: "submit",
    value: "Register"
  }), h(Link, {
    to: "/login",
    class: "secondary-btn full-width"
  }, "Login")))));
}