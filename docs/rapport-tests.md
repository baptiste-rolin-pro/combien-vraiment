# Rapport de tests

Date : 12 décembre 2026. Environnement : Node 22.23, Next.js 16.5.1 (build de production servi par `next start`), Chrome 1.63 piloté par Playwright, Lighthouse (profil mobile par défaut, limitation CPU ×4 simulée).

## Synthèse

| Vérification | Résultat |
| --- | --- |
| Tests unitaires Vitest | **86 / 86 réussis** (2 fichiers) |
| TypeScript `strict` (`tsc --noEmit`) | 0 erreur |
| ESLint (Next.js Core Web Vitals + TypeScript) | 0 erreur, 0 avertissement |
| Build de production | Réussi : 34 pages statiques, dont 8 simulateurs, 6 catégories, 9 images Open Graph |
| Tests fonctionnels (`npm run test:e2e`) | **25 / 25 réussis** |
| Erreurs JavaScript dans le navigateur | Aucune sur les pages testées |

## Tests unitaires (`tests/`)

**`calculations.test.ts`** (52 tests) : pour chaque simulateur, un cas standard calculé à la main, des invariants et des cas limites.

- Voiture : total, mensuel, annuel, coût au km ; absence de double comptage prix d'achat / capital emprunté ; somme de la répartition = total ; durée non entière ; durée ou kilométrage nuls ; revente supérieure au prix ; valeurs extrêmes.
- Freelance : bases chiffre d'affaires et bénéfice ; reconstitution exacte du CA par la répartition ; taux cumulés ≥ 100 % ; aucun jour facturable ; valeurs extrêmes.
- Heures supplémentaires : taux horaire à 35 h et 39 h (heures structurelles) ; répartition automatique 25 % / 50 % ; taux personnalisés ; coefficient net plafonné à 1 ; alertes contingent et plafond d'exonération ; durée nulle.
- Acheter ou louer : mensualité de référence (200 000 € à 3,5 % sur 20 ans = 1 159,92 €) ; financement des frais de notaire ; remboursement complet du prêt et cohérence des intérêts ; cas sans crédit vérifiable à la main ; point d'équilibre absent ; placement des écarts de trésorerie ; erreurs de saisie ; taux négatifs.
- Intérêts composés : la capitalisation mensuelle actuarielle redonne exactement le rendement annuel ; rendement nul ; formule fermée = simulation ; inflation ; rendement négatif.
- Objectif d'épargne : versement nécessaire (avec et sans rendement), durée minimale entière, objectif déjà atteint, trois cas impossibles.
- Abonnements : conversion annuel → mensuel, totaux 1/5/10 ans, économies, répartition, liste vide, montants invalides.
- E-commerce : harmonisation HT/TTC, marges, seuil de rentabilité (vérifié de part et d'autre du seuil), CAC max, ROAS, retours, commission sur TTC, produit non rentable, prix nul.
- Chaque groupe vérifie qu'aucune sortie ne contient `NaN` ou `Infinity` pour des entrées 0, négatives, très grandes, `NaN` ou infinies.

**`utils.test.ts`** (34 tests) : analyse des saisies françaises (`1 234,56`, `1.234,56`, `−3,5`, rejets), formatage fr-FR (euros, pourcentages, montants compacts, durées), division sûre, taux actuariel, recherche insensible aux accents et à la casse, encodage base64url UTF-8, codec des paramètres (bornage, options inconnues, aller-retour URL), cohérence du registre (slugs uniques, liens valides, longueur des meta, six simulateurs mis en avant).

Correctifs apportés grâce aux tests : bornage de la durée de détention de la voiture (une durée extrême saturait la mémoire), bornage des taux à 1 000 % pour éviter les dépassements numériques.

## Tests fonctionnels (`tests/e2e/smoke.mjs`)

Codes HTTP (200 sur les pages, **404 réel** sur les adresses inconnues) ; HTML serveur avec un seul H1, canonical, données structurées, FAQ et résultat par défaut ; mise à jour du résultat pendant la saisie ; message d'erreur et conservation de la dernière valeur valide ; lien de partage et restauration des valeurs ; copie des résultats ; mémorisation locale et restauration après rechargement ; réinitialisation ; exemples ; effacement des données locales ; recherche Ctrl + K avec navigation au clavier ; désactivation d'un abonnement et économies ; objectif d'épargne impossible ; aucune erreur JavaScript.

Vérifications manuelles complémentaires (captures d'écran) : accueil et simulateurs en 1 440 px et 390 px, modes clair et sombre ; mode manuel des heures supplémentaires ; partage d'une liste d'abonnements modifiée ; taux freelance impossibles ; bascule de thème.

## Audit SEO automatisé (HTML servi)

15 pages contrôlées : un H1 par page, titre et meta description présents et uniques, JSON-LD valide (analysé sans erreur) sur toutes les pages.

## Lighthouse (mobile, mesuré en local)

| Page | Performance | Accessibilité | Bonnes pratiques | SEO |
| --- | --- | --- | --- | --- |
| `/` | 97 à 98 | 100 | 100 | 100 |
| `/simulateurs` | 93 | 100 | 100 | 100 |
| `/simulateurs/cout-voiture` | 85 à 98 selon les passages (95 et 98 sur les deux derniers) | 100 | 100 | 100 |
| `/simulateurs/achat-ou-location` | 96 | 100 | 100 | 100 |
| `/simulateurs/cout-abonnements` | 95 | 100 | 100 | 100 |

LCP 0,8 à 1,0 s, CLS 0 sur toutes les pages. La performance varie surtout avec le temps de blocage (hydratation du simulateur) sur une machine de test à deux cœurs. Le chargement différé de Recharts a fait passer la page « Acheter ou louer » de 83 à 96. Ces scores restent à confirmer en production (CDN, compression Brotli, latence réelle).
