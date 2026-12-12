/* Connexion à Supabase : e-mail + mot de passe. Chargé seulement quand /api/config donne une adresse et une clé publiable.
   Vérifié dans la documentation Supabase le 12 déc. 2026 :
   - auth.signInWithPassword({ email, password }) ; les erreurs sont RENVOYÉES, pas levées (guides/auth/passwords) ;
   - pas de lien magique ici : l'envoi d'e-mails intégré à Supabase est limité à 2 messages PAR HEURE, et seulement vers
     les membres du projet (guides/auth/auth-smtp). Les comptes se créent à la main : Authentication › Users › Add user. */
export function verifier({ data, error }, quoi) { if (error) throw new Error(`${quoi} : ${error.message}`); return data; }

export async function connecter(config, titre) {
  const { createClient } = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm");
  const client = createClient(config.url, config.cle);
  let { data: { session } } = await client.auth.getSession();
  if (!session) session = await ecran(client, titre);
  return { client, session, jeton: async () => ((await client.auth.getSession()).data.session || {}).access_token || "" };
}

function ecran(client, titre) {
  return new Promise((resoudre) => {
    const fond = document.createElement("div");
    fond.className = "connexion";
    fond.innerHTML = `<form class="connexion-boite"><h2></h2>
      <label class="champ"><span>E-mail</span><input type="email" name="email" required autocomplete="username"></label>
      <label class="champ"><span>Mot de passe</span><input type="password" name="passe" required autocomplete="current-password"></label>
      <button class="btn btn-plein" type="submit">Se connecter</button>
      <p class="aide" data-etat role="status"></p></form>`;
    fond.querySelector("h2").textContent = titre;
    document.body.appendChild(fond);
    const form = fond.querySelector("form"), etat = form.querySelector("[data-etat]");
    form.addEventListener("submit", async (ev) => {
      ev.preventDefault(); etat.textContent = "Connexion…";
      const { data, error } = await client.auth.signInWithPassword({ email: form.email.value.trim(), password: form.passe.value });
      if (error) { etat.textContent = /invalid login/i.test(error.message) ? "E-mail ou mot de passe incorrect." : "Erreur : " + error.message; return; }
      fond.remove(); resoudre(data.session);
    });
  });
}
