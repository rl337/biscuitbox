import type { Biscuit, BiscuitFactory, BiscuitId, BiscuitManifest } from "./types.js";

export class BiscuitRegistry {
  private readonly factories = new Map<BiscuitId, BiscuitFactory>();

  register(factory: BiscuitFactory): void {
    const biscuit = factory();
    const { id } = biscuit.manifest;
    if (this.factories.has(id)) {
      throw new Error(`Biscuit already registered: ${id}`);
    }
    this.factories.set(id, factory);
  }

  has(id: BiscuitId): boolean {
    return this.factories.has(id);
  }

  list(): readonly BiscuitManifest[] {
    return [...this.factories.values()].map((factory) => factory().manifest);
  }

  create(id: BiscuitId): Biscuit {
    const factory = this.factories.get(id);
    if (!factory) {
      throw new Error(`Unknown biscuit: ${id}`);
    }
    return factory();
  }
}
