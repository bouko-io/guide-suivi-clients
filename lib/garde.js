// Qui a le droit d'appeler Claude depuis cette application ? (chaque appel coûte de l'argent)
// - Supabase branché : il faut être connecté. On vérifie le jeton auprès de Supabase, puis, si on le demande, un droit
//   (une fonction SQL qui répond true ou false, ex. « est_cabinet »).
// - Sinon, APP_ACCESS_CODE : le code que l'équipe tape une fois.
// - Ni l'un ni l'autre, mais une clé Claude : on refuse. Sinon, n'importe qui avec l'adresse dépenserait vos crédits.
// - Pas de clé Claude : rien à protéger, la réponse est une démonstration.
export async function garde(req, droit) {
  const non = (status, type, message) => ({ ok: false, status, type, message });
  const url = process.env.SUPABASE_URL, cle = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (url && cle) {
    const jeton = String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");
    if (!jeton) return non(401, "connexion_requise", "Connectez-vous d'abord.");
    const entetes = { apikey: cle, authorization: "Bearer " + jeton };
    try {
      const u = await fetch(url.replace(/\/$/, "") + "/auth/v1/user", { headers: entetes });
      if (!u.ok) return non(401, "connexion_requise", "Votre connexion a expiré : reconnectez-vous.");
      if (droit) {
        const d = await fetch(url.replace(/\/$/, "") + "/rest/v1/rpc/" + droit, { method: "POST", headers: { ...entetes, "content-type": "application/json" }, body: "{}" });
        if (!d.ok || (await d.json()) !== true) return non(403, "interdit", "Votre compte n'a pas accès à cette action.");
      }
      return { ok: true };
    } catch { return non(502, "reseau", "Impossible de vérifier votre connexion."); }
  }
  const code = process.env.APP_ACCESS_CODE;
  if (code) return req.headers["x-code-acces"] === code ? { ok: true } : non(401, "code_requis", "Code d'accès manquant ou incorrect.");
  if (process.env.ANTHROPIC_API_KEY) return non(403, "protection_absente", "La clé Claude est là, mais rien ne la protège : branchez Supabase, ou ajoutez APP_ACCESS_CODE dans Vercel, puis redéployez.");
  return { ok: true };
}
