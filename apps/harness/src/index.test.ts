import { describe, expect, it } from "vitest";
import { runHeadlessHarness } from "./index.js";

describe("runHeadlessHarness", () => {
  it("boots registry and mock spiro without a DOM", async () => {
    const report = await runHeadlessHarness();
    expect(report.biscuits).toContain("chatbot");
    expect(report.spiroIsMock).toBe(true);
    expect(report.chatbotMountedHeadless).toBe(true);
  });
});
