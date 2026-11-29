# Bavard — architecture microservices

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

Le frontend ne parle qu'à la Gateway. La Gateway vérifie les access tokens JWT via l'Auth Service (RMI) et envoie les chats au Model Service (CORBA). Les deux services backend accèdent à PostgreSQL. L'Auth Service est le seul à connaître le secret JWT : il signe les access/refresh tokens et vérifie ceux que la Gateway lui transmet via RMI. Le refresh token est stateless (JWT) et stocké dans un cookie `HttpOnly` géré par la Gateway.

## Structure du dépôt

| Dossier | Contenu |
| --- | --- |
| `frontend/` | React + TypeScript + Tailwind, Axios, TanStack Query, React Router |
| `gateway/` | Java 8, JAX-RS/Jersey, clients RMI et CORBA, filtre JWT, CORS |
| `auth-service/` | Java 8, interface RMI, bcrypt, JWT, table `user` |
| `model-service/` | Python, serveur CORBA, client NVIDIA NIM, tables `chat` et `message` |
| `database/` | `docker-compose.yml` de développement, `init.sql`, `.env.example` |
| `contracts/` | `.idl` du Model Service, interface RMI Java, spécification des endpoints REST |

La documentation de chaque module (`frontend/README.md`, `gateway/README.md`, `auth-service/README.md`, `model-service/README.md`, `database/README.md`, `contracts/README.md`) détaille ses dépendances, sa configuration et ses tests.

## Avancement

- [x] Étape 0 — Initialisation du dépôt
- [x] Étape 1 — Contrats d'interface
- [x] Étape 2 — Base de données
- [x] Étape 3 — Auth Service
- [x] Étape 4 — Model Service
- [x] Étape 5 — API Gateway
- [x] Étape 6 — Frontend : base et authentification
- [x] Étape 7 — Frontend : chats et messages
- [x] Étape 8 — Intégration et documentation
- [x] Étape 9 — Conteneurisation

Chaque étape est développée sur sa propre branche (`step-1-contracts`, `step-3-auth-service`, ...) et se termine par des commits atomiques au format Conventional Commits.

## Prérequis

| Composant | Version / outil |
| --- | --- |
| Gateway et Auth Service | **JDK 1.8** (`javac`, `idlj`) et Maven 3 |
| Model Service | Python 3.11+, `pip`, omniORBpy et `omniidl` |
| Frontend | Node.js 20.19+ et npm |
| Base de données | Docker avec Docker Compose v2 |
| LLM | Une clé API NVIDIA NIM |

Le JDK 8 est impératif pour Java : CORBA (`org.omg.CORBA`, `idlj`) a été retiré du JDK à partir de la version 11. Vérifier la version active avec `java -version` et `javac -version` avant de compiler. omniORBpy n'est pas distribué sur PyPI : installer le paquet système `python3-omniorb` (Debian/Ubuntu) ou compiler depuis les sources, puis vérifier que `omniidl` et `omniORB` sont accessibles depuis l'environnement Python utilisé.

## Configuration initiale

Dans chacun des cinq modules `database/`, `auth-service/`, `model-service/`, `gateway/` et `frontend/`, copier `.env.example` vers `.env` puis renseigner les valeurs :

```
cp .env.example .env
```

Valeurs obligatoires à remplacer : `DB_PASSWORD` (cohérent dans les trois modules concernés), `JWT_SECRET` (au moins 32 octets aléatoires) et `NIM_API_KEY`. Les valeurs `change_me` et `remplace_par_...` des exemples sont des placeholders : ne jamais lancer la stack avec elles. En particulier, le placeholder JWT passe la validation de longueur, il doit donc être remplacé par une valeur réellement aléatoire. Les fichiers `.env` ne sont jamais versionnés.

Cohérence à respecter entre les modules :

| À faire correspondre | Variables |
| --- | --- |
| Accès PostgreSQL | `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` dans `database/`, `auth-service/` et `model-service/` |
| Registre RMI | `RMI_PORT` (Auth Service) = `AUTH_RMI_PORT` (Gateway), `RMI_HOST` joignable depuis la Gateway |
| Endpoint CORBA | `CORBA_PORT` (Model Service) = port de `MODEL_CORBA_URL` (Gateway), `CORBA_HOST` joignable depuis la Gateway |
| Port HTTP | `GATEWAY_PORT` = port de `VITE_API_BASE_URL` (frontend, `8080` par défaut) |
| CORS | `CORS_ALLOWED_ORIGIN` = origine exacte du frontend (`http://localhost:5173` par défaut) |

En local, les valeurs par défaut des `.env.example` sont cohérentes : PostgreSQL `5432`, RMI `1099`, CORBA `2809`, Gateway `8080`, frontend `5173`. La Gateway ne lit pas son `.env` elle-même : il faut exporter ses variables dans le shell qui la lance (voir ci-dessous). L'Auth Service et le Model Service chargent leur `.env` au démarrage ; Vite charge celui du frontend.

## Lancement de la stack (Docker Compose)

