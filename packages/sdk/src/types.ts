/**
 * Core Biscuit registration and host-facing types.
 *
 * Phase 0 scaffolds interfaces only. Command bus lifecycle contracts land in
 * Phase 1 — do not treat these stubs as the production protocol.
 */

export type BiscuitId = string;

export interface BiscuitManifest {
  readonly id: BiscuitId;
  readonly displayName: string;
  readonly version: string;
  readonly description?: string;
}

export interface BiscuitContext {
  readonly biscuitId: BiscuitId;
  /** Host-provided mount target when a temporary UI is present. */
  readonly mountElement?: HTMLElement;
}

export interface Biscuit {
  readonly manifest: BiscuitManifest;
  mount(context: BiscuitContext): void | Promise<void>;
  unmount(): void | Promise<void>;
}

export type BiscuitFactory = () => Biscuit;
