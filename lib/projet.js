// Le nom de l'application, et les tables de la base. Claude garde cette liste à jour : la page /sante s'en sert.
export const PROJET = {
  nom: "Suivi clients et relances",
  tables: ["clients"],
  droit: "a_une_equipe" // qui peut interroger Claude : une fonction écrite dans supabase/schema.sql. Ne pas changer.
};