Depuis la racine du dépôt :

```
cp .env.example .env
docker compose up --build
```

Renseigner `DB_PASSWORD`, `JWT_SECRET` (32 octets minimum) et `NIM_API_KEY` dans `.env` avant le lancement.

Le frontend est ensuite disponible sur `http://localhost:5173` et la Gateway sur `http://localhost:8080`. Le premier démarrage attend que PostgreSQL soit prêt avant d'appliquer `database/init.sql` via le volume initialisé. **Renommer `DB_NAME` sur un volume existant ne recrée pas la base** : il faut soit conserver le nom d'origine, soit repartir d'un volume vide avec `docker compose down -v`. Pour arrêter la stack : `docker compose down`.

Les ports RMI et CORBA restent internes au réseau Docker `bavard`. La Gateway résout l'Auth Service par son nom de service et l'endpoint RMI annoncé (`java.rmi.server.hostname`) est `auth-service`. Le Model Service écoute sur un endpoint CORBA fixe (`0.0.0.0:<CORBA_PORT>`) et la Gateway utilise la référence `corbaloc:iiop:model-service:<CORBA_PORT>/ModelService`, sans Naming Service. Les stubs Java et Python sont générés dans les images depuis `contracts/model-service.idl`, et le jar partagé `contracts/auth-api` est installé lors du build.

`VITE_API_BASE_URL` est intégré au bundle du frontend au moment du build : il est construit depuis `GATEWAY_PORT` (par défaut `http://localhost:8080`). Si `FRONTEND_PORT` ou `GATEWAY_PORT` change, adapter `CORS_ALLOWED_ORIGIN` dans `.env` pour qu'il corresponde à l'URL réellement utilisée dans le navigateur. Les services ne lisent pas de fichier `.env` dans leurs images : Compose injecte les variables depuis le `.env` racine, ce qui évite d'embarquer des secrets.

## Ordre de lancement (local)

Ordre à respecter : base → contrats → Auth Service → Model Service → Gateway → frontend. Les services sont lancés dans des terminaux distincts ; les chemins sont donnés depuis la racine du dépôt.

**1. Base de données**

```
cd database
docker compose up -d --wait
```

`init.sql` est appliqué au premier démarrage du volume. Pour repartir d'une base vide : `docker compose down -v` (supprime le volume).

**2. Jar partagé des contrats RMI** (une seule fois, depuis la racine)

```
mvn -f contracts/auth-api/pom.xml install
```

**3. Auth Service**

```
cd auth-service
mvn package
java -jar target/auth-service-0.1.0-SNAPSHOT.jar
```

**4. Model Service**

```
cd model-service
python -m venv .venv
.venv\Scripts\Activate.ps1      # Windows PowerShell ; .venv/Scripts/activate.bat sur Cmd ; . .venv/bin/activate sur Unix
python -m pip install -r requirements.txt
omniidl -bpython -Cgenerated ../contracts/model-service.idl
$env:PYTHONPATH="generated"     # Windows PowerShell ; PYTHONPATH=generated sur Unix
python -m src.server
```

Les stubs Python sont générés localement dans `generated/` (ignoré par Git). Le serveur affiche la référence `corbaloc` sur laquelle il écoute ; elle doit être identique à `MODEL_CORBA_URL` de la Gateway.

