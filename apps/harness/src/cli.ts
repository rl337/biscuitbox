#!/usr/bin/env node
import { runHeadlessHarness } from "./index.js";

const report = await runHeadlessHarness();

console.log("BiscuitBox headless harness (Phase 0 scaffold)");
console.log(JSON.stringify(report, null, 2));
console.log(
  "Note: no production skin; temporary UI lives in @biscuitbox/host only.",
);
