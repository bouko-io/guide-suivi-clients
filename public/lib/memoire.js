/* La mémoire de l'application. Déjà écrite et testée : ne pas la réécrire, l'utiliser.
   Les mêmes fonctions marchent dans deux situations, et l'application bascule toute seule :
     - « demo » : rien n'est branché. Les données restent dans ce navigateur, au départ celles de « exemples ».
     - « base » : SUPABASE_URL et SUPABASE_PUBLISHABLE_KEY sont dans Vercel. La personne se connecte, la base retient tout.

   import { ouvrir } from "./lib/memoire.js";
   const memoire = await ouvrir({ titre: "Mon application", exemples: { clients: [{ id: "c1", nom: "…" }] } });
   await memoire.lire("clients")                      → les lignes, de la plus ancienne à la plus récente
   await memoire.ajouter("clients", { nom })          → la ligne créée (id et cree_le sont remplis tout seuls)
   await memoire.modifier("clients", id, { nom })
   await memoire.supprimer("clients", id)
   await memoire.demander("resumer", "le texte utile") → { texte, demo } : Claude répond (actions dans lib/consignes.js)
   memoire.mode, memoire.moi, memoire.sortir()
   Toutes lèvent une erreur en français : l'afficher à l'écran, ne jamais la cacher. */
const nouvelId = () => (globalThis.crypto && crypto.randomUUID ? crypto.randomUUID() : "id-" + Date.now() + "-" + Math.random().toString(16).slice(2));

export async function ouvrir({ titre, exemples = {}, moi = { role: "equipe" } }) {
  let config;
  try {
    const r = await fetch("/api/config"); config = await r.json();
    if (!r.ok) throw new Error((config.error || {}).message || "Erreur " + r.status);
  } catch (e) { throw new Error("L'application ne peut pas lire ses réglages : " + e.message); }
  return config.supabase ? base(config.supabase, titre) : demo(titre, exemples, moi);
}

function demo(titre, exemples, moi) {
  // La clé change quand les exemples changent : un nouveau champ d'exemple s'affiche tout de suite, sans vider le navigateur.
  const cle = "memoire:" + titre + ":" + [...JSON.stringify(exemples)].reduce((n, c) => (n * 31 + c.charCodeAt(0)) | 0, 7);
  let d = null; try { d = JSON.parse(localStorage.getItem(cle)); } catch {}
  if (!d) { const t0 = Date.now() - 864e5; d = {}; for (const [t, l] of Object.entries(exemples)) d[t] = l.map((x, i) => ({ id: nouvelId(), cree_le: new Date(t0 + i * 6e4).toISOString(), ...x })); }
  const garder = () => { try { localStorage.setItem(cle, JSON.stringify(d)); } catch {} };
  const trouver = (t, id) => { const l = (d[t] || []).find((x) => x.id === id); if (!l) throw new Error("Ligne introuvable dans « " + t + " »."); return l; };
  return {
    mode: "demo", moi,
    async lire(t) { return structuredClone(d[t] || []); },
    async ajouter(t, o) { const l = { id: nouvelId(), cree_le: new Date().toISOString(), ...o }; (d[t] = d[t] || []).push(l); garder(); return structuredClone(l); },
    async modifier(t, id, champs) { Object.assign(trouver(t, id), champs); garder(); },
    async supprimer(t, id) { trouver(t, id); d[t] = d[t].filter((x) => x.id !== id); garder(); },
    demander: (action, texte) => demander(action, texte, async () => ""),
    sortir() { try { localStorage.removeItem(cle); } catch {} location.reload(); }
  };
}

async function base(config, titre) {
  const { connecter, verifier } = await import("./connexion.js");
  const { client, jeton } = await connecter(config, titre);
  const qui = await client.rpc("rejoindre");
  if (qui.error) { await client.auth.signOut(); throw new Error(/schema cache/i.test(qui.error.message) ? "La base est branchée, mais ses tables n'existent pas encore : collez supabase/schema.sql dans Supabase › SQL Editor." : qui.error.message); }
  const touche = (lignes) => { if (!lignes.length) throw new Error("La base a refusé : cette ligne n'existe plus, ou votre compte n'a pas ce droit."); };
  return {
    mode: "base", moi: qui.data,
    async lire(t) { return verifier(await client.from(t).select("*").order("cree_le"), "Lecture de « " + t + " »"); },
    async ajouter(t, o) { return verifier(await client.from(t).insert(o).select().single(), "Ajout dans « " + t + " »"); },
    async modifier(t, id, champs) { touche(verifier(await client.from(t).update(champs).eq("id", id).select("id"), "Modification")); },
    async supprimer(t, id) { touche(verifier(await client.from(t).delete().eq("id", id).select("id"), "Suppression")); },
    demander: (action, texte) => demander(action, texte, jeton),
    async sortir() { await client.auth.signOut(); location.reload(); }
  };
}

async function demander(action, texte, jeton) {
  const envoyer = async () => {
    const entetes = { "content-type": "application/json" }, j = await jeton(), code = sessionStorage.getItem("code-acces");
    if (j) entetes.authorization = "Bearer " + j;
    if (code) entetes["x-code-acces"] = code;
    const r = await fetch("/api/ia", { method: "POST", headers: entetes, body: JSON.stringify({ action, texte }) });
    return { r, d: await r.json().catch(() => ({})) };
  };
  let { r, d } = await envoyer();
  if (r.status === 401 && (d.error || {}).type === "code_requis") {
    const code = prompt("Le code d'accès de l'application :"); if (!code) throw new Error("Il faut le code d'accès pour interroger Claude.");
    sessionStorage.setItem("code-acces", code); ({ r, d } = await envoyer());
    if (!r.ok) sessionStorage.removeItem("code-acces");
  }
  if (!r.ok) throw new Error((d.error || {}).message || "Claude n'a pas répondu (erreur " + r.status + ").");
  return d;
}

/* Tout texte venant d'une personne ou de la base passe par texteSur() avant d'être mis dans du HTML. */
export const texteSur = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
