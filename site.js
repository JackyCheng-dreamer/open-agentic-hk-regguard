import { ChatFollow } from "./chat-follow.js";

export class AssistantMount {
  static GREETING = "Ask me to search counterparties, check HKMA 7.75-7.85 LERS compliance policies, or verify a counterparty ID such as HK-LEI-001 or OFF-UNV-909.";

  static async start() {
    const status = document.querySelector("#assistant-status");
    const siteBase = new URL("./", import.meta.url).href;
    try {
      const { boot } = await import("./runtime/index.js");
      const booted = await boot("#agent-app", {
        originUrl: siteBase,
        sandboxWorkerUrl: new URL("runtime/sandbox-worker.js", siteBase).href,
      });
      ChatFollow.start(document.querySelector("#agent-app"));
      const needsKey = !booted.engine.mockLLM && !booted.engine.publisherFundedLLM && (!booted.engine.byokKey || booted.engine.byokKey === "demo");
      status.textContent = needsKey
        ? "Assistant needs your AI provider key. Add it in AI model settings below."
        : "Assistant connected to HK RegGuard.";
      if (!needsKey) {
        const first = document.querySelector("#ns-msgs .ns-msg.bot");
        if (first) first.textContent = AssistantMount.GREETING;
      }
      return booted.engine;
    } catch (err) {
      status.textContent = "The assistant could not load. You can still use the registry directly.";
      console.error("Assistant startup failed", err);
      return null;
    }
  }
}

if (typeof window !== "undefined") {
  await AssistantMount.start();
}
