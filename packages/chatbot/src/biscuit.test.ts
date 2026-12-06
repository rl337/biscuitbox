import { describe, expect, it } from "vitest";
import { createMockSpiroAdapter } from "@biscuitbox/adapters";
import {
  CHATBOT_BISCUIT_ID,
  chatbotManifest,
  createChatbotBiscuit,
} from "./biscuit.js";

describe("createChatbotBiscuit", () => {
  it("exposes the stable chatbot id", () => {
    const biscuit = createChatbotBiscuit({
      spiro: createMockSpiroAdapter(),
    });
    expect(biscuit.manifest.id).toBe(CHATBOT_BISCUIT_ID);
    expect(biscuit.manifest).toEqual(chatbotManifest);
  });

  it("mounts without a DOM target (headless)", async () => {
    const biscuit = createChatbotBiscuit({
      spiro: createMockSpiroAdapter(),
    });
    await biscuit.mount({ biscuitId: CHATBOT_BISCUIT_ID });
    biscuit.unmount();
  });
});
