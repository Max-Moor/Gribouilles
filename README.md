# Gribouille & Dé · maquette de boutique en ligne

Maquette statique (HTML, CSS, JavaScript sans dépendance) d'une boutique de livres de coloriage, cahiers d'apprentissage et jeux de société pour enfants de 0 à 8 ans, avec une gamme de jeux maison pour les tout-petits.

> Nom de marque provisoire. Produits, prix et coordonnées sont fictifs.

## Pages

| Ancre | Contenu |
| --- | --- |
| `#accueil` | Héros illustré, choix par âge, catégories, coups de cœur, nos jeux, espace enseignants, réassurance |
| `#catalogue` | Recherche, filtres âge / type / budget, tri. Lien direct possible : `#catalogue?age=3-6`, `#catalogue?cat=jeux` |
| `#produit-<id>` | Fiche produit : quantité, caractéristiques, compétences travaillées, sécurité et conformité (CE, EN 71, avertissements), livraison |
| `#nos-jeux` | La gamme maison et le parcours de création d'un jeu |
| `#a-propos` | L'équipe et les engagements |
| `#contact` | Formulaire validé côté client (aucun envoi réel) |
| `#panier` | Panier factice : quantités, livraison bpost / point relais, seuil de livraison offerte, détail TVA 6 % et 21 % |
| `#mentions`, `#cgv`, `#confidentialite`, `#retours` | Pages légales à compléter |

## Structure

```
index.html          en-tête, pied de page, conteneur des pages
assets/styles.css   design (couleurs, typographie, mise en page responsive, thème sombre)
assets/data.js      catalogue d'exemple : catégories, tranches d'âge, produits
assets/app.js       routeur par ancre, rendu des pages, panier (localStorage), illustrations SVG
```

Le routage par ancre (`#...`) permet un hébergement sur GitHub Pages sans configuration serveur.

## Lancer en local

Ouvrir `index.html` dans un navigateur suffit. Ou, pour un vrai serveur :

```bash
python3 -m http.server 8000
# puis http://localhost:8000
```

## Publier sur GitHub Pages

```bash
git init
git add .
git commit -m "Maquette Gribouille & Dé"
git branch -M main
git remote add origin https://github.com/Max-Moor/lespetits.git
git push -u origin main
```

Puis dans GitHub : **Settings > Pages > Build and deployment > Deploy from a branch**, branche `main`, dossier `/ (root)`. Le site sera visible à `https://max-moor.github.io/lespetits/`.

## Modifier le catalogue

Tout est dans `assets/data.js`. Chaque produit a :

- `id` (sert à l'URL), `title`, `short`, `desc`
- `cat` : `coloriage`, `apprentissage`, `jeux` ou `creations`
- `ages` : une ou plusieurs tranches parmi `0-1`, `1-3`, `3-6`, `6-8`
- `price` (TTC) et `vat` (6 pour les livres, 21 pour les jeux et jouets, à faire valider par votre comptable)
- `color` et `motif` pour l'illustration générée (remplaçable par de vraies photos)
- `skills`, `format`, `players`, `time`, `warn` (avertissement obligatoire pour les jouets)

## Accessibilité

Lien d'évitement, navigation au clavier, focus visible, libellés sur tous les champs, messages d'erreur reliés aux champs, annonces `aria-live` pour le panier, contrastes vérifiés, animations coupées si l'utilisateur préfère moins de mouvement, thème sombre automatique.

## Pour passer en vraie boutique

Cette maquette ne gère ni paiement, ni stock, ni comptes clients. Deux voies :

1. **Shopify** ou **WooCommerce** : reprendre ce design dans un thème, paiement Bancontact via Mollie ou Stripe.
2. **Garder ce front statique** et brancher un service de panier (Snipcart, Shopify Buy Button, Stripe Payment Links).

À compléter avant la mise en ligne : mentions légales (numéro BCE, TVA), CGV avec droit de rétractation de 14 jours, politique de confidentialité et bannière cookies si vous ajoutez de l'analytics, photos réelles et informations fabricant (règlement GPSR) sur chaque fiche jouet.
