// Vérifie le projet avant de publier : node outils/verifier.mjs     (rien à installer, rien n'est envoyé)
import fs from "node:fs"; import path from "node:path"; import { execFileSync } from "node:child_process"; import { fileURLToPath } from "node:url";
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), soucis = [], lire = (f) => fs.readFileSync(path.join(R, f), "utf8");
const fichiers = fs.readdirSync(R, { recursive: true }).map(String).map((f) => f.split(path.sep).join("/")).filter((f) => !/(^|\/)(node_modules|\.git|\.vercel)(\/|$)/.test(f) && fs.statSync(path.join(R, f)).isFile());

// 1. aucune clé dans les fichiers
const CLES = [/sk-ant-[\w-]{12,}/, /sb_secret_[\w-]{8,}/, /\bsk-[A-Za-z0-9]{24,}/, /\bre_[A-Za-z0-9]{16,}/, /\beyJ[\w-]{20,}\.[\w-]{20,}/, /-----BEGIN [A-Z ]*PRIVATE KEY/];
for (const f of fichiers) if (!/(^|\/)\.env(\.local)?$/.test(f) && /\.(m?js|html|css|json|md|sql|txt|example)$/.test(f) && CLES.some((c) => c.test(lire(f)))) soucis.push(`${f} : il contient ce qui ressemble à une clé. Retirez-la, et supprimez-la là où elle a été créée.`);

// 2. le code se lit sans erreur
for (const f of fichiers.filter((f) => /\.m?js$/.test(f))) try { execFileSync(process.execPath, ["--check", path.join(R, f)], { stdio: "pipe" }); } catch (e) { soucis.push(`${f} : erreur d'écriture. ${String(e.stderr).split("\n").find((l) => /Error/.test(l)) || ""}`); }

// 3. les pages appellent des fichiers qui existent
for (const f of fichiers.filter((f) => /^public\/.*\.html$/.test(f))) for (const [, u] of lire(f).matchAll(/(?:src|href)="([^"]+)"/g)) {
  if (/^([a-z]+:|\/\/|#|\/api\/)/i.test(u) || u.includes("${")) continue;
  const net = u.split(/[?#]/)[0], p = path.posix.join("public", net.startsWith("/") ? "" : path.posix.dirname(f).replace(/^public\/?/, ""), net);
  if (net && net !== "/" && ![p, p + ".html", p + "/index.html"].some((x) => fs.existsSync(path.join(R, x)))) soucis.push(`${f} appelle « ${u} », qui n'existe pas.`);
}

// 4. chaque table déclarée existe, protégée
const { PROJET } = await import(new URL("../lib/projet.js", import.meta.url)), sql = fs.existsSync(path.join(R, "supabase/schema.sql")) ? lire("supabase/schema.sql").replace(/--.*$/gm, "") : "";
for (const [, t] of sql.matchAll(/create\s+table\s+(?:if\s+not\s+exists\s+)?(?:public\.)?"?(\w+)"?/gi)) {
  if (!new RegExp(`alter\\s+table\\s+(public\\.)?"?${t}"?\\s+enable\\s+row\\s+level\\s+security`, "i").test(sql)) soucis.push(`schema.sql : la table « ${t} » n'a pas sa sécurité (RLS).`);
  if (!new RegExp(`revoke\\s+all\\s+on\\s+[^;]*\\b${t}\\b[^;]*from\\s+[^;]*anon`, "i").test(sql)) soucis.push(`schema.sql : la table « ${t} » n'est pas fermée aux visiteurs (revoke all … from anon).`);
}
if (/disable\s+row\s+level\s+security/i.test(sql)) soucis.push("schema.sql : la sécurité (RLS) est désactivée quelque part. Jamais.");
const prevues = PROJET.tables.filter((t) => !new RegExp(`create\\s+table\\s+(if\\s+not\\s+exists\\s+)?(public\\.)?"?${t}"?\\b`, "i").test(sql));
const { ACTIONS } = await import(new URL("../lib/consignes.js", import.meta.url));
for (const [n, a] of Object.entries(ACTIONS)) if (typeof a.consigne !== "string" || typeof a.demo !== "function") soucis.push(`consignes.js : l'action « ${n} » doit avoir une consigne et une réponse de démonstration.`);

console.log(soucis.length ? "À corriger :\n- " + soucis.join("\n- ") : `Tout est bon : ${fichiers.length} fichiers, aucune clé, ${PROJET.tables.length} table(s) déclarée(s).`);
if (prevues.length) console.log("Encore à écrire dans schema.sql (étape 4) : " + prevues.join(", ") + ".");
process.exit(soucis.length ? 1 : 0);
