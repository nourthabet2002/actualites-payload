# Actualités (projet d'apprentissage)

Mini-site d'actualités d'un fabricant **fictif** de dispositifs médicaux, réalisé avec Payload CMS 3, Next.js 16 et SQLite pour apprendre le back office et le back-end.

## Versions

Ce projet utilise Payload 3.90.2, la dernière version compatible avec Node.js 20.17.

> **Pour un vrai projet**, il est recommandé de passer à Node.js 24 LTS et à la dernière version de Payload, afin de recevoir les correctifs récents, notamment de sécurité.

Avec ces versions, `npm audit` signale des failles connues dans certaines dépendances. Le site n'est donc accessible que depuis cet ordinateur (`localhost`) : ne le mettez pas en ligne sans avoir fait cette mise à jour. N'utilisez pas `npm audit fix --force`, qui peut casser le projet.

## Démarrage

1. Installer les dépendances : `npm install`
2. Copier `.env.example` sous le nom `.env`, puis remplacer les valeurs. Ce fichier contient des secrets : il ne doit jamais être ajouté à Git.
3. Lancer le site : `npm run dev`

- Site : http://localhost:3000/actualites
- Back office : http://localhost:3000/admin

Sur une base neuve, le premier compte créé dans `/admin` devient admin. `Ctrl + C` dans le terminal arrête le serveur.

## Rôles

- **Visiteur :** lit les articles publiés.
- **Éditeur :** ajoute des images, crée des articles et propose des modifications, toujours en brouillon.
- **Admin :** publie, dépublie, supprime, modifie les images et gère les comptes.

Gardez toujours au moins un admin : rien n'empêche le dernier de supprimer son compte.

## Où trouver quoi

- `src/payload.config.ts` : réglage central de Payload
- `src/database.ts` : choix de la base de données
- `src/collections/` : utilisateurs, médias, articles
- `src/access/roles.ts` : qui a le droit de faire quoi
- `src/hooks/` : code lancé avant chaque enregistrement d'article
- `src/lib/` : lecture des articles, langues et dates pour le site
- `src/components/` : morceaux de page réutilisables
- `src/app/(frontend)/` : pages du site
- `src/app/(payload)/` : back office et API, générés par Payload (à ne pas modifier)

Après un changement de collection, lancez `npm run generate:types` et `npm run generate:importmap`, puis `npm run typecheck` pour vérifier le code.

## API REST

Adresse de base : `http://localhost:3000/api`. Sans connexion, seuls les articles publiés sont renvoyés.

- `/articles` : la liste, du plus récent au plus ancien, 10 par page
- `/articles/2` : un article, par son `id`
- `/articles?locale=en` : textes en anglais, ou en français si la traduction manque
- `/articles?where[categorie][equals]=salons` : filtrer (`salons`, `certifications`, `entreprise`)
- `/articles?where[slug][equals]=mon-article` : trouver un article par son adresse
- `/articles?sort=datePublication` : trier du plus ancien au plus récent
- `/articles?limit=5&page=2` : la deuxième page de 5 articles
- `/articles?select[titre]=true&select[slug]=true` : ne recevoir que certains champs

On combine les options avec `&`.

## Sauvegarde

Git ne contient ni les articles ni les images. Pour les sauvegarder, arrêtez le serveur et copiez `actualites.db` et le dossier `media/`.

### Avant d'ajouter une collection

En développement, Payload adapte seul la structure de la base. Avec ces versions et SQLite, cette mise à jour peut échouer à l'ajout d'une collection (`no such column: ..._id` sur `payload_locked_documents_rels`). Faites donc une sauvegarde avant ce type de changement.

Cette table ne contient que des verrous temporaires (« untel modifie cette fiche »). En cas d'erreur, serveur arrêté, supprimez `payload_locked_documents_rels` et `__new_payload_locked_documents_rels` : Payload recrée la première au démarrage.

## Passer à PostgreSQL

1. Installer `@payloadcms/db-postgres`, dans la même version que `payload`.
2. Remplacer l'adaptateur dans `src/database.ts` (le code est donné en commentaire).
3. Mettre l'adresse PostgreSQL dans `DATABASE_URL`, dans `.env`.

Le reste du code ne change pas. Les données ne sont pas transférées automatiquement. En production, la structure de la base se met à jour avec les migrations de Payload (`npm run payload migrate:create`, puis `npm run payload migrate`). Ce passage n'a pas encore été testé.
