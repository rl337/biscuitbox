# BiscuitBox

A browser-native, voice-driven application environment for interacting with work while it is happening.

BiscuitBox is an OS-style application host. Its applications are called **Biscuits**. The initial motivation is local multimodal AI creation, but the host and command buses must be useful for non-AI applications too.

## Product vision

Most applications make people submit a request, wait, and then interact again. BiscuitBox should allow people to continue directing work while it executes. A microphone button enables a live voice control channel: spoken instructions are transcribed, interpreted, and dispatched or queued while existing work continues. Typed and graphical controls use the same command interfaces.

The activity window is front and center, not a spinner or an incidental progress bar. It shows what was understood, what is queued, what is executing, meaningful intermediate results, failures and estimated remaining time in seconds when an estimate is available. Long operations are acceptable; an unresponsive or opaque experience is not. Never invent precise progress estimates.

## Architectural boundaries

- **BiscuitBox Desktop:** OS-style launcher, optional windowed desktop, application registration and lifecycle, system-level command bus, microphone ownership, speech/intent routing, cross-application commands and shared session coordination.
- **Biscuits:** Independently registered applications, each with its own UI, state, command vocabulary, command bus, task queue and activity events. A Biscuit may eventually run standalone in its own host. Applications should not depend on desktop window layout.
- **Spiro:** Separate inference engine, not part of BiscuitBox. Handles model execution, hardware and memory management, model lifecycle and structured inference events. BiscuitBox consumes its API; it owns human interaction, workflow semantics and presentation. Do not implement a second inference engine here.

Desktop commands (open an app), app commands (change a prompt), and cross-app commands (send an image to another app) are distinct. Route by explicit target or well-defined active-app context; surface ambiguity instead of silently dispatching to the wrong app.

## Upstream UI blocker: Unchartable SVG Skin Pack

