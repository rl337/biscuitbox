import { createDesktopHost } from "./desktop.js";
import "./styles.css";

const app = document.querySelector<HTMLElement>("#app");
if (!app) {
  throw new Error("Missing #app mount point");
}

createDesktopHost(app);
