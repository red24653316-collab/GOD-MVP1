import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./starfield.css";

const el = document.getElementById("root");
el ? createRoot(el).render(<App />) : (document.body.innerHTML = "<pre>#root not found</pre>");
