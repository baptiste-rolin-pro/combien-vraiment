# Combien Vraiment ? — documentation technique

> Comprenez vos dépenses. Prenez de meilleures décisions.

Plateforme gratuite de simulateurs financiers pour les particuliers, salariés et entrepreneurs. Huit simulateurs fonctionnels, calculs réalisés dans le navigateur, contenus éditoriaux optimisés pour le référencement naturel, aucune base de données, aucun compte, aucune API payante.

| Simulateur | Route |
| --- | --- |
| Coût réel d'une voiture | `/simulateurs/cout-voiture` |
| Chiffre d'affaires nécessaire en freelance | `/simulateurs/salaire-freelance` |
| Heures supplémentaires | `/simulateurs/heures-supplementaires` |
| Acheter ou louer son logement | `/simulateurs/achat-ou-location` |
| Objectif d'épargne | `/simulateurs/objectif-epargne` |
| Coût réel des abonnements | `/simulateurs/cout-abonnements` |
| Intérêts composés | `/simulateurs/interets-composes` |
| Rentabilité e-commerce | `/simulateurs/rentabilite-ecommerce` |

Pages : accueil, catalogue `/simulateurs`, six catégories `/categories/*`, `/a-propos`, `/mentions-legales`, `/confidentialite`, page 404 personnalisée, `sitemap.xml`, `robots.txt`, `manifest.webmanifest`, images Open Graph générées au build.

---

## Stack

| Outil | Version | Rôle |
| --- | --- | --- |
| Next.js (App Router, Turbopack) | 16.5 | Génération statique (SSG) de toutes les pages |
| React | 19.3 | Interface |
| TypeScript | 5, mode `strict` | Typage |
| Tailwind CSS | 4.3 | Styles et design system (variables CSS, mode sombre) |
| Composants façon shadcn/ui | — | `components/ui` : Button, Card, Badge, Callout… écrits sur Radix UI + `class-variance-authority` + `tailwind-merge` |
| Radix UI | Dialog, Popover, Slider, Slot | Accessibilité (focus, clavier, ARIA) |
| Lucide React | 1.x | Icônes |
| Recharts | 3.x | Graphiques, chargés à la demande |
| Motion | 15.x | Une seule animation (ticket du hero), `LazyMotion` |
| next-themes | 0.4 | Thème clair par défaut, mode sombre au choix (mémorisé) |
| geist | 1.10 | Polices Geist Sans et Geist Mono, auto-hébergées |
| Vitest | 5.1 | Tests unitaires |
| playwright-core | 1.63 | Tests fonctionnels de bout en bout (utilise un Chrome installé) |

Node.js 20.9 ou plus récent est requis (testé avec Node 22).

---

## Lancement local

```bash
npm install
npm run dev          # http://localhost:3000
```

Production locale :

```bash
npm run build
npm start
```

### Scripts

| Script | Effet |
| --- | --- |
| `npm run dev` | Serveur de développement |
| `npm run build` | Build de production (34 pages statiques) |
| `npm start` | Sert le build de production |
| `npm run typecheck` | Vérification TypeScript |
| `npm run lint` | ESLint (configuration Next.js, Core Web Vitals, TypeScript) |
| `npm test` | Tests unitaires Vitest |
| `npm run test:coverage` | Tests unitaires avec couverture |
| `npm run test:e2e` | Tests fonctionnels dans un navigateur réel (voir ci-dessous) |
| `npm run check` | TypeScript + lint + tests unitaires |

Tests fonctionnels : lancez le build (`npm run build && npm start`), puis dans un autre terminal :

```bash
CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" npm run test:e2e
# Linux : CHROME_PATH=/usr/bin/google-chrome
```

---

## Variables d'environnement

Copiez `.env.example` en `.env.local` si besoin. Aucune variable n'est obligatoire.

| Variable | Rôle | Par défaut |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | URL publique (canonical, sitemap, robots, Open Graph) | Sur Vercel : URL de production du projet (`VERCEL_PROJECT_PRODUCTION_URL`). En local : `http://localhost:3000` |
| `NEXT_PUBLIC_GA_ID` | Identifiant Google Analytics 4 | Vide : analytics et bandeau de consentement totalement désactivés |

Les variables `NEXT_PUBLIC_*` sont intégrées au moment du build : redéployez après les avoir modifiées.

---

## Déploiement sur Vercel

