import { describe, expect, it } from "vitest";
import { CHATBOT_BISCUIT_ID } from "@biscuitbox/chatbot";
import { createDesktopHost } from "./desktop.js";

describe("createDesktopHost", () => {
  it("registers the chatbot biscuit and mounts temp UI", async () => {
    const root = document.createElement("div");
    const host = createDesktopHost(root);

    expect(host.registry.has(CHATBOT_BISCUIT_ID)).toBe(true);
    expect(root.textContent).toContain("TEMPORARY TEST UI");

    // Allow the auto-open promise to settle.
    await host.openBiscuit(CHATBOT_BISCUIT_ID);
    expect(host.elements.workspace.textContent).toMatch(/Chatbot/i);
    expect(host.elements.workspace.textContent).toMatch(/TEMPORARY TEST UI/i);
    expect(host.elements.activity.textContent).toMatch(/Opened biscuit/i);

    await host.dispose();
    expect(root.childNodes.length).toBe(0);
  });
});
