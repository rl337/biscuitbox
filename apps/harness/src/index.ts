import { createMockSpiroAdapter } from "@biscuitbox/adapters";
import {
  CHATBOT_BISCUIT_ID,
  createChatbotBiscuit,
} from "@biscuitbox/chatbot";
import { BiscuitRegistry } from "@biscuitbox/sdk";

export interface HarnessReport {
  readonly biscuits: readonly string[];
  readonly spiroIsMock: boolean;
  readonly chatbotMountedHeadless: boolean;
}

/**
 * Headless scaffold check: registry + mock adapters without a browser DOM.
 */
export async function runHeadlessHarness(): Promise<HarnessReport> {
  const registry = new BiscuitRegistry();
  const spiro = createMockSpiroAdapter();
  registry.register(() => createChatbotBiscuit({ spiro }));

  const chatbot = registry.create(CHATBOT_BISCUIT_ID);
  await chatbot.mount({ biscuitId: CHATBOT_BISCUIT_ID });
  await chatbot.unmount();

  return {
    biscuits: registry.list().map((manifest) => manifest.id),
    spiroIsMock: spiro.isMock,
    chatbotMountedHeadless: true,
  };
}
