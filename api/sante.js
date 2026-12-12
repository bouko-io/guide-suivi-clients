// GET /api/sante : ce qui est branché, ce qui manque, et comment le réparer. Ne renvoie jamais une clé.
import { PROJET } from "../lib/projet.js";
const env = (n) => (process.env[n] || "").trim();
async function lire(url, entetes) {
  try { const r = await fetch(url, { headers: entetes, signal: AbortSignal.timeout(8000) }); return { statut: r.status, corps: await r.json().catch(() => null) }; }
  catch { return { statut: 0, corps: null }; }
}
const REDEPLOYER = " Puis Vercel › Deployments › le dernier › « … » › Redeploy.";

export default async function handler(req, res) {
  const points = [], dire = (quoi, etat, detail, faire = "") => points.push({ quoi, etat, detail, faire }); // etat : ok | attente | erreur
  dire("Le site", "ok", "En ligne.");

  const brute = env("SUPABASE_URL"), cle = env("SUPABASE_PUBLISHABLE_KEY"), url = brute.replace(/\/+$/, "");
  if (!brute && !cle) dire("La base Supabase", "attente", "Pas encore branchée : l'application garde ses données dans le navigateur.", "C'est l'étape 4.");
  else if (!brute || !cle) dire("La base Supabase", "erreur", "Il manque " + (brute ? "SUPABASE_PUBLISHABLE_KEY" : "SUPABASE_URL") + ".", "Ajoutez-la dans Vercel › Settings › Environment Variables." + REDEPLOYER);
  else if (!/^https?:\/\/[^/]+$/.test(url)) dire("La base Supabase", "erreur", "SUPABASE_URL n'a pas la bonne forme.", "Elle ressemble à https://xxxx.supabase.co, sans rien après. Corrigez-la dans Vercel." + REDEPLOYER);
  else if (/^sb_secret_/.test(cle) || /service_role/.test(cle)) dire("La base Supabase", "erreur", "La clé mise dans Vercel est la clé SECRÈTE.", "Remplacez-la par la clé publiable (sb_publishable_…), et supprimez la clé secrète dans Supabase › Settings › API Keys." + REDEPLOYER);
  else {
    const h = { apikey: cle }, a = await lire(url + "/auth/v1/settings", h);
    if (a.statut === 0) dire("La base Supabase", "erreur", "Cette adresse ne répond pas.", "Vérifiez SUPABASE_URL : Supabase › Connect. Un projet en pause se relance depuis son tableau de bord." + REDEPLOYER);
    else if (a.statut !== 200) dire("La base Supabase", "erreur", "La clé est refusée (" + a.statut + ").", "Recopiez la clé publiable entière : Supabase › Settings › API Keys." + REDEPLOYER);
    else {
      dire("La base Supabase", "ok", "Adresse et clé acceptées.");
      if (a.corps && a.corps.disable_signup === false) dire("Les inscriptions", "attente", "N'importe qui peut encore créer un compte. Il ne verra rien sans votre accord, mais fermez la porte.", "Supabase › Authentication › Sign In / Providers › désactivez « Allow new users to sign up ».");
      else if (a.corps) dire("Les inscriptions", "ok", "Fermées : vous seul créez les comptes.");
      for (const t of PROJET.tables) {
        const r = await lire(url + "/rest/v1/" + t + "?select=id&limit=1", h), code = (r.corps || {}).code;
        if (code === "PGRST205" || code === "42P01") dire("La table « " + t + " »", "erreur", "Elle n'existe pas dans la base.", "Copiez tout supabase/schema.sql dans Supabase › SQL Editor › Run.");
        else if (code === "42501") dire("La table « " + t + " »", "ok", "Elle existe, et un visiteur non connecté ne la voit pas.");
        else if (r.statut === 200) dire("La table « " + t + " »", "erreur", "Un visiteur non connecté a le droit de l'interroger.", "Demandez à Claude de corriger ses droits : « revoke all … from anon », et vérifier RLS.");
        else dire("La table « " + t + " »", "erreur", "Réponse inattendue (" + r.statut + (code ? ", " + code : "") + ").", "Copiez ce rapport à Claude.");
      }
      if (!PROJET.tables.length) dire("Les tables", "attente", "Aucune table déclarée dans lib/projet.js.", "C'est l'étape 4.");
    }
  }

  const ia = env("ANTHROPIC_API_KEY"), protege = (brute && cle) || env("APP_ACCESS_CODE");
  if (!ia) dire("Claude dans l'application", "attente", "Pas de clé : les réponses sont des démonstrations.", "C'est l'étape 5.");
  else {
    const r = await lire("https://api.anthropic.com/v1/models?limit=1", { "x-api-key": ia, "anthropic-version": "2023-06-01" });
    if (r.statut === 200 && protege) dire("Claude dans l'application", "ok", "Clé acceptée. Les crédits se vérifient en posant une vraie question dans l'application.");
    else if (r.statut === 200) dire("Claude dans l'application", "erreur", "La clé marche, mais rien ne la protège : l'application refuse de l'utiliser.", "Branchez Supabase (étape 4), ou ajoutez APP_ACCESS_CODE dans Vercel." + REDEPLOYER);
    else if (r.statut === 0) dire("Claude dans l'application", "erreur", "Impossible de joindre l'API Claude.", "Réessayez dans une minute.");
    else dire("Claude dans l'application", "erreur", "La clé est refusée (" + r.statut + ").", "Recopiez la clé dans Vercel, ou créez-en une autre : platform.claude.com › API Keys." + REDEPLOYER);
  }
  res.setHeader("cache-control", "no-store");
  return res.status(200).json({ projet: PROJET.nom, points });
}
