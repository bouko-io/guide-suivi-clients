# Étape 5 · Claude dans votre application (20 min)

**But :** un bouton de son application demande quelque chose à Claude, et la réponse s'affiche.

1. Rappelle l'idée : ici, ce n'est plus elle qui parle à Claude, c'est **son application**. Cela s'appelle une API, et cela se paie à l'usage, à part de l'abonnement.
2. Choisissez **une** action, d'après « Claude dedans » dans `PROJET.md`. Faites ensemble la consigne : elle dicte les règles, le ton, et ce que Claude ne doit jamais faire. Lis-lui la consigne finale.
3. Écris l'action dans `lib/consignes.js` : le nom, la consigne, une réponse de démonstration. Ajoute le bouton à l'écran, avec `memoire.demander("action", texte)`. La réponse est un **brouillon**, qu'elle peut corriger. N'envoie que le texte utile. Publiez, essayez en démonstration.
4. La clé : [platform.claude.com › API Keys](https://platform.claude.com/settings/keys) › « Create key ». Elle ne s'affiche qu'une fois : elle la copie.
   Les crédits : platform.claude.com › Billing. L'abonnement Pro ne les inclut pas ; Max et Team en incluent, à réclamer d'abord dans les réglages de facturation de claude.ai. Pas de crédits ? Passez à l'étape 6 : la démonstration suffit pour aujourd'hui.
5. Vercel › « Settings » › « Environment Variables » : `ANTHROPIC_API_KEY`, type « Secret ». Puis « Redeploy ».
   L'étape 4 a été sautée ? Ajoutez aussi `APP_ACCESS_CODE`, un code de son choix. Sans protection, l'application refuse d'utiliser la clé.
6. `/sante`, puis une vraie question dans l'application.

## Elle veut un autre service (e-mail, carte, WhatsApp, météo, paiement…)
La même recette, pour toutes les API :
1. **Lis la documentation officielle du service d'abord.** Dis-lui en 4 lignes : ce qu'il fait, son prix, ses limites gratuites, ce qu'il faut créer. Attends son accord.
2. La clé va dans Vercel, sous un nom clair (`RESEND_API_KEY`), et ce nom s'ajoute à `.env.example`.
3. Une seule petite fonction dans `api/`, qui commence par `garde(req, PROJET.droit)`, comme `api/ia.js`. La clé ne va jamais dans `public/`.
4. Ce qui part vers quelqu'un part sur un clic, après relecture.
5. Pas sur WhatsApp Business ni sur un paiement aujourd'hui : il faut un compte vérifié. Pour WhatsApp, un lien `https://wa.me/212…?text=…` ouvre la conversation avec le brouillon déjà écrit.

**C'est fait quand :** la réponse s'affiche sans le mot « Démonstration » (ou avec, si elle a choisi de s'en passer aujourd'hui).

**À retenir :** la page demande, le serveur vérifie et garde la clé, Claude répond, une personne relit.
