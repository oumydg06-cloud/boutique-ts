import "./style.css";
import { catalogue, estTri, trierProduits } from "./catalogue.ts";
import { formatPrix } from "./outils.ts";
import {
  ajouterAuPanier,
  changerQuantite,
  nombreArticles,
  quantiteDans,
  retirerDuPanier,
  resumeCommande,
  codeValide,
  panierVersTexte,
  texteVersPanier,
} from "./panier.ts";
import type { LignePanier, Produit, Tri } from "./types.ts";

// 1. Récupérer les éléments de la page. querySelector peut renvoyer null : on vérifie une fois pour toutes.
function trouver<T extends HTMLElement>(selecteur: string): T {
  const element = document.querySelector<T>(selecteur);
  if (!element) {
    throw new Error(`Élément ${selecteur} introuvable : vérifiez index.html`);
  }
  return element;
}

const zoneCatalogue = trouver<HTMLDivElement>("#catalogue");
const listePanier = trouver<HTMLUListElement>("#lignes-panier");
const zoneTotal = trouver<HTMLElement>("#total");
const zoneSousTotal = trouver<HTMLElement>("#sous-total");
const zoneRemise = trouver<HTMLElement>("#remise");
const zoneLivraison = trouver<HTMLElement>("#livraison");

const formulairePromo = trouver<HTMLFormElement>("#form-promo");
const champCodePromo = trouver<HTMLInputElement>("#code-promo");
const messagePromo = trouver<HTMLParagraphElement>("#message-promo");
const compteur = trouver<HTMLSpanElement>("#compteur");
const champRecherche = trouver<HTMLInputElement>("#recherche");
const filtreCategorie = trouver<HTMLSelectElement>("#filtre-categorie");
const selectTri = trouver<HTMLSelectElement>("#tri");
const messagePanierVide = trouver<HTMLParagraphElement>("#message-panier-vide");
const boutonViderPanier = trouver<HTMLButtonElement>("#vider-panier");

// 2. L'état de l'application : le contenu du panier
const CLE_PANIER = "boutique-panier";

const panierSauvegarde = localStorage.getItem(CLE_PANIER);

let panier: LignePanier[] = panierSauvegarde
  ? texteVersPanier(panierSauvegarde)
  : [];
let codePromo = "";

// 3. Le catalogue

function creerCarte(produit: Produit): HTMLElement {
  const carte = document.createElement("article");
  carte.className = "carte";

  const titre = document.createElement("h3");
  titre.textContent = produit.nom;

  const prix = document.createElement("p");
  prix.className = "prix";
  prix.textContent = formatPrix(produit.prix);

  const stock = document.createElement("p");
  const quantite = quantiteDans(panier, produit.id);
  const reste = produit.stock - quantite;

  const bouton = document.createElement("button");
  bouton.type = "button";

  if (produit.stock === 0) {
    stock.textContent = "Rupture de stock";
    bouton.textContent = "Épuisé";
    bouton.disabled = true;
  } else if (reste === 0) {
    stock.textContent = "Tout le stock est dans votre panier";
    bouton.textContent = "Stock atteint";
    bouton.disabled = true;
  } else {
    if (reste <= 3) {
      stock.textContent = `Plus que ${reste} disponible(s)`;
    } else {
      stock.textContent = `En stock : ${reste}`;
    }

    bouton.textContent = "Ajouter au panier";
    bouton.addEventListener("click", () => {
      panier = ajouterAuPanier(panier, produit);
      afficherPanier();
      afficherCatalogue();
    });
  }

  carte.append(titre, prix, stock, bouton);
  return carte;
}


function produitsAffiches(): Produit[] {
  const texte = champRecherche.value.trim().toLowerCase();
  const categorie = filtreCategorie.value;

  const produitsFiltres = catalogue.filter((p) => {
    const bonneCategorie = categorie === "toutes" || p.categorie === categorie;
    const bonNom = p.nom.toLowerCase().includes(texte);

    return bonneCategorie && bonNom;
  });

  const valeurTri = selectTri.value;
  const tri: Tri = estTri(valeurTri) ? valeurTri : "aucun";

  return trierProduits(produitsFiltres, tri);
}

function afficherCatalogue(): void {
  const produits = produitsAffiches();
  if (produits.length === 0) {
    zoneCatalogue.textContent = "Aucun produit ne correspond à votre recherche.";
    return;
  }
  zoneCatalogue.replaceChildren(...produits.map(creerCarte));
}

// 4. Le panier
function creerLignePanier(ligne: LignePanier): HTMLLIElement {
  const li = document.createElement("li");

  li.textContent = `${ligne.quantite} x ${ligne.produit.nom} : ${formatPrix(ligne.produit.prix * ligne.quantite)} `;

  const diminuer = document.createElement("button");
  diminuer.type = "button";
  diminuer.textContent = "-";
  diminuer.addEventListener("click", () => {
    panier = changerQuantite(panier, ligne.produit.id, -1);
    afficherPanier();
    afficherCatalogue();
  });

  const augmenter = document.createElement("button");
  augmenter.type = "button";
  augmenter.textContent = "+";
  augmenter.disabled = ligne.quantite >= ligne.produit.stock;
  augmenter.addEventListener("click", () => {
    panier = changerQuantite(panier, ligne.produit.id, 1);
    afficherPanier();
    afficherCatalogue();
  });

  const retirer = document.createElement("button");
  retirer.type = "button";
  retirer.textContent = "Retirer";
  retirer.addEventListener("click", () => {
    panier = retirerDuPanier(panier, ligne.produit.id);
    afficherPanier();
    afficherCatalogue();
  });

  li.append(diminuer, augmenter, retirer);
  return li;
}

function afficherPanier(): void {
  sauvegarderPanier();
  listePanier.replaceChildren(...panier.map(creerLignePanier));

  compteur.textContent = String(nombreArticles(panier));

  const resume = resumeCommande(panier, codePromo);

  zoneSousTotal.textContent = formatPrix(resume.sousTotal);
  zoneRemise.textContent = formatPrix(resume.remise);

  zoneLivraison.textContent =
    resume.livraison === 0 ? "Offerte" : formatPrix(resume.livraison);

  zoneTotal.textContent = formatPrix(resume.total);

  const panierVide = panier.length === 0;

  messagePanierVide.hidden = !panierVide;
  boutonViderPanier.disabled = panierVide;
}


// 5. Les filtres : on réaffiche le catalogue à chaque saisie ou changement de catégorie
champRecherche.addEventListener("input", afficherCatalogue);
filtreCategorie.addEventListener("change", afficherCatalogue);
selectTri.addEventListener("change", afficherCatalogue);

formulairePromo.addEventListener("submit", (event) => {
  event.preventDefault();

  const codeSaisi = champCodePromo.value;

  if (codeValide(codeSaisi)) {
    codePromo = codeSaisi;
    messagePromo.textContent = "Code TERANGA10 appliqué : 10 % de remise.";
  } else {
    codePromo = "";
    messagePromo.textContent = "Code inconnu.";
  }

  afficherPanier();
});
function sauvegarderPanier(): void {
  localStorage.setItem(CLE_PANIER, panierVersTexte(panier));
}
afficherCatalogue();
afficherPanier();
boutonViderPanier.addEventListener("click", () => {
  const confirmation = confirm("Voulez-vous vraiment vider le panier ?");

  if (confirmation) {
  panier = [];
  afficherPanier();
  afficherCatalogue();
}
});