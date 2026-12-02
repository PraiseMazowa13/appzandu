# Configuration Vite standard

`vite.config.ts` utilise directement Vite et les plugins publics de TanStack Start, React, Tailwind CSS, `vite-tsconfig-paths` et Nitro. Aucun plugin de configuration Lovable n'est nécessaire.

## Commandes conservées

- `bun install --frozen-lockfile` : installer les dépendances.
- `bun run dev` : démarrer le développement sur le port 8080.
- `bun run build` : produire les fichiers de déploiement.
- `bun run preview` : consulter la compilation localement.

TanStack Start conserve ses routes, fonctions serveur et l'entrée personnalisée `src/server.ts`. L'authentification, le panier et les règles métier ne sont pas modifiés.

## Cibles de déploiement

- **Hors environnement Lovable** : Nitro utilise `vercel` par défaut et produit les fichiers attendus par Vercel.
- **Dans l'environnement hébergé actuel** : la détection par `LOVABLE_SANDBOX` ou `DEV_SERVER__PROJECT_PATH` sélectionne le preset standard `cloudflare-module`, avec les fichiers serveur dans `dist/server` et publics dans `dist/client`. Ce test d'environnement n'importe aucun paquet propriétaire.
- **Autre hébergement externe** : définir `NITRO_PRESET` avec un preset pris en charge par Nitro. Cette variable ne remplace pas la cible de l'environnement hébergé actuel.

Nitro n'est activé que pour la compilation, comme précédemment. Les protections d'import des fichiers serveur et la déduplication de React et TanStack Query sont conservées.

## Variables d'environnement

Vite charge les fichiers `.env` correspondant au mode choisi. Les variables fournies par l'hébergeur restent prioritaires. Les variables sans préfixe sont disponibles au serveur ; seules celles préfixées `VITE_` sont intégrées au navigateur.

Ne jamais préfixer un secret par `VITE_`. Les clés privées, mots de passe et secrets OAuth restent exclusivement côté serveur. Aucun secret n'est écrit dans cette configuration.

## Limites de cette étape

Ce changement retire uniquement `@lovable.dev/vite-tanstack-config`. Il ne migre ni les comptes ni les données ni les secrets du backend actuel. Un déploiement externe demande toujours un backend et des variables serveur accessibles à cet hébergement ; la clé privée interne de Lovable Cloud ne devient pas exportable.

Les outils spécifiques à l'éditeur fournis par l'ancien plugin (annotations de composants, passerelle de développement, télémétrie et proxy d'assets de prévisualisation) ne sont pas réinstallés. Les images déjà utilisées par la boutique gardent leurs adresses existantes.

## Vérifications effectuées

La compilation automatique est passée sans erreur. Les configurations développement et compilation ont été chargées, avec vérification de l'absence de plugins Lovable et de l'exposition exclusive des variables `VITE_*`.

Le parcours accueil → fiche d'un produit réel → ajout au panier → bouton « Passer la commande » a été testé dans le navigateur sans erreur JavaScript ; les images et le formulaire de connexion s'affichent correctement. Aucun compte ni commande n'a été créé, et aucun déploiement Vercel réel n'a été effectué.

Un rechargement complet de la commande avec un panier déjà enregistré produit un avertissement d'hydratation entre le total serveur et le total local ; le panier reste affiché. La logique existante du panier n'a pas été modifiée dans cette étape.