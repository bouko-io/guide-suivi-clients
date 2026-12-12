// Fonction Vercel : GET /api/config — dit à la page si Supabase est branché.
// Renvoie { supabase: { url, cle } } ou { supabase: null }.
// La clé renvoyée est la clé PUBLIABLE de Supabase (sb_publishable_…), faite pour être vue par le navigateur :
// c'est la sécurité au niveau des lignes (RLS, supabase/schema.sql) qui protège les données.
// Vérifié dans la documentation Supabase « API keys » (supabase.com/docs/guides/api/api-keys), lue le 29 nov. 2026 :
// - la clé publiable est « safe to expose online » ; elle n'atteint que ce que RLS autorise ;
// - la clé SECRÈTE (sb_secret_…) ou service_role contourne RLS : elle ne doit JAMAIS être ici ni dans le navigateur ;
// - les anciennes clés « anon » (JWT) marchent encore mais seront retirées courant 2027 : préférez sb_publishable_.
export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: { type: "methode_refusee", message: "Utilisez GET." } });
  }
  const url = process.env.SUPABASE_URL;
  const cle = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !cle) return res.status(200).json({ supabase: null });
  if (/^sb_secret_/.test(cle) || /service_role/.test(cle)) {
    // Garde-fou : une clé secrète ne doit jamais partir vers le navigateur.
    return res.status(500).json({ error: { type: "cle_secrete", message: "SUPABASE_PUBLISHABLE_KEY contient une clé secrète. Mettez la clé publiable (sb_publishable_…)." } });
  }
  return res.status(200).json({ supabase: { url, cle } });
}
