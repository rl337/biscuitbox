/**
 * Spiro inference adapter surface (Phase 0 stub).
 *
 * Real browser/wllama wiring lands in Phase 5. This interface keeps the host
 * and Chatbot biscuit decoupled from any particular executor.
 */

export type ModelProvenance = "anonymous-download" | "local-file" | "fixture" | "mock";

export interface ModelHandle {
  readonly id: string;
  readonly displayName: string;
  readonly provenance: ModelProvenance;
}

export interface InferenceRequest {
  readonly requestId: string;
  readonly prompt: string;
  readonly modelId: string;
  readonly signal?: AbortSignal;
}

export interface InferenceChunk {
  readonly requestId: string;
  readonly text: string;
  readonly done: boolean;
}

export interface SpiroAdapter {
  readonly kind: "spiro";
  /** True when this adapter is a labelled mock, never real inference. */
  readonly isMock: boolean;
  listModels(): Promise<readonly ModelHandle[]>;
  stream(request: InferenceRequest): AsyncIterable<InferenceChunk>;
}

/**
 * Explicitly labelled mock. Must never be presented as real inference.
 */
export function createMockSpiroAdapter(): SpiroAdapter {
  return {
    kind: "spiro",
    isMock: true,
    async listModels() {
      return [
        {
          id: "mock-qwen-fixture",
          displayName: "MOCK — no real model loaded",
          provenance: "mock",
        },
      ];
    },
    async *stream(request) {
      yield {
        requestId: request.requestId,
        text: `[MOCK SPIRO] Echo: ${request.prompt}`,
        done: true,
      };
    },
  };
}
