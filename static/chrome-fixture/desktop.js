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
  SkinRegistry,
} from "../svg-skin-pack/loader.js";

const registry = new SkinRegistry();
export const discoverSkins = () => registry.discover();
// Hosts can add their own HTTP catalogue roots without changing loader code.
export function setSkinSearchUrls(urls) {registry.searchUrls = [...urls];packCache.clear();}

const DEFAULT_PACK = "studio-digital";

/** @type {Map<string, Promise<object>>} */
const packCache = new Map();

/** @type {{ window?: object, button?: object, launcher?: object }} */
let instances = {};

/** @type {SVGSVGElement | null} */
let stage = null;

/** Monotonic mount generation — stale overlapping mounts must no-op. */
let mountGeneration = 0;

export { SkinPackError };

export async function loadSkinPack(id = DEFAULT_PACK) {
  if (!packCache.has(id)) {
    const promise = registry.load(id).catch((err) => {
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

function clearPackDefs(svg) {
  for (const defs of [...svg.querySelectorAll("defs[id^='skin-pack-']")]) {
    defs.remove();
  }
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

function resetToggleFlags(svg) {
  // Remount always paints default window size + button normal state.
  svg.dataset.wide = "0";
  svg.dataset.pressed = "0";
}

/**
 * Paint biscuitbox-desktop chrome (window + button + launcher) via Loader JS.
 *
 * Overlapping calls are generation-gated: only the latest mount applies.
 * Prior chrome stays until a newer load succeeds (failed/stale loads do not
 * clear the stage).
 *
 * @param {SVGSVGElement} svg
 * @param {string} packId
 * @returns {Promise<{ pack: object, instances: object } | null>}
 *   `null` when this call was superseded by a newer mount.
 */
export async function mountChrome(svg, packId = DEFAULT_PACK) {
  if (!svg) {
    throw new SkinPackError("mountChrome requires an SVG root");
  }
  stage = svg;
  const generation = ++mountGeneration;

  const pack = await loadSkinPack(packId);
  // Ignore superseded mounts; leave prior chrome until a newer load applies.
  if (generation !== mountGeneration) {
    return null;
  }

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

  // Clear + instantiate synchronously after the await so overlapping mounts
  // cannot stack defs/instances (JS is single-threaded between awaits).
  clearInstances();
  clearPackDefs(svg);
  resetToggleFlags(svg);
  applyTokens(document.documentElement, pack.manifest.tokens);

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
  const toggle = document.getElementById("press-button");
  if (toggle) toggle.disabled = !pack.manifest.states?.chrome?.pressed;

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
    const choices=await discoverSkins();
    packSelect.replaceChildren(...choices.filter(s=>s.profile==='desktop-instruments-v1'||s.profile==='biscuitbox-desktop-v1'||s.profile==='chrome-basic').map(s=>{const option=document.createElement('option');option.value=s.id;option.textContent=s.id;option.selected=s.id===DEFAULT_PACK;return option;}));
    const result = await mountChrome(svg, packSelect.value || DEFAULT_PACK);
    if (!result) return;
    const { pack } = result;
    status.textContent = `Loaded ${pack.manifest.id} (${pack.manifest.profile}) via Loader JS`;
    status.dataset.ok = "1";
  } catch (err) {
    status.textContent = err instanceof Error ? err.message : String(err);
    status.dataset.ok = "0";
    throw err;
  }

  packSelect.addEventListener("change", async () => {
    const requested = packSelect.value;
    try {
      const result = await swapSkin(requested);
      // Ignore stale completions after a newer selection.
      if (!result || packSelect.value !== requested) return;
      const { pack } = result;
      status.textContent = `Swapped to ${pack.manifest.id} (${pack.manifest.profile})`;
      status.dataset.ok = "1";
    } catch (err) {
      if (packSelect.value !== requested) return;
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

