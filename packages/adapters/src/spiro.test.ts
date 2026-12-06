import { describe, expect, it } from "vitest";
import { createMockSpiroAdapter } from "./spiro.js";

describe("createMockSpiroAdapter", () => {
  it("is explicitly labelled as a mock", async () => {
    const adapter = createMockSpiroAdapter();
    expect(adapter.isMock).toBe(true);
    const models = await adapter.listModels();
    expect(models[0]?.provenance).toBe("mock");
    expect(models[0]?.displayName).toMatch(/MOCK/i);
  });

  it("streams a labelled mock echo", async () => {
    const adapter = createMockSpiroAdapter();
    const chunks: string[] = [];
    for await (const chunk of adapter.stream({
      requestId: "r1",
      prompt: "hello",
      modelId: "mock-qwen-fixture",
    })) {
      chunks.push(chunk.text);
      expect(chunk.done).toBe(true);
    }
    expect(chunks.join("")).toMatch(/MOCK SPIRO/);
  });
});
