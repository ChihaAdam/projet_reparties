# Base de données (développement)

PostgreSQL local via Docker Compose, initialisé par `init.sql` au premier démarrage du volume.

## Lancement

```
cd database
cp .env.example .env
docker compose up -d
```

Le fichier `.env` n'est pas versionné. Pour repartir d'une base vide (et réappliquer `init.sql`) :

```
docker compose down -v
```

## Schéma

| Table | Colonnes | Utilisateur |
| --- | --- | --- |
| `"user"` | `id`, `username`, `password` (hash bcrypt), `email` (unique), `created_at` | Auth Service |
| `chat` | `id`, `user_id` (FK `"user"`), `title`, `created_at` | Model Service |
| `message` | `id`, `chat_id` (FK `chat`), `author`, `content`, `created_at` | Model Service |

Champs ajoutés au modèle minimal : `created_at` sur les trois tables et `title` sur `chat` (valeur par défaut `"Nouveau chat"`). Contrainte ajoutée : `username` est unique. Les identifiants sont des `BIGSERIAL`, soit des entiers 64 bits compatibles avec le `long long` de l'IDL et le `long` Java.

`user` étant un mot réservé PostgreSQL, le nom de table doit rester entre guillemets dans toutes les requêtes. `author` accepte uniquement `user` et `assistant` ; le message système n'est pas stocké.

Un chat créé par l'API peut rester sans message jusqu'au premier envoi : la cardinalité 1..N est appliquée côté Model Service, pas par une contrainte SQL.

## Variables d'environnement

Voir `.env.example`. `DB_HOST` est utilisé par les services applicatifs ; le Compose de développement utilise uniquement `DB_NAME`, `DB_USER`, `DB_PASSWORD` et `DB_PORT`.
