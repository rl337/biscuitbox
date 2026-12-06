/**
 * Desktop voice / transcription adapter surface (Phase 0 stub).
 *
 * Phase 3 will own mic ownership and intent routing. Mocks must stay labelled.
 */

export type VoicePermissionState =
  | "unknown"
  | "prompt"
  | "granted"
  | "denied"
  | "unsupported";

export interface TranscriptionResult {
  readonly text: string;
  readonly isFinal: boolean;
  /** True when this result came from a labelled mock path. */
  readonly isMock: boolean;
}

export interface VoiceAdapter {
  readonly kind: "voice";
  readonly isMock: boolean;
  getPermissionState(): Promise<VoicePermissionState>;
  startListening(): Promise<void>;
  stopListening(): Promise<void>;
  /** Subscribe to transcription events; returns an unsubscribe function. */
  onTranscription(listener: (result: TranscriptionResult) => void): () => void;
}

export function createMockVoiceAdapter(): VoiceAdapter {
  const listeners = new Set<(result: TranscriptionResult) => void>();

  return {
    kind: "voice",
    isMock: true,
    async getPermissionState() {
      return "unsupported";
    },
    async startListening() {
      for (const listener of listeners) {
        listener({
          text: "[MOCK VOICE] Listening is not implemented yet",
          isFinal: true,
          isMock: true,
        });
      }
    },
    async stopListening() {},
    onTranscription(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