**5. API Gateway** (les variables d'environnement doivent être exportées)

```
cd gateway
mvn package
# Bash :
set -a && . ./.env && set +a
# Windows PowerShell, depuis gateway/ :
Get-Content .env | Where-Object { $_ -and $_ -notmatch '^#' } | ForEach-Object { $k, $v = $_ -split '=', 2; [Environment]::SetEnvironmentVariable($k, $v) }
java -jar target/gateway-0.1.0-SNAPSHOT.jar
```

Les stubs Java CORBA sont générés automatiquement par `idlj` pendant `mvn package`. La Gateway démarre même si les services distants ne sont pas encore prêts : les appels RMI/CORBA sont résolus au premier usage.

**6. Frontend**

```
cd frontend
npm install
npm run dev
```

Ouvrir ensuite <http://localhost:5173>. Le bouton principal de la page d'accueil mène à l'inscription, puis à l'espace de chat.

## Exemples de requêtes

Toutes les routes sont préfixées par `/api`. Le contrat complet (corps, statuts, codes d'erreur) est dans [`contracts/rest-api.md`](contracts/rest-api.md).

```bash
BASE=http://localhost:8080

# Inscription (201) : {"accessToken":"...","userId":1,"username":"alice"} + cookie refresh
curl -i -c cookies.txt -X POST "$BASE/api/auth/register" \
  -H 'Content-Type: application/json' \
  -d '{"username":"alice","email":"alice@example.com","password":"motdepasse123"}'

# Connexion (200) : même forme de réponse
curl -i -c cookies.txt -X POST "$BASE/api/auth/login" \
  -H 'Content-Type: application/json' \
  -d '{"email":"alice@example.com","password":"motdepasse123"}'

# Refresh (200) : utilise le cookie refresh HttpOnly
TOKEN=$(curl -s -b cookies.txt -c cookies.txt -X POST "$BASE/api/auth/refresh" | jq -r '.accessToken')
AUTH="Authorization: Bearer $TOKEN"

# Liste des chats (200)
curl -i "$BASE/api/chats" -H "$AUTH"

# Création d'un chat (201) : {"id":1,"title":"Mon chat","createdAt":...}
curl -i -X POST "$BASE/api/chats" -H "$AUTH" \
  -H 'Content-Type: application/json' -d '{"title":"Mon chat"}'

# Historique d'un chat (200) : chat + tableau "messages"
curl -i "$BASE/api/chats/1" -H "$AUTH"

# Envoi d'un message (201) : message de l'assistant, réponse non streamée
curl -i -X POST "$BASE/api/chats/1/messages" -H "$AUTH" \
  -H 'Content-Type: application/json' -d '{"content":"Bonjour"}'
```

Toutes les erreurs ont la forme `{ "error": { "code": "...", "message": "..." } }` : `VALIDATION_ERROR` (400), `INVALID_CREDENTIALS` / `INVALID_TOKEN` / `TOKEN_EXPIRED` (401), `FORBIDDEN` (403), `EMAIL_ALREADY_EXISTS` (409), `CHAT_NOT_FOUND` (404), `LLM_ERROR` (502), `INTERNAL_ERROR` (500).

## Tests et vérification de bout en bout

Commandes de test de chaque module (aucune ne nécessite de service externe : les appels distants sont remplacés par des doubles) :

```
mvn -f contracts/auth-api/pom.xml install
(cd auth-service && mvn test)
(cd gateway && mvn test)
(cd model-service && python -m unittest discover -s tests -v)
(cd frontend && npm test && npm run build)
```

Scénario de vérification manuelle après le lancement complet :

1. `GET http://localhost:8080/api/chats` sans en-tête → **401** `INVALID_TOKEN` (le filtre JWT protège bien la route).
2. `POST /api/auth/register` avec un nouvel email → **201** et un token ; vérifier la ligne dans `"user"` via `docker compose -f database/docker-compose.yml exec postgres psql -U chat_user -d bavard -c 'SELECT id, username, email FROM "user";'` (le mot `user` est réservé, d'où les guillemets).
3. `POST /api/auth/login` avec le même email et un mauvais mot de passe → **401** `INVALID_CREDENTIALS`.
4. `GET /api/chats` avec le token avant tout envoi → aucun chat n'est créé par le bouton « Nouveau chat » du frontend.
5. `POST /api/chats` avec `{ "content": "Bonjour" }` → **201** avec un chat dont le `title` est généré depuis le premier message et les messages `user`/`assistant` ; `GET /api/chats` liste alors ce chat.
6. `GET /api/chats/{id}` avec un autre utilisateur → **403** `FORBIDDEN`.
7. `POST /api/chats/{id}/messages` → **201** avec un message `assistant` ; `GET /api/chats/{id}` contient alors les messages, mais aucun message `system`.
8. Dans le navigateur, « Nouveau chat » ouvre une conversation vide sans ligne en base ; l'envoi du premier message affiche « waiting... », puis redirige vers le chat enregistré avec son titre généré.

## Dépannage

| Symptôme | Cause probable |
| --- | --- |
| `ClassNotFoundException: org.omg.CORBA...` ou `idlj` introuvable | JDK 11+ actif ; passer à JDK 8 (`JAVA_HOME`) |
| `401 INVALID_TOKEN` juste après la connexion | Token expiré (`JWT_EXPIRATION_SECONDS`, 3600 s par défaut) ou secret JWT modifié ; se reconnecter |
| `500 INTERNAL_ERROR` sur `/auth/*` | Auth Service arrêté, registre RMI injoignable (`AUTH_RMI_HOST`/`AUTH_RMI_PORT`) ou PostgreSQL non prêt |
| `500 INTERNAL_ERROR` sur `/chats*` | Model Service arrêté ou décalage entre `CORBA_PORT` et le port de `MODEL_CORBA_URL` |
| `500` persistante après le redémarrage d'un service distant | La Gateway met en cache la référence RMI/CORBA : redémarrer la Gateway |
| Erreur CORS dans le navigateur | `CORS_ALLOWED_ORIGIN` ne correspond pas exactement à l'origine du frontend |
| `502 LLM_ERROR` | `NIM_API_KEY` invalide, modèle indisponible, quota dépassé ou délai `LLM_TIMEOUT_SECONDS` écoulé |
| `404 CHAT_NOT_FOUND` / `403 FORBIDDEN` | Identifiant de chat inexistant ou appartenant à un autre utilisateur |
## Règles du dépôt

- Les fichiers `.env` ne sont jamais versionnés ; seuls les `.env.example` sont committés.
- Aucun secret, mot de passe en clé ou jeton dans le code, les logs ou les commits.
- Pas de commentaires superflus dans le code.
