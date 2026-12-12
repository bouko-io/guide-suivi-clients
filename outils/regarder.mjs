// Regarde une page à la taille d'un téléphone : node outils/regarder.mjs [page]     ex. node outils/regarder.mjs sante
// Dit ce qui dépasse et les erreurs, puis enregistre une image à ouvrir. Il faut Chrome (déjà là dans une session cloud).
import { spawn, execFileSync } from "node:child_process"; import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { fileURLToPath } from "node:url";
const chrome = [process.env.CHROME_PATH, "/usr/bin/google-chrome", "/usr/bin/chromium", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"].find((c) => c && fs.existsSync(c));
if (!chrome) { console.log("Chrome n'est pas là : impossible de regarder la page ici. Dites-le, et demandez à la personne ce qu'elle voit sur son téléphone."); process.exit(0); }
const port = 3900 + (process.pid % 90), image = path.join(os.tmpdir(), "ecran-telephone.png"), profil = fs.mkdtempSync(path.join(os.tmpdir(), "regarder-"));
const serveur = spawn(process.execPath, [path.join(path.dirname(fileURLToPath(import.meta.url)), "serveur.mjs")], { env: { ...process.env, PORT: String(port) }, stdio: "ignore" });
const ouvrir = (...plus) => execFileSync(chrome, ["--headless", "--disable-gpu", "--no-sandbox", "--hide-scrollbars", "--user-data-dir=" + profil, "--window-size=560,1400", "--virtual-time-budget=6000", ...plus, `http://127.0.0.1:${port}/__telephone?page=${encodeURIComponent(process.argv[2] || "")}`], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 60000, maxBuffer: 2e7 });
try {
  for (let i = 0; i < 40; i++) { try { await fetch(`http://127.0.0.1:${port}/`); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
  const brut = /<pre id="mesure">([\s\S]*?)<\/pre>/.exec(ouvrir("--dump-dom"));
  const m = JSON.parse((brut ? brut[1] : "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&"));
  ouvrir("--screenshot=" + image);
  console.log(m.deborde ? "ÇA DÉPASSE sur téléphone :\n- " + m.quoi.join("\n- ") : "Rien ne dépasse à 375 px.");
  if (m.texte < 10) console.log("ATTENTION : la page est presque vide.");
  if (m.erreurs.length) console.log("ERREURS dans la page :\n- " + m.erreurs.join("\n- "));
  console.log("Image à ouvrir et à regarder : " + image);
  process.exitCode = m.deborde || m.erreurs.length || m.texte < 10 ? 1 : 0;
} catch (e) { console.log("La page n'a pas pu être regardée : " + e.message.split("\n")[0]); process.exitCode = 1; }
finally { serveur.kill(); fs.rmSync(profil, { recursive: true, force: true }); }
