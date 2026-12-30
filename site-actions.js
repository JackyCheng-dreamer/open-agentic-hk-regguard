import { RegGuardData } from "./js/regguard-data.js";
import { RegGuardApp } from "./js/app.js";

class SiteActions {
  static registerActions(actions) {
    actions.register({
      name: "get_regguard_state",
      description: "Read the public counterparty LEI registry summary, supported jurisdictions, corridors, demo note, and link to HK FinMesh settlement portal.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: async () => ({
        ok: true,
        today: new Date().toISOString().slice(0, 10),
        count: RegGuardData.COUNTERPARTIES.length,
        validIds: RegGuardData.COUNTERPARTIES.map(c => c.id),
        policies: RegGuardData.POLICIES,
      }),
    });
    actions.register({
      name: "get_compliance_policies",
      description: "Read HKMA 7.75-7.85 LERS band thresholds, dual-control limits, and public compliance policy notes.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: async () => ({ ok: true, ...RegGuardData.POLICIES }),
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
      description: "Search Hong Kong and APAC counterparties by jurisdiction, risk tier, or query text.",
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {
          jurisdiction: { type: "string", enum: ["", "HK", "SG", "UNKNOWN"], description: "Filter by jurisdiction code." },
          tier: { type: "string", enum: ["", "VERIFIED_LOW_RISK", "ENHANCED_DUE_DILIGENCE", "BLOCKED_HIGH_RISK"], description: "Filter by risk tier." },
          query: { type: "string", maxLength: 80, description: "Optional search string for name, ID, or LEI." }
        },
        additionalProperties: false
      },
      execute: async (args) => {
        const items = RegGuardData.search(args || {});
        RegGuardApp.renderRegistry(items);
        return { ok: true, count: items.length, counterparties: items };
      },
    });
    actions.register({
      name: "verify_counterparty_code",
      description: "Verify whether a counterparty ID or LEI is cleared for settlement, its risk tier, max single HKD cap, and allowed rails.",
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {
          code: { type: "string", minLength: 3, maxLength: 40, description: "Counterparty ID (e.g. HK-LEI-001) or LEI code." }
        },
        required: ["code"],
        additionalProperties: false
      },
      execute: async (args) => RegGuardData.verify(args.code),
    });
  }
}

export const registerActions = SiteActions.registerActions;
