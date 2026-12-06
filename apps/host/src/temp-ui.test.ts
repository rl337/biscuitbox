import { describe, expect, it } from "vitest";
import { TEMP_UI_BANNER, renderTempDesktopShell } from "./temp-ui.js";

describe("temporary UI shell", () => {
  it("labels itself as temporary and disclaims skin contracts", () => {
    const root = document.createElement("div");
    const elements = renderTempDesktopShell(root);

    expect(root.textContent).toContain("TEMPORARY TEST UI");
    expect(TEMP_UI_BANNER).toMatch(/not a production skin/i);
    expect(elements.root.dataset.tempUi).toBe("true");
    expect(elements.root.dataset.skinContract).toBe("none");
    expect(root.textContent).toMatch(/Unchartable/i);
  });
});
