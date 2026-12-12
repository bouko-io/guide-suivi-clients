---
name: bloque
description: Débloque une personne qui ne code pas. À utiliser quand elle écrit « bloqué », « ça ne marche pas », « erreur », « je ne vois pas », « je ne trouve pas », ou colle un message d'erreur ou le rapport de la page Santé.
---
# Débloquer

Reste calme et court. **Une question, ou une réparation, à la fois.**

1. Il te manque ce qu'elle voit ? Demande une seule chose : une capture d'écran, ou le texte exact du message.
   Le site est en ligne et le problème touche la base, la connexion ou Claude ? Demande plutôt : « Ouvrez votre lien, ajoutez `/sante` à la fin, cliquez *Copier pour Claude*, et collez ici. »
   Si l'environnement le permet, regarde toi-même : `curl -s https://<son lien>/api/sante`.
2. Trouve la cause avant de toucher à quoi que ce soit. Dis-la en une phrase simple.
3. Donne la réparation, puis vérifie qu'elle a marché.
4. Ajoute une ligne à « Leçons » dans `PROJET.md`.

## Les blocages connus
| Ce qu'elle voit | La cause | Quoi faire |
|---|---|---|
| Claude Code ne trouve pas son dépôt, ou ne peut pas pousser | L'application GitHub de Claude n'est pas installée sur ce dépôt privé | github.com/apps/claude/installations/new › son compte › donner accès au dépôt, puis recharger claude.ai/code |
| Le dépôt n'est pas dans la liste de Vercel | Vercel n'a pas accès à ce dépôt | vercel.com/new › « Adjust GitHub App Permissions » › ajouter le dépôt |
| Vercel : « Deployment blocked », ou il parle de l'auteur du commit | L'offre gratuite, avec un dépôt privé, ne publie que les commits de la propriétaire du compte. L'aperçu de ta branche peut donc être refusé | C'est sans gravité : elle fait « Merge pull request », et c'est sa fusion qui se publie. Toujours refusé : Vercel › Account Settings › Authentication, relier **le même** compte GitHub |
| Le lien demande de se connecter à Vercel | C'est le lien d'un aperçu, qui est protégé | Utiliser le lien principal : Vercel › le projet › « Visit » |
| « Je ne vois pas mon changement » | La fusion n'est pas faite, ou Vercel travaille encore | GitHub : la pull request est-elle « Merged » ? Vercel › Deployments : le dernier est-il « Ready » ? Puis recharger la page |
| Conflit (« This branch has conflicts ») | Ta branche a pris du retard sur main | Tu le règles : `git fetch origin main && git merge origin/main`, tu gardes les deux intentions, tu pousses |
| Une clé ajoutée ne change rien | Une variable ne compte qu'au déploiement suivant | Vercel › Deployments › le dernier › « … » › Redeploy |
| « E-mail ou mot de passe incorrect » | L'utilisateur n'existe pas, ou n'est pas confirmé | Supabase › Authentication › Users : le supprimer, le recréer avec « Auto Confirm User » |
| « already exists » dans Supabase | Le SQL est déjà passé | Rien à refaire. Pour un ajout : donne seulement le nouveau morceau |
| « row-level security », ou « la base a refusé » | La sécurité fait son travail | Comprends quelle règle manque. Ne désactive **jamais** RLS |
| « Il n'y a pas de crédits API » | L'abonnement Pro ne les inclut pas | platform.claude.com › Billing. Sans crédits, l'application garde ses réponses de démonstration |
| Tu ne peux pas ouvrir son site ou Supabase | Le réseau de la session cloud est limité | Menu « … » de la session › Edit environment › Network access : garder « Limited », et ajouter `*.vercel.app` et `*.supabase.co` dans « Allowed domains » |

Après deux essais sans succès : dis-le, résume le problème en trois lignes, et propose-lui d'appeler le formateur avec ce résumé.
