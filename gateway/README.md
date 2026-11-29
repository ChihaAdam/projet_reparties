# API Gateway

Point d'entrée REST de l'application : JAX-RS/Jersey sur Java 8, serveur Grizzly intégré. La Gateway ne parle qu'aux deux services backend : Auth Service via RMI, Model Service via CORBA. Elle ne connaît pas le secret JWT.

## Dépendances

- `contracts/auth-api` : interface RMI `AuthService`, `Session`, `AuthException` (jar Maven partagé).
- `contracts/model-service.idl` : interface CORBA `Model.ChatService`. Les stubs Java sont générés à chaque build par `idlj` dans `target/generated-sources/idl` et ne sont pas versionnés.
- `contracts/rest-api.md` : contrat des endpoints implémentés ici.

Les étapes 3 (Auth Service) et 4 (Model Service) fournissent les serveurs distants : la Gateway compile et démarre sans eux ; le client RMI est résolu au premier appel d'authentification et la référence CORBA au premier appel de chat. Ces appels renvoient `INTERNAL_ERROR` (500) tant que les services distants ne sont pas disponibles.

## Prérequis

- JDK 1.8 (`javac`, `idlj`) et Maven.
- Auth Service démarré avec son registre RMI, Model Service démarré avec son endpoint CORBA fixe.

## Build et lancement

```
mvn -f ../contracts/auth-api/pom.xml install
cd gateway
cp .env.example .env
# La Gateway ne charge pas .env : sans export, les valeurs par défaut sont utilisées.
set -a && . ./.env && set +a
mvn package
java -jar target/gateway-0.1.0-SNAPSHOT.jar
```

Le fichier `.env` n'est pas versionné ; les variables peuvent aussi être passées directement à la JVM (`-DGATEWAY_PORT=...`) ou à l'environnement. Le jar produit est exécutable (dépendances incluses).

Tests :

```
mvn test
```

## Variables d'environnement

| Variable | Rôle | Valeur par défaut |
| --- | --- | --- |
| `GATEWAY_PORT` | Port HTTP d'écoute | `8080` |
| `AUTH_RMI_HOST` | Hôte du registre RMI du Auth Service | `localhost` |
| `AUTH_RMI_PORT` | Port du registre RMI | `1099` |
| `MODEL_CORBA_URL` | Référence `corbaloc:iiop:<hôte>:<port>/ModelService`, port identique à `CORBA_PORT` du Model Service | `corbaloc:iiop:localhost:2809/ModelService` |
| `CORS_ALLOWED_ORIGIN` | Origine autorisée (`*` possible en développement) | `http://localhost:5173` |

Voir `.env.example` pour la description courte de chaque variable.

## Endpoints

| Méthode et chemin | Auth | Traitement |
| --- | --- | --- |
| `POST /api/auth/register` | non | RMI `AuthService.register`, pose le cookie refresh HttpOnly, renvoie un access token |
| `POST /api/auth/login` | non | RMI `AuthService.login`, pose le cookie refresh HttpOnly, renvoie un access token |
| `POST /api/auth/refresh` | non | RMI `AuthService.refresh` via cookie refresh, renvoie un nouvel access token |
| `POST /api/auth/logout` | non | Supprime le cookie refresh |
| `GET /api/chats` | oui | CORBA `list_chats` |
| `POST /api/chats` | oui | CORBA `send_first_message` : crée le chat avec un titre généré et envoie le premier message |
| `GET /api/chats/{chatId}` | oui | CORBA `get_chat` |
| `POST /api/chats/{chatId}/messages` | oui | CORBA `send_message` |

Aucun chat n'est créé par un simple clic sur « Nouveau chat » : seule la route `POST /api/chats` avec un premier message persiste le chat. Les routes protégées portent `@Authenticated` : le filtre lit `Authorization: Bearer <accessToken>`, appelle `AuthService.verifyToken(token)` via RMI et place l'`userId` dans le `SecurityContext`. Le refresh token est un JWT stateless stocké dans un cookie `HttpOnly` (`bavard_refresh`, `SameSite=Strict`, `Path=/api/auth`) et n'est pas persisté en base. CORS et erreurs sont traités par des filtres et fournisseurs JAX-RS.

## Erreurs et CORS

Toutes les erreurs utilisent `{ "error": { "code": "...", "message": "..." } }`. Les codes `AuthException` et `ModelException` sont traduits selon le tableau de `contracts/rest-api.md` ; les codes inconnus deviennent `INTERNAL_ERROR` (500) sans exposer le message interne. CORS autorise `GET`, `POST`, `OPTIONS` avec `Content-Type` et `Authorization`, uniquement depuis `CORS_ALLOWED_ORIGIN`, avec `Access-Control-Allow-Credentials: true` ; les requêtes `OPTIONS` correspondantes reçoivent une réponse 204 sans atteindre le filtre JWT.
