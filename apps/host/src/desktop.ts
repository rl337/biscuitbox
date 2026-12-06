import {
  createMockSpiroAdapter,
  createMockVoiceAdapter,
} from "@biscuitbox/adapters";
import {
  CHATBOT_BISCUIT_ID,
  createChatbotBiscuit,
} from "@biscuitbox/chatbot";
import { BiscuitRegistry, type Biscuit } from "@biscuitbox/sdk";
import {
  appendActivityLine,
  renderTempDesktopShell,
  type TempDesktopElements,
} from "./temp-ui.js";

export interface DesktopHost {
  readonly registry: BiscuitRegistry;
  readonly elements: TempDesktopElements;
  openBiscuit(id: string): Promise<void>;
  dispose(): Promise<void>;
}

export function createDesktopHost(root: HTMLElement): DesktopHost {
  const spiro = createMockSpiroAdapter();
  const voice = createMockVoiceAdapter();
  const registry = new BiscuitRegistry();

  registry.register(() => createChatbotBiscuit({ spiro }));

  const elements = renderTempDesktopShell(root);
  let active: Biscuit | undefined;

  for (const manifest of registry.list()) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = manifest.displayName;
    button.dataset.biscuitId = manifest.id;
    button.addEventListener("click", () => {
      void host.openBiscuit(manifest.id);
    });
    elements.launcher.append(button);
  }

  appendActivityLine(
    elements.activity,
    `Adapters ready: spiro mock=${String(spiro.isMock)}, voice mock=${String(voice.isMock)}.`,
  );

  const host: DesktopHost = {
    registry,
    elements,
    async openBiscuit(id: string) {
      if (active) {
        await active.unmount();
        active = undefined;
      }

      const biscuit = registry.create(id);
      active = biscuit;
      await biscuit.mount({
        biscuitId: biscuit.manifest.id,
        mountElement: elements.workspace,
      });

      for (const button of elements.launcher.querySelectorAll("button")) {
        button.setAttribute(
          "aria-pressed",
          button.getAttribute("data-biscuit-id") === id ? "true" : "false",
        );
      }

      appendActivityLine(
        elements.activity,
        `Opened biscuit "${biscuit.manifest.displayName}" (${biscuit.manifest.id}).`,
      );
    },
    async dispose() {
      if (active) {
        await active.unmount();
        active = undefined;
      }
      root.replaceChildren();
    },
  };

  // Auto-open the first biscuit so the scaffold is immediately reviewable.
  void host.openBiscuit(CHATBOT_BISCUIT_ID);

  return host;
}
