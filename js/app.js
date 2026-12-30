import { RegGuardData } from "./regguard-data.js";

export class RegGuardApp {
  static renderRegistry(items) {
    const ul = document.getElementById("cp-results");
    if (!ul) return;
    ul.replaceChildren();
    if (!items.length) {
      const li = document.createElement("li");
      li.textContent = "No counterparties match that filter.";
      ul.appendChild(li);
      return;
    }
    for (const c of items) {
      const li = document.createElement("li");
      const strong = document.createElement("strong");
      strong.textContent = `${c.id} · ${c.name}`;
      const info = document.createElement("div");
      info.className = "meta";
      info.textContent = `LEI: ${c.lei} · Jurisdiction: ${c.jurisdiction} · Tier: ${c.tier} · Max HK$${c.maxSingleHkd.toLocaleString()}`;
      const note = document.createElement("div");
      note.textContent = c.notes;
      li.append(strong, info, note);
      ul.appendChild(li);
    }
  }

  static start() {
    RegGuardApp.renderRegistry(RegGuardData.COUNTERPARTIES);
    const sForm = document.getElementById("search-form");
    if (sForm) {
      sForm.addEventListener("submit", ev => {
        ev.preventDefault();
        RegGuardApp.renderRegistry(RegGuardData.search({
          jurisdiction: document.getElementById("f-jur").value,
          tier: document.getElementById("f-tier").value,
          query: document.getElementById("f-q").value,
        }));
      });
    }
    const vForm = document.getElementById("verify-form");
    if (vForm) {
      vForm.addEventListener("submit", ev => {
        ev.preventDefault();
        const res = RegGuardData.verify(document.getElementById("v-code").value);
        const out = document.getElementById("verify-out");
        out.classList.toggle("error", !res.ok || !res.settlementAllowed);
        out.textContent = res.ok
          ? `${res.counterparty.id} (${res.counterparty.name}): ${res.counterparty.tier} — settlementAllowed=${res.settlementAllowed}`
          : res.reason;
      });
    }
  }
}

if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", RegGuardApp.start);
}
