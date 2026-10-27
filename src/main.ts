// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Benjamin Benno Falkner

import { mount } from "svelte";
import App from "./App.svelte";
import "@fontsource/poppins/800.css";
import "./index.css";

const app = mount(App, {
  target: document.getElementById("app")!,
});

export default app;
