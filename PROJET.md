# Suivi clients et relances

Savoir qui relancer aujourd'hui, et préparer le message.

## Où on en est
- [ ] 1. Votre projet (10 min) : `etapes/1-votre-projet.md`
- [ ] 2. Votre page en ligne (10 min) : `etapes/2-en-ligne.md`
- [ ] 3. Le premier écran (35 min) : `etapes/3-premier-ecran.md`
- [ ] 4. La mémoire : Supabase (30 min) : `etapes/4-la-base.md`
- [ ] 5. Claude dans votre application (20 min) : `etapes/5-claude-dedans.md`
- [ ] 6. L'essayer pour de vrai (10 min) : `etapes/6-essayer.md`
- [ ] 7. Vos trois minutes (10 min) : `etapes/7-presenter.md`

- **Mon lien :** (à l'étape 2)
- **Mes choix :**

## Ma première version
(à écrire ensemble, à l'étape 1)

- **Nom :**
- **Pour qui :**
- **L'écran :**
- **L'action principale :**
- **Les informations :**

## Plus tard
- Importer ses clients depuis un fichier
- L'historique des échanges de chaque client
- Répondre à une question depuis sa FAQ
- Un agent qui prépare les relances chaque matin (avec Duet)

---

# Les notes du guide

## Le point de départ
Une petite entreprise reçoit des demandes par WhatsApp et Instagram toute la journée. Elle répond, envoie des devis, puis oublie parfois de relancer. Elle veut voir d'un coup d'œil qui attend une réponse, et avoir un message prêt, dans son ton, à partir de ses procédures et de sa FAQ.

## Questions de départ
1. Qu'est-ce que vous vendez, et à qui ? (une phrase)
2. Par quelles étapes passe une demande, du premier message à la commande ? (proposition : nouvelle demande, devis envoyé, à relancer, gagnée, perdue)
3. Après combien de jours sans réponse relancez-vous ? (proposition : 3 jours)
4. Quelles informations notez-vous pour chaque client ? (proposition : nom, téléphone, demande, montant, étape, date du dernier contact)
5. Quel ton dans vos messages : vouvoiement, tutoiement, chaleureux, direct ?

## L'écran
En haut : le nombre de personnes à relancer aujourd'hui. Au milieu : la liste, les plus urgentes d'abord, avec l'étape et les jours d'attente. Un bouton « Ajouter une demande ». Sur chaque ligne : changer d'étape, et « J'ai répondu » (la date du jour).

## La base
Une seule table `clients` pour commencer. Les colonnes de l'écran, plus `dernier_contact date`. « À relancer » se **calcule** avec cette date : ce n'est pas une colonne.

## Claude dedans
L'action `relancer` : à partir de la demande, de l'étape et des jours d'attente, Claude écrit un message court, dans le ton choisi. Le bouton « Ouvrir WhatsApp » ouvre `https://wa.me/<numéro au format 212…>?text=<le message>` : la personne relit, puis envoie. Les prix, les délais et la FAQ viennent d'une liste écrite **avec elle** dans la consigne ; hors de cette liste, Claude écrit « à vérifier ».

## À essayer
- Ajouter une demande datée d'il y a 5 jours : elle est dans les relances.
- Cliquer « J'ai répondu » : elle en sort.
- Préparer une relance vers son propre numéro : WhatsApp s'ouvre avec le bon texte.

## Avant de vraies données
Avant de vrais clients : dire aux clients pourquoi vous gardez leurs données, n'ouvrir des comptes qu'à votre équipe, et vérifier vos obligations (loi 09-08, CNDP). L'offre gratuite de Vercel est réservée à un usage personnel, non commercial.

---

# Le carnet

## Lexique

## Leçons

## Pour continuer