1. Poussez le dossier dans un dépôt Git (GitHub, GitLab ou Bitbucket).
2. Sur [vercel.com](https://vercel.com), « Add New… > Project », importez le dépôt. Vercel détecte Next.js : aucun réglage à modifier (commande `next build`, dossier `.next`).
3. Dans « Settings > Environment Variables », ajoutez `NEXT_PUBLIC_SITE_URL` avec votre domaine définitif (par exemple `https://www.combienvraiment.fr`), et éventuellement `NEXT_PUBLIC_GA_ID`.
4. Déployez. Ajoutez ensuite votre domaine dans « Settings > Domains », puis redéployez pour que le sitemap et les balises canonical utilisent ce domaine.
5. Déclarez le sitemap (`https://votre-domaine/sitemap.xml`) dans Google Search Console.

Coût de fonctionnement : toutes les pages sont statiques et servies depuis le CDN. Aucune fonction serveur n'est appelée en navigation normale, aucune base de données, aucun cron. Le plan gratuit de Vercel suffit pour démarrer.

Mentions légales : rédigées pour un éditeur particulier non professionnel, dont l'identité n'est pas publiée (LCEN) ; hébergeur Vercel Inc. et e-mail de contact renseignés. Si le site devient une activité rémunérée (publicité, affiliation), l'identité complète de l'éditeur (nom, adresse, SIREN) devient obligatoire.

---

## Architecture

```
app/                      Routes (App Router)
  page.tsx                Accueil
  simulateurs/            Catalogue + [slug] (page simulateur, image OG)
  categories/[slug]/      Pages catégories
  a-propos/ mentions-legales/ confidentialite/
  sitemap.ts robots.ts manifest.ts opengraph-image.tsx not-found.tsx
components/
  ui/                     Primitives d'interface (bouton, champ numérique, slider, infobulle…)
  simulators/             Interfaces des 8 simulateurs + coque commune (shell, toolbar, champs)
  charts/                 Graphiques (Recharts chargé à la demande) et barres HTML
  layout/                 En-tête, pied de page, thème, consentement
  search/                 Recherche Ctrl + K
  home/                   Sections interactives de l'accueil
  monetization/           Emplacements publicité et partenaires (désactivés)
lib/
  calculations/           Fonctions mathématiques pures, sans dépendance à React
  utils/                  Formatage fr-FR, analyse des saisies, recherche, encodage…
  analytics.ts consent.ts storage.ts site.ts og.tsx
data/                     Registre des simulateurs, catégories, configuration de monétisation
content/simulators/       Contenus éditoriaux (un fichier par simulateur)
hooks/                    État des simulateurs (URL, localStorage, analytics), animations
types/                    Types partagés
tests/                    Tests unitaires (Vitest) et e2e (playwright-core)
docs/                     Ajouter un simulateur, rapport de tests
```

Principe : un **registre central** (`data/simulators.ts`) décrit chaque simulateur (slug, titres, meta, catégorie, mots-clés, simulateurs liés). Les routes, le sitemap, la recherche, le catalogue, les catégories, le menu, le pied de page et le maillage interne sont générés à partir de ce registre. Voir [`docs/ajouter-un-simulateur.md`](ajouter-un-simulateur.md).

### Fonctionnalités communes à chaque simulateur

- Disposition en deux colonnes sur ordinateur, verticale sur mobile avec une barre de résultat flottante.
- Champs numériques au format français (virgule acceptée), sliders, infobulles accessibles au toucher, paramètres avancés repliables.
- Résultats mis à jour à chaque frappe, sans bouton « Calculer ».
- Boutons : exemples réalistes, réinitialisation, copie des résultats, partage par URL (généré seulement sur action de l'utilisateur), mémorisation facultative sur l'appareil, effacement.
- Graphiques avec tableau de données équivalent et annonce du résultat aux lecteurs d'écran.
- Contenu éditorial rendu côté serveur : explication, méthode et formules, exemple chiffré, limites, conseils, FAQ, sources, simulateurs complémentaires.

---

## SEO technique

- Pages pré-rendues en HTML statique : titre, contenu, simulateur avec ses valeurs par défaut et FAQ sont lisibles sans JavaScript.
- Titre et meta description uniques par page, un seul H1, hiérarchie H2/H3, URL courtes, balise canonical sur chaque page.
- `sitemap.xml` et `robots.txt` générés depuis le registre.
- Open Graph et Twitter Cards ; image de partage générée au build pour chaque simulateur.
- Fil d'Ariane visible + `BreadcrumbList`. `WebApplication` et `FAQPage` sur les simulateurs (contenu identique au texte visible), `ItemList` sur le catalogue, `CollectionPage` sur les catégories, `WebSite` sur l'accueil.
- Vraie réponse HTTP 404 pour toute adresse inconnue (`dynamicParams = false`), page 404 personnalisée.
- Les mots-clés cibles sont des hypothèses initiales, non issues d'une étude de volumes. L'obtention de résultats enrichis dans Google n'est pas garantie.

## Analytics (désactivé par défaut)

`lib/analytics.ts` : Google Analytics 4 n'est chargé que si `NEXT_PUBLIC_GA_ID` est défini **et** que l'utilisateur a accepté dans le bandeau. Événements prévus : `simulator_view`, `simulation_start`, `simulation_complete` (une fois, 2,5 s après la dernière modification), `simulation_reset`, `simulation_share`, `result_copy`, `search_used` (longueur de requête et nombre de résultats seulement), `related_simulator_click`, `affiliate_click`. Une liste blanche de paramètres empêche l'envoi de toute valeur saisie. Aucun événement n'est envoyé lors du déplacement d'un slider.

## Monétisation future (désactivée)

`data/monetization.ts` centralise la configuration : publicité display, offres partenaires (liste vide, aucun faux partenaire), génération de leads. Les composants `AdSlot` et `PartnerOffers` ne rendent rien tant que `enabled` vaut `false`. Une fois activés : espace réservé à hauteur fixe (pas de décalage de mise en page), mention « Publicité » / « Partenaires (liens commerciaux) », liens `rel="sponsored noopener"`, suivi `affiliate_click`.

## Confidentialité

Calculs locaux, aucune donnée financière envoyée à un serveur ou à l'analytics, stockage local facultatif (préfixe `cv:sim:`), effacement en un clic sur `/confidentialite`, aucun traceur non essentiel sans consentement, avertissements adaptés sur chaque simulateur.

## Accessibilité et performance

Navigation clavier complète, lien d'évitement, focus visible, libellés sur tous les champs, contrastes vérifiés (palette de graphiques validée pour le daltonisme), `prefers-reduced-motion` respecté, responsive dès 320 px. Polices auto-hébergées, Recharts chargé uniquement quand un graphique approche de l'écran, chaque simulateur dans son propre bundle. Mesures Lighthouse dans [`docs/rapport-tests.md`](rapport-tests.md).

---

## Décisions prises de façon autonome

1. **Next.js 16.5 sans Cache Components.** `create-next-app` active désormais Cache Components ; le site étant entièrement statique, le modèle SSG classique a été retenu car il permet de renvoyer un vrai code 404 sur les slugs inconnus sans middleware (donc sans coût d'exécution).
2. **Composants shadcn/ui écrits à la main** (même approche : Radix + Tailwind + cva) plutôt que générés par la CLI, pour ne garder que l'utile.
3. **Palette ajustée pour l'accessibilité** : texte secondaire `#5B6B80` au lieu de `#64748B` (contraste 5,3:1 sur le fond) ; le vert `#10B981` est réservé aux surfaces et graphiques, le texte vert utilise `#047857`. Mode sombre recalculé.
4. **Convention de capitalisation unique** : taux mensuel actuariel équivalent au taux annuel, versements en fin de mois (épargne, intérêts composés, placement du locataire).
5. **Coût de la voiture = coût économique** : décote + intérêts + frais d'utilisation. Le capital emprunté n'est jamais compté en plus du prix d'achat.
6. **Freelance : deux bases de calcul** (chiffre d'affaires en micro-entreprise, bénéfice au régime réel), taux modifiables. Valeurs par défaut sourcées (economie.gouv.fr, 2026).
7. **Heures supplémentaires** : distinction heures structurelles (contrat > 35 h) / heures ajoutées, répartition automatique ou manuelle, réduction de cotisations de 11,31 % et seuils (220 h, 7 500 €) signalés.
8. **Acheter ou louer : comparaison à budget égal**, celui qui dépense le moins place la différence ; aucun scénario n'est présenté comme meilleur par principe.
9. **E-commerce** : base HT, produit retourné remis en stock, frais d'une commande retournée considérés comme perdus (hypothèse prudente), ROAS calculé sur le prix TTC.
10. **Saisie numérique en texte** (`inputMode="decimal"`) plutôt que `type="number"`, pour accepter la virgule et les espaces.
11. **Lien de partage** : il contient les valeurs du simulateur (sans aucune donnée d'identité) et n'est généré qu'au clic, avec un avertissement.
12. **Une seule animation automatique** (le ticket du hero) ; les autres mouvements répondent à une action de l'utilisateur.

## Limites restantes

- Les règles fiscales et sociales évoluent : les taux par défaut (cotisations micro-entreprise 2026, 11,31 %, 7 500 €, 220 h, frais de notaire) doivent être revus au moins une fois par an. Les modèles restent simplifiés (pas de barème progressif de l'impôt, pas de TVA, pas de PTZ, pas de fiscalité de l'épargne).
- Les mentions légales supposent un éditeur particulier non professionnel. À revoir dès que la monétisation est activée.
- Pas de bandeau de consentement tant que GA4 n'est pas configuré (aucun traceur n'est alors déposé). Si d'autres outils sont ajoutés, il faudra étendre le gestionnaire de consentement.
- Les scores Lighthouse ont été mesurés en local sur un serveur `next start` ; ils sont à confirmer sur le domaine de production (CDN, compression, latence réelle).
- La page 404 des slugs inconnus est servie par Next.js ; aucune redirection n'est prévue pour d'éventuels anciens liens.
- Les contenus éditoriaux sont originaux mais devront être enrichis et actualisés au fil des retours de la Search Console.
