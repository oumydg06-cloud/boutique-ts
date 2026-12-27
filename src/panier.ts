
import type { LignePanier, Produit, Resume } from "./types.ts";

// Ces fonctions ne modifient jamais le tableau reçu.

export function quantiteDans(panier: LignePanier[], idProduit: number): number {
  const ligne = panier.find((ligne) => ligne.produit.id === idProduit);
  return ligne ? ligne.quantite : 0;
}

export function ajouterAuPanier(panier: LignePanier[], produit: Produit): LignePanier[] {
  const quantite = quantiteDans(panier, produit.id);

  if (quantite >= produit.stock) {
    return panier;
  }

  const existe = panier.some((ligne) => ligne.produit.id === produit.id);

  if (!existe) {
    return [...panier, { produit, quantite: 1 }];
  }

  return panier.map((ligne) =>
    ligne.produit.id === produit.id
      ? { ...ligne, quantite: ligne.quantite + 1 }
      : ligne,
  );
}

export function retirerDuPanier(panier: LignePanier[], idProduit: number): LignePanier[] {
  return panier.filter((ligne) => ligne.produit.id !== idProduit);
}
export function changerQuantite(
  panier: LignePanier[],
  idProduit: number,
  ecart: number,
): LignePanier[] {
  return panier
    .map((ligne) => {
      if (ligne.produit.id !== idProduit) {
        return ligne;
      }

      const nouvelleQuantite = ligne.quantite + ecart;

      if (nouvelleQuantite > ligne.produit.stock) {
        return ligne;
      }

      return { ...ligne, quantite: nouvelleQuantite };
    })
    .filter((ligne) => ligne.quantite > 0);
}
export function nombreArticles(panier: LignePanier[]): number {
  return panier.reduce((total, ligne) => total + ligne.quantite, 0);
}

export function totalPanier(panier: LignePanier[]): number {
  return panier.reduce((total, ligne) => total + ligne.produit.prix * ligne.quantite, 0);
}
// Constantes pour le code promo et la livraison
export const CODE_PROMO = "TERANGA10";
export const TAUX_REMISE = 0.10;
export const SEUIL_LIVRAISON_GRATUITE = 30000;
export const FRAIS_LIVRAISON = 2000;

// Vérifier si le code promo est correct
export function codeValide(code: string): boolean {
  return code.trim().toUpperCase() === CODE_PROMO;
}

// Calculer le résumé de la commande
export function resumeCommande(
  panier: LignePanier[],
  code: string,
): Resume {
  const sousTotal = totalPanier(panier);

  let remise = 0;

  if (codeValide(code)) {
    remise = Math.round(sousTotal * TAUX_REMISE);
  }

  const montantApresRemise = sousTotal - remise;

  let livraison = 0;

  if (panier.length > 0 && montantApresRemise < SEUIL_LIVRAISON_GRATUITE) {
    livraison = FRAIS_LIVRAISON;
  }

  const total = montantApresRemise + livraison;

  return {
    sousTotal,
    remise,
    livraison,
    total,
  };
} 