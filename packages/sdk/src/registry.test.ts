import { describe, expect, it } from "vitest";
import { BiscuitRegistry } from "./registry.js";
import type { Biscuit } from "./types.js";

function makeBiscuit(id: string): Biscuit {
  return {
    manifest: {
      id,
      displayName: id,
      version: "0.0.0",
    },
    mount() {},
    unmount() {},
  };
}

describe("BiscuitRegistry", () => {
  it("registers and lists biscuits", () => {
    const registry = new BiscuitRegistry();
    registry.register(() => makeBiscuit("demo"));
    expect(registry.has("demo")).toBe(true);
    expect(registry.list()).toEqual([
      { id: "demo", displayName: "demo", version: "0.0.0" },
    ]);
  });

  it("creates independent instances", () => {
    const registry = new BiscuitRegistry();
    registry.register(() => makeBiscuit("demo"));
    const a = registry.create("demo");
    const b = registry.create("demo");
    expect(a).not.toBe(b);
    expect(a.manifest.id).toBe("demo");
  });

  it("rejects duplicate ids", () => {
    const registry = new BiscuitRegistry();
    registry.register(() => makeBiscuit("demo"));
    expect(() => registry.register(() => makeBiscuit("demo"))).toThrow(
      /already registered/,
    );
  });

  it("throws for unknown biscuits", () => {
    const registry = new BiscuitRegistry();
    expect(() => registry.create("missing")).toThrow(/Unknown biscuit/);
  });
});
