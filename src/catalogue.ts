import type { Produit, Tri } from "./types.ts";

export const catalogue: Produit[] = [
  { id: 1, nom: "Boubou brodé", prix: 25000, categorie: "vetements", stock: 8 },
  { id: 2, nom: "Chemise en wax", prix: 15000, categorie: "vetements", stock: 12 },
  { id: 3, nom: "Sandales en cuir", prix: 12000, categorie: "chaussures", stock: 15 },
  { id: 4, nom: "Babouches", prix: 8000, categorie: "chaussures", stock: 0 },
  { id: 5, nom: "Sac en wax", prix: 9500, categorie: "accessoires", stock: 4 },
  { id: 6, nom: "Panier tressé", prix: 6000, categorie: "maison", stock: 7 },
];


export function trierProduits(produits: Produit[], tri: Tri): Produit[] {
  switch (tri) {
    case "prix-croissant":
      return produits.toSorted((a, b) => a.prix - b.prix);

    case "prix-decroissant":
      return produits.toSorted((a, b) => b.prix - a.prix);

    case "nom":
      return produits.toSorted((a, b) => a.nom.localeCompare(b.nom, "fr"));

    case "aucun":
      return produits;
  }
}
export function estTri(valeur: string): valeur is Tri {
  return (
    valeur === "aucun" ||
    valeur === "prix-croissant" ||
    valeur === "prix-decroissant" ||
    valeur === "nom"
  );
}