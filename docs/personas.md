# BiscuitBox personas

These fictional acceptance personas reuse existing project identities. A person is not a job title: keep stable identity and established traits across repositories, and describe the role and goals separately for each story. This catalogue proposes a shared cast, not new canonical biographies or a claim that these are researched customers.

| Stable shared ID | Persona | BiscuitBox role | Source |
|---|---|---|---|
| alice | Alice | Everyday first-time user | Wiggle Token / Submediant |
| bob | Bob | Curious learner and remixer | Wiggle Token / Submediant |
| wiggle_mouse | Wiggle Mouse | Original multimedia creator | Wiggle Token / Submediant |
| pete | Pete | Resource-conscious producer | Spiro / Submediant |
| fangore | Fangore | Biscuit and integration developer | MechaHarness / Submediant |
| taloneth | Taloneth | Model evaluator | MechaHarness / Submediant |
| jill | Jill McCormick | News and presentation creator/reviewer | NeoStudio |
| wayne_chung | Wayne Chung | Technical educator and power user | Socials / NeoStudio |

## Alice

Shared identity: Everyday listener who enjoys polished experiences without learning production internals. BiscuitBox adaptation: tries a public creative Biscuit from a link on ordinary hardware. Wants no mandatory account, clear progress in human terms, easy cancellation, and familiar behavior when opening another tab. Success: generates or enjoys an output without knowing what a tensor, model repository or worker is.

## Bob

Shared identity: Curious listener/remixer who learns by exploring and respects source attribution and permissions. BiscuitBox adaptation: iterates on generated media and passes selected outputs between Biscuits. Wants visible intermediate results, editable queued commands, clear source information and explicit handling of ambiguous instructions. Success: can experiment without losing the original work or confusing a derivative with its source.

## Wiggle Mouse

Shared identity: Original producer who owns creative intent and values reproducibility, durable attribution and control of reuse. BiscuitBox adaptation: directs image, music and video work concurrently by voice or text, choosing outputs and revising upcoming stages. Wants recoverable projects, explicit model identity and retained artifacts. Success: produces a coherent multimedia work while remaining in control of the creative decisions. Rights enforcement and royalty settlement are not implied features.

## Pete

Shared identity: Producer concerned with ordinary hardware and schedules; studio engineering is an established Submediant adaptation. BiscuitBox adaptation: runs several creative tasks on a modest machine. Wants honest estimates, understandable resource contention, no duplicate downloads or model loads when opening another tab, and recoverable failures. Success: completes a workflow within available resources without needing to babysit the runtime.

## Fangore

Shared identity: Integration developer who values durable plans, explicit interfaces and enforced contracts. BiscuitBox adaptation: authors a new Biscuit using a documented SDK, command vocabulary, event protocol and inference adapter. Wants isolated application state, deterministic routing, cancellation semantics and a testable host. Success: can add a non-AI or AI Biscuit without changing the desktop or importing private Spiro internals.

## Taloneth

Shared identity: ML engineer and model evaluator who values pinned evidence, qualified validators and honest comparisons. BiscuitBox adaptation: evaluates small public and authorized models on browser hardware. Wants pinned revisions, verified artifacts, observable download and inference stages, meaningful resource measurements and explicit unsupported states. Success: can reproduce comparisons and distinguish simulated tasks, real local execution and failure. No implicit remote inference.

## Jill McCormick

Shared identity: Practical, prepared contemporary journalist and local-news anchor; values clear explanation and separates sourced facts from interpretation. BiscuitBox adaptation: directs and reviews media assets for a presentation without needing to implement the renderer. Wants a readable activity window, unambiguous status, visible previews, and the ability to issue corrections or stop a task while work continues. Success: can review and choose an asset without losing track of its state or mistaking generated output for verified evidence.

## Wayne Chung

Shared identity: Fictional computer-science graduate student and technical lecturer; curious, technically fluent and impatient with unnecessary friction. BiscuitBox adaptation: demonstrates local AI workflows and explores the desktop as a power user. Wants inspectable commands, predictable cross-tab state, explicit errors, and reproducible demonstrations. Success: can explain what the application is doing while it runs and demonstrate voice and typed interaction without hiding important mechanics.

