// Petit serveur local sans dépendance : sert le dossier public/ ET les fonctions api/*.js comme sur Vercel.
// Lancement : node outils/serveur.mjs  → http://localhost:3000
// Lit .env.local ou .env s'ils existent (sans jamais afficher leur contenu).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { fileURLToPath } from 'node:url';
const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

for (const f of ['.env.local', '.env']) {
  const p = path.join(RACINE, f);
  if (!fs.existsSync(p)) continue;
  for (const l of fs.readFileSync(p, 'utf8').split('\n')) {
    const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
  }
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.csv': 'text/csv; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon' };
const PORT = Number(process.env.PORT) || 3000;

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname.startsWith('/api/')) {
    const nom = url.pathname.slice(5).replace(/[^a-z0-9_-]/gi, '');
    const fichier = path.join(RACINE, 'api', nom + '.js');
    if (!fs.existsSync(fichier)) { res.writeHead(404, { 'content-type': 'application/json' }); return res.end(JSON.stringify({ error: { type: 'introuvable', message: 'Fonction inconnue.' } })); }
    let brut = '';
    for await (const c of req) brut += c;
    const r = {
      statusCode: 200,
      setHeader: (k, v) => res.setHeader(k, v),
      status(c) { this.statusCode = c; return this; },
      json(o) { res.writeHead(this.statusCode, { 'content-type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(o)); return this; },
    };
    let body = brut;
    try { body = brut ? JSON.parse(brut) : {}; } catch {}
    try {
      const mod = await import(pathToFileURL(fichier).href + '?t=' + fs.statSync(fichier).mtimeMs);
      await mod.default({ method: req.method, headers: req.headers, query: Object.fromEntries(url.searchParams), body }, r);
    } catch (e) { r.status(500).json({ error: { type: 'serveur', message: e.message } }); }
    return;
  }
  if (url.pathname === '/__telephone') { // pour outils/regarder.mjs : la page dans un cadre de 375 px, et ce qui dépasse
    const cible = JSON.stringify('/' + String(url.searchParams.get('page') || '').replace(/^\/+/, '')).replace(/</g, '\\u003c');
    res.writeHead(200, { 'content-type': TYPES['.html'] });
    return res.end(`<!doctype html><meta charset="utf-8"><style>body{margin:0}iframe{width:375px;height:1400px;border:0;display:block}pre{display:none}</style><iframe></iframe><pre id="mesure">rien</pre><script>
      const f = document.querySelector('iframe'), m = document.querySelector('#mesure'), erreurs = []; f.src = ${cible};
      f.onload = () => { f.contentWindow.addEventListener('error', e => erreurs.push(e.message)); f.contentWindow.addEventListener('unhandledrejection', e => erreurs.push(String(e.reason && e.reason.message || e.reason)));
        const mesurer = () => { const d = f.contentDocument, l = [...d.body.querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.right > 376; });
        m.textContent = JSON.stringify({ deborde: d.documentElement.scrollWidth > 376, quoi: l.slice(0, 5).map(e => e.tagName.toLowerCase() + (e.className ? '.' + String(e.className).trim().split(/\\s+/).join('.') : '') + ' « ' + (e.textContent || '').trim().slice(0, 30) + ' »'), texte: (d.body.innerText || '').trim().length, erreurs }); };
        setTimeout(mesurer, 300); setTimeout(mesurer, 2500); };</script>`);
  }
  let p = decodeURIComponent(url.pathname);
  if (p.endsWith('/')) p += 'index.html';
  if (!path.extname(p)) p += '.html'; // comme « cleanUrls » dans vercel.json
  const PUBLIC = path.join(RACINE, 'public');
  const fichier = path.normalize(path.join(PUBLIC, p));
  if (!fichier.startsWith(PUBLIC + path.sep) || /[\\/]\.(env|git)/.test(fichier) || !fs.existsSync(fichier) || fs.statSync(fichier).isDirectory()) {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }); return res.end('Introuvable');
  }
  res.writeHead(200, { 'content-type': TYPES[path.extname(fichier)] || 'application/octet-stream', 'cache-control': 'no-store' });
  fs.createReadStream(fichier).pipe(res);
}).listen(PORT, () => console.log(`Application prête : http://localhost:${PORT}  (clé Claude : ${process.env.ANTHROPIC_API_KEY ? 'trouvée' : 'absente → mode démo'})`));
