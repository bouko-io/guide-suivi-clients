// Ce que Claude sait faire DANS l'application. C'est ici que l'étape 5 se passe.
// Une action = un nom court, une consigne, et une réponse de démonstration (affichée tant qu'il n'y a pas de clé).
export const ROLE = "Tu aides une personne dans son travail. Réponds en français, en quelques lignes. N'invente rien : si une information manque, écris « à vérifier ».";
export const ACTIONS = {
  resumer: {
    consigne: "Résume ce texte en trois points, puis propose la prochaine action.",
    demo: (texte) => "Démonstration : ici, Claude résumera vos " + texte.length + " caractères en trois points."
  }
};