## Initial acceptance stories

These stable story IDs are seeds for the implementation agent. Roles are local to the story; implementation and validation details should be expanded as the prototype evolves.

| ID | Persona | Narrative | Acceptance / validation |
|---|---|---|---|
| BB-001 | Alice | I can open a Biscuit and use a public model without signing in. | Anonymous HTTP streaming; no credentials sent; visible bytes/progress; fixture tests. |
| BB-002 | Alice | I can open another tab without accidentally starting over. | Same logical desktop and queue; no duplicated command execution; browser integration test. |
| BB-003 | Jill | I can see what is happening and issue a correction while work runs. | Live activity, honest ETA when available, responsive controls; simulated long-running operation test. |
| BB-004 | Wiggle Mouse | I can speak new creative directions while a task is executing. | Visible microphone state, transcript and interpreted command; voice and typed inputs converge on same command protocol; test ambiguity and queue ordering. |
| BB-005 | Bob | I can inspect an intermediate result and send a selected artifact to another Biscuit. | Explicit target and artifact identity; preserve source; test handoff and queued amendments. |
| BB-006 | Pete | I can stop work or close one tab without unexpected loss of the other tab's session. | Priority cancellation acknowledgement, actual cancellation state, ownership recovery and surviving view tests. |
| BB-007 | Pete | I can reuse a downloaded model without downloading or loading it twice unnecessarily. | Shared cache coordination, bounded resources and download deduplication; test multi-tab acquisition. |
| BB-008 | Taloneth | I can authorize a protected model and know exactly which revision was acquired. | OAuth only when required; verify revision and integrity; test denied access, expiry, range resumption and fallback; never expose tokens to Spiro. |
| BB-009 | Fangore | I can register an independent Biscuit with its own command bus. | Public registration and typed events; validate invalid targets, isolation, cancellation and non-AI execution. |
| BB-010 | Wayne Chung | I can demonstrate local inference and explain its lifecycle as it happens. | Structured execution events, explicit hardware capability and mock/real distinction; no hidden remote fallback. |

## Cross-project character continuity

Use these names and IDs in new stories rather than inventing another person for an equivalent role. The shared ID is a logical identity key, not a requirement to rename existing source IDs (NeoStudio uses `wayne` for Wayne Chung). Preserve aliases when exchanging metadata.

Jill and Wayne already have NeoStudio character identities. Alice, Bob, Wiggle Mouse, Pete, Fangore and Taloneth are candidates for future character manifestation, not approved productions. Pete's Spiro name originates in 30 Rock; reuse only the project persona's independent production traits, not the television character's likeness, voice or biography. Do not invent ages, surnames, appearances, accents, hometowns, family histories or voice timbres. Those belong in a reviewed common character profile or NeoStudio character bible when approved. Keep character production metadata separate from product-specific story roles and do not automatically activate any characters.

A future shared registry should hold stable IDs, display names, aliases, source provenance, established biography and traits, optional NeoStudio character references and explicit unknowns. Individual repositories should own their role overlays and story acceptance criteria. This document is a local seed; no central registry or cross-repository migration is implied.

## Provenance

- [Submediant personas](https://github.com/rl337/submediant/blob/a408ff2e58f0699758ae088cc6bd42d9f1649d50/docs/personas.md): Alice, Bob, Wiggle Mouse, Pete, Fangore, Taloneth and Jill; upstream Wiggle Token and MechaHarness provenance is inherited from this source.
- [Unchartable personas](https://github.com/rl337/unchartable/blob/767ad2f5ece782b3f62bda4f01aedb9d8ae2804b/docs/stories/personas.md): shared identities including Wayne and Jill.
- [Spiro personas](https://github.com/rl337/spiro/blob/cd6db8096ba2b925f6a981d127f68e298c696cc0/docs/personas.md): Pete's original production role.
- [NeoStudio Wayne character](https://github.com/rl337/neostudio/blob/bd1510303e0233d3d5c10c5f87ef7659e083ea33/characters/wayne.yaml): existing character reference; discovered through repository search.

Other source personas are not imported solely to fill slots. Add a shared persona only if a genuinely distinct need warrants it.
