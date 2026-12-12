# Étape 4 · La mémoire : Supabase (30 min)

**But :** les données sont gardées pour de bon, derrière un e-mail et un mot de passe.

## D'abord, toi (5 min)
Ajoute ses tables à la fin de `supabase/schema.sql`, en suivant le modèle écrit dans ce fichier. Les colonnes sont celles de l'étape 3. Vérifie que `lib/projet.js` liste les mêmes tables. Lance `node outils/verifier.mjs`. Explique chaque table en une phrase, puis publiez.

## Puis elle, une action à la fois
1. [supabase.com/dashboard](https://supabase.com/dashboard), la première fois : « Continue with GitHub ». Puis « New project » : un nom, un mot de passe pour la base (elle le garde pour elle), une région en Europe. Attendre que le projet soit prêt.
2. Le SQL : donne-lui le lien direct vers `supabase/schema.sql` sur GitHub. Elle copie tout (le bouton « Copy raw file »). Supabase › « SQL Editor » › coller › « Run ». Attendu : « Success ».
3. La porte : « Authentication » › « Sign In / Providers » › désactiver « Allow new users to sign up », enregistrer.
4. Son compte : « Authentication » › « Users » › « Add user » › « Create new user » : son e-mail, un mot de passe, « Auto Confirm User » coché.
5. Les deux valeurs : bouton « Connect » en haut du projet. Elle copie l'adresse du projet (`https://….supabase.co`) et la clé **publiable** (`sb_publishable_…`). Jamais la clé secrète.
6. Vercel › son projet › « Settings » › « Environment Variables » : `SUPABASE_URL`, puis `SUPABASE_PUBLISHABLE_KEY`.
7. Vercel › « Deployments » › le dernier › « … » › « Redeploy ».
8. Son lien, suivi de `/sante` : tout ce qui touche la base doit dire « Bon ». Sinon : « Copier pour Claude », et tu répares.
9. Elle se connecte, ajoute une ligne, puis ouvre le lien **sur un autre appareil** : la ligne est là. La liste commence vide, c'est normal : les exemples étaient seulement dans le navigateur.

Regarde aussi « La base » dans `PROJET.md` : il y a parfois une particularité.

**C'est fait quand :** la même ligne apparaît sur l'ordinateur et sur le téléphone.

**À retenir :** la clé publiable ouvre le hall d'entrée. Ce sont les règles de la base (RLS) qui gardent les pièces.
