export class RegGuardData {
  static COUNTERPARTIES = [
    {
      id: "HK-LEI-001",
      name: "Harbour Cloud Compute Ltd",
      lei: "254900HARB0URHK00018",
      jurisdiction: "HK",
      tier: "VERIFIED_LOW_RISK",
      fpsReady: true,
      maxSingleHkd: 500000,
      corridors: ["FPS_HKD", "CHATS_HKD", "USDC"],
      sanctionsClear: true,
      notes: "Active Hong Kong cloud infrastructure vendor; annual KYB refreshed."
    },
    {
      id: "HK-LEI-002",
      name: "Victoria Trade Logistics Co",
      lei: "254900V1CT0R1AHK0026",
      jurisdiction: "HK",
      tier: "VERIFIED_LOW_RISK",
      fpsReady: true,
      maxSingleHkd: 300000,
      corridors: ["FPS_HKD", "CHATS_HKD", "PYUSD"],
      sanctionsClear: true,
      notes: "Verified freight & customs broker operating across HK/SG corridors."
    },
    {
      id: "SG-LEI-003",
      name: "Meridian APAC Semiconductors Pte",
      lei: "549300MER1D1ANSG0034",
      jurisdiction: "SG",
      tier: "ENHANCED_DUE_DILIGENCE",
      fpsReady: false,
      maxSingleHkd: 250000,
      corridors: ["CHATS_HKD", "USDC", "PYUSD"],
      sanctionsClear: true,
      notes: "Cross-border SG entity; requires dual-custody sign-off above HK$150,000."
    },
    {
      id: "OFF-UNV-909",
      name: "Unverified Offshore Shell 909",
      lei: "UNVERIFIED",
      jurisdiction: "UNKNOWN",
      tier: "BLOCKED_HIGH_RISK",
      fpsReady: false,
      maxSingleHkd: 0,
      corridors: [],
      sanctionsClear: false,
      notes: "Blocked: missing LEI registration and anomalous offshore payout request."
    }
  ];

  static POLICIES = {
    lersBandMin: 7.75,
    lersBandMax: 7.85,
    dualControlThresholdHkd: 150000,
    demoNotice: "Demo registry: synthetic HK counterparty records stored client-side. Never paste real HKID or bank account numbers.",
    contact: "regguard-demo@example.invalid",
    finmeshLink: "https://jackycheng-dreamer.github.io/open-agentic-hk-finmesh/"
  };

  static search({ jurisdiction = "", tier = "", query = "" } = {}) {
    const q = String(query || "").trim().toLowerCase();
    return RegGuardData.COUNTERPARTIES.filter(c => {
      if (jurisdiction && c.jurisdiction !== jurisdiction) return false;
      if (tier && c.tier !== tier) return false;
      if (q && !(c.id.toLowerCase().includes(q) || c.name.toLowerCase().includes(q) || c.lei.toLowerCase().includes(q))) return false;
      return true;
    });
  }

  static verify(code) {
    const norm = String(code || "").trim().toUpperCase();
    if (!norm || norm === "UNVERIFIED") {
      return { ok: false, reason: `No valid counterparty record found for code "${norm}". Valid demo IDs include HK-LEI-001, HK-LEI-002, SG-LEI-003, OFF-UNV-909.` };
    }
    const match = RegGuardData.COUNTERPARTIES.find(c => c.id === norm || (c.lei !== "UNVERIFIED" && c.lei === norm));
    if (!match) {
      return { ok: false, reason: `No counterparty record found for code "${norm}". Valid demo IDs include HK-LEI-001, HK-LEI-002, SG-LEI-003, OFF-UNV-909.` };
    }
    return { ok: true, counterparty: match, settlementAllowed: match.tier !== "BLOCKED_HIGH_RISK" && match.sanctionsClear };
  }
}
