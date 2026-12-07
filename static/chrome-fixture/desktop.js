/**
 * BiscuitBox chrome fixture — Unchartable SVG Skin Pack v1 Loader JS only.
 *
 * Packs: /static/skins/<id>/ (schema svg-skin-pack/v1)
 * Loader: /static/svg-skin-pack/loader.js (vendored from Unchartable)
 * Normative SoT: Unchartable docs/requirements/svg-skin-pack.md (SKIN-*)
 *
 * Host owns layout / interaction; the pack owns appearance. No private format.
 */

import {
  SkinPackError,
  createInstance,
  loadPack,
} from "../svg-skin-pack/loader.js";

const PACK_BASES = {
  "biscuitbox-desktop": "../skins/biscuitbox-desktop/",
  aqua: "../skins/aqua/",
  neutral: "../skins/neutral/",
};

const DEFAULT_PACK = "biscuitbox-desktop";

/** @type {Map<string, Promise<object>>} */
const packCache = new Map();

/** @type {{ window?: object, button?: object, launcher?: object }} */
let instances = {};

/** @type {SVGSVGElement | null} */
let stage = null;

export { SkinPackError };

export function packBase(id = DEFAULT_PACK) {
  const base = PACK_BASES[id];
  if (!base) {
    throw new SkinPackError(`Unknown pack id: ${id}`);
  }
  return base;
}

export async function loadSkinPack(id = DEFAULT_PACK) {
  if (!packCache.has(id)) {
    const promise = loadPack(packBase(id)).catch((err) => {
      packCache.delete(id);
      throw err;
    });
    packCache.set(id, promise);
  }
  return packCache.get(id);
}

function clearInstances() {
  for (const key of Object.keys(instances)) {
    const inst = instances[key];
    if (inst && typeof inst.dispose === "function") {
      inst.dispose();
    }
  }
  instances = {};
}

function applyTokens(root, tokens) {
  if (!root || !tokens) return;
  const style = root.style;
  style.setProperty("--bb-surface", tokens.surface);
  style.setProperty("--bb-ink", tokens.ink);
  style.setProperty("--bb-accent", tokens.accent);
  style.setProperty("--bb-selected", tokens.selected);
  style.setProperty("--bb-edge-idle", tokens.edge_idle);
  style.setProperty("--bb-edge-live", tokens.edge_live);
}

/**
 * Paint biscuitbox-desktop chrome (window + button + launcher) via Loader JS.
 * @param {SVGSVGElement} svg
 * @param {string} packId
 */
export async function mountChrome(svg, packId = DEFAULT_PACK) {
  if (!svg) {
    throw new SkinPackError("mountChrome requires an SVG root");
  }
  stage = svg;
  clearInstances();
  // Drop prior pack defs so a swap does not accumulate duplicate symbol ids.
  for (const defs of [...svg.querySelectorAll("defs[id^='skin-pack-']")]) {
    defs.remove();
  }

  const pack = await loadSkinPack(packId);
  applyTokens(document.documentElement, pack.manifest.tokens);

  const chrome = pack.manifest.families?.chrome || {};
  if (!chrome.window || !chrome.button) {
    throw new SkinPackError(
      `Pack ${packId} must provide chrome.window and chrome.button`,
    );
  }
  const profile = pack.manifest.profile || "";
  if (profile === "biscuitbox-desktop-v1" && !chrome.launcher) {
    throw new SkinPackError(
      `Profile biscuitbox-desktop-v1 requires chrome.launcher (pack ${packId})`,
    );
  }

  const win = createInstance(svg, pack, "chrome", "window", {
    width: 480,
    height: 300,
  });
  win.element.setAttribute("transform", "translate(40 36)");
  instances.window = win;

  const btn = createInstance(svg, pack, "chrome", "button", {
    width: 140,
    height: 36,
  });
  btn.element.setAttribute("transform", "translate(72 280)");
  instances.button = btn;

  // Launcher is required for biscuitbox-desktop-v1; optional on chrome-basic swaps.
  if (chrome.launcher) {
    const launcher = createInstance(svg, pack, "chrome", "launcher", {
      width: 64,
      height: 64,
    });
    launcher.element.setAttribute("transform", "translate(40 360)");
    instances.launcher = launcher;
  }

  svg.dataset.skinPack = pack.manifest.id;
  svg.dataset.skinProfile = profile;
  svg.dataset.skinContract = "svg-skin-pack/v1";
  return { pack, instances };
}

export async function swapSkin(packId) {
  if (!stage) {
    throw new SkinPackError("swapSkin called before mountChrome");
  }
  return mountChrome(stage, packId);
}

export function resizeWindow(width, height) {
  if (!instances.window) {
    throw new SkinPackError("No window instance mounted");
  }
  instances.window.resize(width, height);
}

export function setButtonState(state) {
  if (!instances.button) {
    throw new SkinPackError("No button instance mounted");
  }
  instances.button.setState(state);
}

async function boot() {
  const svg = document.getElementById("desktop-stage");
  const status = document.getElementById("status");
  const packSelect = document.getElementById("pack-select");
  const resizeBtn = document.getElementById("resize-window");
  const pressBtn = document.getElementById("press-button");

  if (!svg || !status || !packSelect) return;

  try {
    const { pack } = await mountChrome(svg, packSelect.value || DEFAULT_PACK);
    status.textContent = `Loaded ${pack.manifest.id} (${pack.manifest.profile}) via Loader JS`;
    status.dataset.ok = "1";
  } catch (err) {
    status.textContent = err instanceof Error ? err.message : String(err);
    status.dataset.ok = "0";
    throw err;
  }

  packSelect.addEventListener("change", async () => {
    try {
      const { pack } = await swapSkin(packSelect.value);
      status.textContent = `Swapped to ${pack.manifest.id} (${pack.manifest.profile})`;
      status.dataset.ok = "1";
    } catch (err) {
      status.textContent = err instanceof Error ? err.message : String(err);
      status.dataset.ok = "0";
    }
  });

  resizeBtn?.addEventListener("click", () => {
    const wide = svg.dataset.wide === "1";
    if (wide) {
      resizeWindow(480, 300);
      svg.dataset.wide = "0";
    } else {
      resizeWindow(640, 360);
      svg.dataset.wide = "1";
    }
  });

  pressBtn?.addEventListener("click", () => {
    const pressed = svg.dataset.pressed === "1";
    setButtonState(pressed ? "normal" : "pressed");
    svg.dataset.pressed = pressed ? "0" : "1";
  });
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      void boot();
    });
  } else {
    void boot();
  }
}
