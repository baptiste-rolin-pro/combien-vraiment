<div align="center">

# 💶 Combien Vraiment ?

**Comprenez vos dépenses. Prenez de meilleures décisions.**

Huit simulateurs financiers gratuits, simples et sans inscription,<br>
pour répondre aux questions d'argent du quotidien.

### 👉 [Essayer le site : combien-vraiment.vercel.app](https://combien-vraiment.vercel.app)

[![Déployer sur Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/baptiste-rolin-pro/combien-vraiment)

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Gratuit](https://img.shields.io/badge/100%25-gratuit-10B981)
![Sans compte](https://img.shields.io/badge/sans-compte-10B981)

<img src="docs/images/accueil.png" alt="Page d'accueil de Combien Vraiment" width="820">

</div>

---

## ✨ Ce que vous pouvez calculer

| | Question | Ce que vous obtenez |
| :---: | --- | --- |
| 🚗 | **Combien coûte vraiment votre voiture ?** | Le coût par mois et au kilomètre : décote, carburant, assurance, entretien |
| 💼 | **Quel chiffre d'affaires pour quitter son CDI ?** | Le CA et le taux journalier à viser pour le revenu net souhaité |
| ⏰ | **Combien rapportent vos heures supplémentaires ?** | Le montant brut et net, majorations de 25 % et 50 % comprises |
| 🏠 | **Faut-il acheter ou louer son logement ?** | Le patrimoine constitué dans chaque cas, à budget mensuel égal |
| 🎯 | **Combien épargner pour atteindre votre objectif ?** | Le versement mensuel nécessaire, ou le temps qu'il vous faudra |
| 📺 | **Combien vous coûtent vraiment vos abonnements ?** | Leur coût réel sur 1, 5 et 10 ans |
| 📈 | **Intérêts composés** | L'évolution de votre capital, avant et après inflation |
| 🛒 | **Votre boutique en ligne est-elle rentable ?** | Marge par commande, seuil de rentabilité, CAC et ROAS |

<div align="center">
<img src="docs/images/simulateur.png" alt="Exemple : le simulateur du coût d'une voiture" width="820">
</div>

## 🤝 Pourquoi c'est agréable à utiliser

- **Résultats instantanés** : ils se mettent à jour pendant que vous tapez, pas de bouton « Calculer ».
- **Rien à installer, aucun compte** : tout se passe dans votre navigateur.
- **Vos chiffres restent chez vous** : aucune donnée financière n'est envoyée à un serveur.
- **Exemples prêts à l'emploi** : un clic pour remplir le simulateur avec un cas réaliste.
- **Partage facile** : copiez vos résultats ou envoyez un lien vers votre simulation.
- **Expliqué clairement** : méthode, exemple chiffré, limites et FAQ sous chaque simulateur.
- **Pour tout le monde** : mobile, mode sombre, navigation au clavier, lecteurs d'écran.

---

## 🚀 Mettre le site en ligne (sans coder)

1. Cliquez sur le bouton **Déployer sur Vercel** en haut de cette page.
2. Connectez-vous avec votre compte GitHub et validez : le site est en ligne en 2 minutes.
3. *(Facultatif)* Dans Vercel, ajoutez votre nom de domaine dans **Settings › Domains**.

Le plan gratuit de Vercel suffit : toutes les pages sont statiques, sans base de données.

> [!NOTE]
> Les mentions légales sont rédigées pour un site édité par un particulier, à titre non
> professionnel (identité non publiée, comme le permet la LCEN). Si vous activez la publicité
> ou l'affiliation, ajoutez l'identité complète de l'éditeur dans `app/mentions-legales/page.tsx`.

## 💻 Le lancer sur votre ordinateur

Il vous faut [Node.js](https://nodejs.org) (version 20.9 ou plus récente).

```bash
git clone https://github.com/baptiste-rolin-pro/combien-vraiment.git
cd combien-vraiment
npm install
npm run dev
```

Ouvrez ensuite **http://localhost:3000** dans votre navigateur. 🎉

## ⚙️ Réglages facultatifs

Copiez `.env.example` en `.env.local` pour personnaliser :

| Variable | À quoi ça sert |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | L'adresse de votre site (pour Google et les aperçus de partage) |
| `NEXT_PUBLIC_GA_ID` | Votre identifiant Google Analytics. Vide = aucun suivi, aucun bandeau cookies |

## ➕ Ajouter un simulateur

Le guide pas à pas est ici : [docs/ajouter-un-simulateur.md](docs/ajouter-un-simulateur.md).

---

## 📚 Pour aller plus loin

- [Documentation technique complète](docs/technique.md) : stack, architecture, SEO, analytics, choix de conception, limites.
- [Rapport de tests](docs/rapport-tests.md) : tests unitaires, tests de bout en bout, scores Lighthouse.

<div align="center">
<sub>Les simulateurs donnent des estimations à titre indicatif. Ils ne remplacent pas l'avis d'un professionnel.</sub>
</div>
