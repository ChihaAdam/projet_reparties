# Chat LLM — architecture microservices

Projet académique (Génie Logiciel et Système d'Information) réalisé en binôme : application web de chat avec un LLM, décomposée en services communiquant via REST, RMI et CORBA.

## Architecture

```
frontend (React)
      │  REST (HTTP/JSON)
      ▼
API Gateway (Java 8, JAX-RS + Jersey)
      │
      ├── RMI ───────► Auth Service (Java 8, JWT + bcrypt) ───┐
      │                                                       ├──► PostgreSQL (Docker)
      └── CORBA ─────► Model Service (Python, NVIDIA NIM) ────┘
```

Le frontend ne parle qu'à la Gateway. La Gateway vérifie les tokens JWT via l'Auth Service (RMI) et envoie les chats au Model Service (CORBA). Les deux services backend accèdent à PostgreSQL.

## Structure du dépôt

| Dossier | Contenu prévu |
| --- | --- |
| `frontend/` | React + TypeScript + Tailwind, Axios, TanStack Query, React Router |
| `gateway/` | Java 8, JAX-RS/Jersey, clients RMI et CORBA, filtre JWT, CORS |
| `auth-service/` | Java 8, interface RMI, bcrypt, JWT, table `user` |
| `model-service/` | Python, serveur CORBA, client NVIDIA NIM, tables `chat` et `message` |
| `database/` | `docker-compose.yml` de développement, `init.sql`, `.env.example` |
| `contracts/` | `.idl` du Model Service, interface RMI Java, spécification des endpoints REST |

## Avancement

- [x] Étape 0 — Initialisation du dépôt
- [x] Étape 1 — Contrats d'interface
- [x] Étape 2 — Base de données
- [x] Étape 3 — Auth Service
- [x] Étape 4 — Model Service
- [x] Étape 5 — API Gateway
- [x] Étape 3 — Auth Service
- [x] Étape 4 — Model Service
- [ ] Étape 5 — API Gateway
- [ ] Étape 6 — Frontend : base et authentification
- [ ] Étape 7 — Frontend : chats et messages
- [ ] Étape 8 — Intégration et documentation
- [ ] Étape 9 — Conteneurisation

Chaque étape est développée sur sa propre branche (`step-1-contracts`, `step-3-auth-service`, ...) et se termine par des commits atomiques au format Conventional Commits.

## Prérequis (à confirmer lors des étapes concernées)

- JDK 1.8 et Maven pour la Gateway et l'Auth Service
- Node.js et npm pour le frontend
- Python 3.11+ pour le Model Service
- Docker et Docker Compose pour PostgreSQL

## Lancement

Les instructions de lancement et les exemples de requêtes seront ajoutés aux étapes 8 et 9.

## Règles du dépôt

- Les fichiers `.env` ne sont jamais versionnés ; seuls les `.env.example` sont committés.
- Aucun secret, mot de passe en clé ou jeton dans le code, les logs ou les commits.
- Pas de commentaires superflus dans le code.