The production desktop and Biscuit UI depend on a concrete, agreed SVG Skin Pack specification from [Unchartable issue #12](https://github.com/rl337/unchartable/issues/12), coordinated with June. Treat this as a blocking dependency for implementing and accepting the skinned UI, not an optional cosmetic enhancement.

Consume portable, declarative skin assets in equivalent ZIP archive and unpacked-directory forms, including HTTP-hosted directories. Use the agreed manifest, named SVG symbols, fit/nine-slice semantics, tokens, states, content insets and fallback rules. Do not invent a separate BiscuitBox skin format or duplicate Unchartable artwork. The host owns layout, interaction, accessibility and application behavior; the skin owns appearance.

Before committing to the production UI, obtain the concrete versioned specification and a conforming reference pack covering the BiscuitBox desktop and first chatbot profile. Validate browser consumption, resizing, independent window states, streaming activity presentation and skin swapping. Coordinate any missing capabilities upstream. The full June requirements document was not accessible during the initial review; resolve that contract before freezing integration details.

The command buses, session coordination, model acquisition, Spiro adapter, and headless or explicitly temporary test harnesses can proceed independently. Temporary test UI is not the production skin implementation and must not introduce a competing skin contract.

## Duplex interaction

Keep the main UI thread responsive. Use asynchronous workers and message passing for expensive processing. The command channel must remain available while work is running, including when inference is slow.

Commands should carry IDs, targets, structured arguments, timestamps and correlation IDs. Define typed lifecycle events for acceptance, queueing, start, progress, intermediate output, completion, failure and cancellation. Track dependencies and ordering; allow queued work to be inspected, amended or cancelled. High-priority stop requests should bypass ordinary queued work. Running inference may only be interruptible at supported safe points; acknowledge requests promptly and report the actual state. Do not assume arbitrary mid-inference mutation or preemption is possible.

Voice is a desktop-level service, enabled explicitly with visible recording state and permission handling. Local speech recognition and lightweight intent interpretation are intended to coexist with other inference work where hardware permits. Distinguish conversational speech from executable commands; show the interpreted command and provide correction or confirmation when ambiguous or consequential. Keep text entry as an equivalent control path.

## One session, multiple tabs

V1 supports one logical BiscuitBox session per browser profile and origin, with multiple tabs rendering the same desktop and application state. Opening a second tab should not unexpectedly create a second set of applications, queues, model loads or microphone streams.

Use an authoritative session coordinator and synchronized views. Investigate SharedWorker, BroadcastChannel and Web Locks, with capability detection and a suitable fallback. Worker/GPU support and ownership must be tested rather than assumed. Coordinate microphone ownership, command deduplication and execution ownership. Closing one view should not interrupt work when another remains, where supported; explicitly handle owner loss and recovery. Persist recoverable state and reconcile unfinished work without pretending browser execution survives all tabs closing.

Independent concurrent desktops, cross-origin synchronization and cross-device synchronization are deferred.

## Local multimodal inference

The intended experience is a web page capable of ComfyUI-like creative workflows without a separate inference server or mandatory native installation. Images, audio and video are first-class; LLMs are supporting tools rather than the center of the product.

Target relatively small models around 2B parameters as a starting point, not a hard limit. Actual peak memory, activations, auxiliary models and hardware capabilities matter more than parameter counts. User experience takes priority over raw inference speed.

Use Spiro's browser runtime as it becomes available, with WebAssembly and WebGPU where supported. Plan for CPU fallback and explicit unsupported-capability states. 

### Spiro adapter and model acquisition

BiscuitBox's Spiro integration owns Hugging Face authentication and model acquisition, including user-authorized local files. Spiro consumes cached model artifacts through a storage interface; it should not need Hugging Face credentials or implement provider-specific login flows.

- **Anonymous downloads:** Public, ungated models must work without an account or login. Download model files directly using HTTPS streaming chunks, with HTTP Range requests for resumable downloads where supported. Do not attach credentials to anonymous requests.
- **Authorized downloads:** For private or gated models requiring authorization, the adapter initiates Hugging Face OAuth with the necessary least-privilege scopes, obtains the user's authorization, and performs authenticated downloads of artifacts the user is entitled to access. Handle gated access approval, token expiry and denied access explicitly. Never attempt to bypass access controls.
- Both network paths use the same chunked download pipeline, persistent cache, integrity checks, progress events, cancellation and retry behavior. Pin model revisions and validate range responses before resuming; fall back to streaming a full response when byte ranges are unavailable. Verify OAuth scopes, CORS, redirects and browser compatibility during implementation. Keep credentials out of logs, unrelated Biscuits and Spiro; avoid forwarding authorization headers to untrusted redirect targets.
- Coordinate downloads across tabs so the same artifact is not downloaded multiple times. Report bytes transferred, total size when known, throughput and estimated time remaining to the activity window. Pass complete, verified artifacts to Spiro for model loading. Authentication must not be a prerequisite for launching BiscuitBox or using anonymous models.

### Local model import and reuse

A user must also be able to select an existing model on their device without signing in to Hugging Face or downloading another copy. The Chatbot Biscuit should expose a local-file option alongside network model acquisition. BiscuitBox owns the browser file-access adapter; Spiro receives a readable artifact or storage abstraction, not an unrestricted native filesystem path.

- Baseline: use a user-initiated browser file picker (File API) to select supported model files, including multiple files for sharded models and associated configuration/tokenizer assets where required. Read incrementally using Blob streams or slices; do not buffer an entire multi-gigabyte file in JavaScript memory.
- Where supported, offer the File System Access API for user-authorized file and directory handles, allowing existing model folders to be reused without unnecessary copying. Feature-detect these APIs and gracefully fall back to ordinary file selection. Never assume a browser can enumerate arbitrary directories, access a path supplied as text, or retain permission across sessions.
- Allow users to optionally import selected files into the origin-private persistent cache for convenient reuse. Clearly distinguish referenced local files from copied cached artifacts, show expected disk usage, and avoid duplicate copies when possible. If a saved handle loses permission or a selected file disappears or changes, request reselection and report the actual state. Do not modify or delete user-owned source files.
- Validate model format, required companion files, compatibility with the available Spiro backend and integrity where verifiable; record provenance as local rather than claiming a Hugging Face revision without evidence. Local access does not override model licensing or provider access controls. No upload or remote inference is implied.
- Test local model loading, missing or invalid files, cancellation, permission denial/revocation, fallback file selection, and reuse across tabs. A user can load a supported local model and chat without Hugging Face credentials; after the app and runtime are available, this route should not require network access for inference.

Model files should be cached persistently on the user's disk through browser-mediated storage, preferably OPFS, with optional user-authorized directory access where supported. Account for quotas, eviction, interrupted downloads and integrity verification. Stream large downloads rather than buffering the entire model in RAM. Native filesystem access is not assumed. Spiro manages loading, unloading and hardware allocation independently from whether a model is cached on disk. BiscuitBox presents the associated status and failures.

Local-first does not mean zero network use: authentication and initial model downloads may require connectivity. Do not silently fall back to remote inference.

## Personas and user stories

Use the [shared persona catalogue and initial acceptance stories](docs/personas.md). Preserve cross-project identities and stable IDs; define BiscuitBox-specific roles without inventing contradictory biographies. Expand the named stories into implementation and validation records as the prototype develops.

## Shared model residency and inference batching

Multiple Biscuits in one logical desktop should be able to use the same loaded model simultaneously without duplicating its weights. The shared BiscuitBox Spiro adapter coordinates model acquisition and submits independent inference requests to a common runtime; Spiro owns resident model handles, scheduling, memory budgets and actual batching.

- Identify compatible resident models by verified artifact identity/revision, quantization, backend/device and execution configuration, rather than display name or Biscuit identity. Reuse the same resident weights across Biscuits and tabs where compatible. Keep per-request/session state (including conversation history, KV caches, sampling settings, random seeds and outputs) isolated; sharing weights does not mean sharing context.
- Allow multiple independent requests for a resident model to be outstanding concurrently. Where Spiro supports compatible batching, coalesce them into a batch or use continuous batching for token generation. Route streamed outputs, progress, errors and cancellation to the originating Biscuit, session and command ID. Different shapes, modalities or runtime configurations may require separate batches or serial execution.
- Use a bounded scheduling delay, fairness across Biscuits and memory-aware admission control. Do not hold an interactive request indefinitely waiting for a batch to fill. Prefer responsiveness over throughput; use unbatched execution if batching is unavailable, incompatible or would exceed resource budgets. Cancel one request without cancelling unrelated requests where supported.
- Reference-count active model users and in-flight work; do not unload weights while another Biscuit needs them. Allow Spiro to retain idle weights within its resource budget and evict them safely under pressure. Report shared residency and queue/batch activity through structured events without exposing other Biscuits' private inputs.
- Prototype with two independent chatbot Biscuit instances using one model. Verify a single resident weight allocation (using runtime instrumentation, not merely one cached download), independent contexts and correctly routed outputs, cancellation isolation, fairness and safe release. Measure batching latency and memory overhead against serial reuse. If the browser backend lacks batching or shared residency, report that limitation explicitly and record the needed Spiro API capability; do not implement a competing inference scheduler inside BiscuitBox.

## First Biscuit: Chatbot

The first real application is a simple local chatbot. Use the existing [Spiro browser chatbot (`web/qwen`)](https://github.com/rl337/spiro/tree/main/web/qwen) as the primary implementation reference, with its [README and validation instructions](https://github.com/rl337/spiro/blob/main/web/qwen/README.md). The [native text completion story](https://github.com/rl337/spiro/blob/main/docs/stories/010-llm-text-completions.md) is secondary background. Keep the initial application text-to-text; image, audio and video creation are later Biscuits.

- Provide a conversation view, text composer, send/stop controls, model selection and a visible activity window. Own conversation history in the Biscuit and use Spiro's supported session/completion interface through the adapter.
- Start with a supported small public model (approximately 2B parameters or smaller). Demonstrate anonymous acquisition, local-file selection, cached reuse, loading, streaming output where the runtime supports it, cancellation and explicit errors. Start by reproducing the existing browser demo with its tested Qwen3 0.6B Q8_0 fixture before extending acquisition and session management. The reference also reports a manual text-chat check with Qwen3-VL-2B-Instruct Q4_K_M.
- While a response is generating, the composer and command bus remain responsive. Permit users to queue a follow-up or stop generation; do not silently mutate the active prompt. Serialize dependent chat turns and associate each response with its originating command.
- Mirror the conversation, activity and queue across same-origin tabs without duplicate inference. Voice control can use the shared desktop service when ready; it is not required for the initial text-only vertical slice.
- Alice owns the simple first-use experience, Wayne the demonstrable local inference lifecycle, and Fangore the integration contract. Use BB-001, BB-002, BB-003, BB-006, BB-009 and BB-010 as starting acceptance stories.

### Existing browser baseline versus new work

Spiro's browser demo already uses the browser File API, pinned `@wllama/wllama@4.0.0` and llama.cpp WASM on CPU, with local GGUF selection, streaming replies, reset retaining the loaded model, unload and offline chat after loading. Chromium is the validated browser; ordinary static hosting uses one CPU thread and cross-origin-isolated hosting can use four. WebGPU is explicitly unsupported in this demo. This executor is separate from Spiro's Rust ONNX/WASM path. Its existing Playwright tests and opt-in real-model fixture are useful starting points.

The demo has one active conversation, replays history with `cache_prompt: false`, limits history, does not persist model files or transcripts, and does not expose split-file selection. Do not interpret reset with retained weights as proof of concurrent isolated contexts, persistent KV-cache reuse or batching. BiscuitBox must extend the baseline with its shared adapter, download/authentication and cache services, independent Biscuit sessions, command buses, responsive activity view and multi-tab coordination. First prove two independent chats sharing one resident model with serial reuse if necessary; then demonstrate real concurrent or batched inference through Spiro with instrumentation. Record missing runtime capabilities upstream rather than duplicating inference scheduling in BiscuitBox. The draft social post remains an optional visual reference, not a prerequisite.

## First prototype

The first milestone is to prove the interaction paradigm, not to recreate all of ComfyUI.

1. Build a browser desktop with an application launcher, the Chatbot Biscuit as the first application, and a prominent live activity window.
2. Define the desktop and application command bus contracts and an asynchronous execution adapter.
3. Implement a deterministic simulated long-running task that emits progress and intermediate results, supports cancellation, and leaves the UI responsive.
4. Add typed commands and a microphone-driven transcription/intent adapter. Use a clearly labelled mock where real local models or Spiro interfaces are unavailable; do not present mocks as real inference.
5. Implement the single-session, multi-tab architecture and verify command deduplication, state mirroring, ownership and tab closure behavior.
6. Integrate one small real local chat model through Spiro when its browser API permits. Expand to multimodal workflows only after the chatbot interaction contract is demonstrated.

### Acceptance criteria

- A long-running operation does not freeze the interface or prevent new commands.
- Users can see accepted, queued and running work, inspect intermediate results, and cancel supported operations.
- Voice and typed commands share the same routing semantics.
- Two same-origin tabs show the same application state and queue; one command executes once.
- A second tab does not independently start microphone capture or load duplicate models.
- Public, ungated model acquisition works without login; protected model acquisition requires explicit authorization. Both paths stream chunks to persistent storage, support cancellation and report download progress; test range resumption and fallback using controlled fixtures.
- Errors, unsupported browser features and uncertain estimates are visible and understandable.
- Unit and browser integration tests cover routing, lifecycle transitions, ordering, cancellation, multi-tab behavior and recovery.
- Document how to run the prototype and distinguish implemented capabilities from planned ones.

## Implementation guidance

Choose the browser framework and tooling after inspecting Spiro's available interfaces and relevant browser constraints. Keep the UI, session coordinator, command protocol, application SDK, voice adapters and inference adapters modular. Avoid coupling the command bus to any model provider or one particular UI framework. Start with explicit interfaces and tests; prefer a small working vertical slice over a large speculative framework.

Phase 0 scaffolding (pnpm monorepo, Vite + TypeScript host, SDK/adapters/chatbot packages, CI, and a labelled temporary UI) lives in-tree. See [docs/development.md](docs/development.md) for how to run it. The temporary host UI is not a production skin and must not invent a competing skin contract.
