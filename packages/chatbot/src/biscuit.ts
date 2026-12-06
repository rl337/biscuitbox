import type { SpiroAdapter } from "@biscuitbox/adapters";
import type { Biscuit, BiscuitContext, BiscuitManifest } from "@biscuitbox/sdk";

export const CHATBOT_BISCUIT_ID = "chatbot" as const;

export const chatbotManifest: BiscuitManifest = {
  id: CHATBOT_BISCUIT_ID,
  displayName: "Chatbot",
  version: "0.0.0",
  description:
    "First Biscuit placeholder. Temporary UI only — not a production skin.",
};

export interface ChatbotBiscuitOptions {
  readonly spiro: SpiroAdapter;
}

/**
 * Minimal Chatbot biscuit for Phase 0 scaffolding.
 * Mounts a clearly temporary DOM shell when a mount element is provided.
 */
export function createChatbotBiscuit(options: ChatbotBiscuitOptions): Biscuit {
  let mounted: HTMLElement | undefined;

  return {
    manifest: chatbotManifest,
    async mount(context: BiscuitContext) {
      if (!context.mountElement) {
        return;
      }

      const root = document.createElement("section");
      root.className = "bb-temp-biscuit";
      root.dataset.tempUi = "true";
      root.dataset.biscuitId = chatbotManifest.id;

      const title = document.createElement("h2");
      title.textContent = "Chatbot (temporary shell)";

      const note = document.createElement("p");
      note.className = "bb-temp-note";
      note.textContent =
        "TEMPORARY TEST UI — not a BiscuitBox skin. No skin contract is implied. Real Chatbot UI waits on the Unchartable SVG Skin Pack.";

      const modelNote = document.createElement("p");
      const models = await options.spiro.listModels();
      const first = models[0];
      modelNote.textContent = options.spiro.isMock
        ? `Inference adapter: labelled MOCK (${first?.displayName ?? "none"}).`
        : `Inference adapter ready (${first?.displayName ?? "none"}).`;

      root.append(title, note, modelNote);
      context.mountElement.replaceChildren(root);
      mounted = root;
    },
    unmount() {
      mounted?.remove();
      mounted = undefined;
    },
  };
}
