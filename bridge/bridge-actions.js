import { RegGuardData } from "../js/regguard-data.js";

class BridgeActions {
  static CALLERS = ["*"];

  static registerActions(actions) {
    actions.register({
      name: "get_regguard_state",
      description: "Public read of HK RegGuard registry summary, valid demo IDs, and compliance thresholds.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.CALLERS,
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: async () => ({
        ok: true,
        count: RegGuardData.COUNTERPARTIES.length,
        validIds: RegGuardData.COUNTERPARTIES.map(c => c.id),
        policies: RegGuardData.POLICIES,
      }),
    });
    actions.register({
      name: "get_compliance_policies",
      description: "Public read of HKMA 7.75-7.85 LERS band thresholds, dual-control limits, and compliance policy notes.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.CALLERS,
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: async () => ({ ok: true, ...RegGuardData.POLICIES }),
    });
    actions.register({
      name: "search_counterparties",
      description: "Public read search over HK RegGuard counterparty LEI records.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.CALLERS,
      inputSchema: {
        type: "object",
        properties: {
          jurisdiction: { type: "string", enum: ["", "HK", "SG", "UNKNOWN"] },
          tier: { type: "string", enum: ["", "VERIFIED_LOW_RISK", "ENHANCED_DUE_DILIGENCE", "BLOCKED_HIGH_RISK"] },
          query: { type: "string", maxLength: 80 }
        },
        additionalProperties: false
      },
      execute: async (args) => {
        const items = RegGuardData.search(args || {});
        return { ok: true, count: items.length, counterparties: items };
      },
    });
    actions.register({
      name: "verify_counterparty_code",
      description: "Public read verification of counterparty risk tier, max HKD cap, and allowed rails.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.CALLERS,
      inputSchema: {
        type: "object",
        properties: {
          code: { type: "string", minLength: 3, maxLength: 40 }
        },
        required: ["code"],
        additionalProperties: false
      },
      execute: async (args) => RegGuardData.verify(args.code),
    });
  }
}

export const registerActions = BridgeActions.registerActions;
