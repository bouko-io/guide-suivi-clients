// Un appel à Claude (API Messages). Renvoie { ok, texte, modele } ou { ok: false, status, type, message }.
export const MODELE = () => process.env.CLAUDE_MODEL || "claude-sonnet-5-5";
export async function appelerClaude({ system, message, max_tokens = 1500 }) {
  let r;
  try {
    r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": process.env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model: MODELE(), max_tokens, system, messages: [{ role: "user", content: message }] })
    });
  } catch { return { ok: false, status: 502, type: "reseau", message: "Impossible de joindre l'API Claude." }; }
  const d = await r.json().catch(() => null);
  if (!r.ok) { const e = (d && d.error) || {}; return { ok: false, status: r.status >= 500 ? 502 : r.status, type: e.type || "api_claude", message: e.message || "Erreur " + r.status }; }
  if (d.stop_reason === "refusal") return { ok: false, status: 422, type: "refus", message: "Claude a refusé de traiter cette demande." };
  return { ok: true, texte: (d.content || []).filter((b) => b.type === "text").map((b) => b.text).join("").trim(), modele: d.model || MODELE() };
}
