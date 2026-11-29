# Contrat REST — API Gateway

Base de chemin : `/api`. Corps et réponses en `application/json; charset=UTF-8`.

Toutes les routes sauf `/auth/register`, `/auth/login`, `/auth/refresh` et `/auth/logout` exigent l'en-tête `Authorization: Bearer <accessToken>`. La Gateway appelle `AuthService.verifyToken(token)` via RMI ; le token signé et vérifié par l'Auth Service, la Gateway ne connaît pas le secret JWT. Le refresh token est un JWT stateless posé par la Gateway dans un cookie `HttpOnly` et n'est jamais stocké côté frontend.

## Format d'erreur

```json
{ "error": { "code": "INVALID_CREDENTIALS", "message": "Email ou mot de passe incorrect" } }
```

| Code | Statut HTTP | Origine |
| --- | --- | --- |
| `VALIDATION_ERROR` | 400 | Gateway |
| `INVALID_CREDENTIALS` | 401 | Auth Service |
| `INVALID_TOKEN` | 401 | Auth Service |
| `TOKEN_EXPIRED` | 401 | Auth Service |
| `EMAIL_ALREADY_EXISTS` | 409 | Auth Service |
| `FORBIDDEN` | 403 | Model Service |
| `CHAT_NOT_FOUND` | 404 | Model Service |
| `LLM_ERROR` | 502 | Model Service |
| `INTERNAL_ERROR` | 500 | tout service |

## Types partagés

```json
{ "id": 1, "title": "Nouveau chat", "createdAt": 1764280000000 }
```

```json
{ "id": 12, "author": "user", "content": "Bonjour", "createdAt": 1764280001000 }
```

- `id` : entier 64 bits.
- `author` : `user` ou `assistant` (pas de `system`, le message système reste côté Model Service).
- `createdAt` : timestamp Unix en millisecondes.
- `title` est généré par le LLM à partir du premier message ; aucun chat n'est persisté avant l'envoi de ce message. `createdAt` est un champ ajouté au modèle minimal.

## Endpoints publics

### `POST /api/auth/register`

Corps :

```json
{ "username": "alice", "email": "alice@example.com", "password": "motdepasse123" }
```

Validation : `username` de 3 à 50 caractères, `email` au format `xxx@yyy.zz`, `password` d'au moins 8 caractères.

| Statut | Réponse |
| --- | --- |
| 201 | `{ "accessToken": "...", "userId": 1, "username": "alice" }` + cookie `bavard_refresh` (`HttpOnly`, `SameSite=Strict`, `Path=/api/auth`) |
| 400 | `VALIDATION_ERROR` |
| 409 | `EMAIL_ALREADY_EXISTS` |
| 500 | `INTERNAL_ERROR` |

### `POST /api/auth/login`

Corps :

```json
{ "email": "alice@example.com", "password": "motdepasse123" }
```

| Statut | Réponse |
| --- | --- |
| 200 | `{ "accessToken": "...", "userId": 1, "username": "alice" }` + cookie `bavard_refresh` |

### `POST /api/auth/refresh`

Pas de corps. La Gateway lit le cookie `bavard_refresh`, appelle `AuthService.refresh(refreshToken)` via RMI, puis renvoie un nouvel access token. Le refresh token reste valide tant qu'il n'est pas expiré (stateless).

| Statut | Réponse |
| --- | --- |
| 200 | `{ "accessToken": "...", "userId": 1, "username": "alice" }` + cookie `bavard_refresh` |
| 401 | `INVALID_TOKEN` ou `TOKEN_EXPIRED` (cookie nettoyé) |
| 500 | `INTERNAL_ERROR` |

### `POST /api/auth/logout`

Pas de corps. La Gateway nettoie le cookie refresh.

| Statut | Réponse |
| --- | --- |
| 204 | cookie `bavard_refresh` supprimé |
| 400 | `VALIDATION_ERROR` |
| 401 | `INVALID_CREDENTIALS` |
| 500 | `INTERNAL_ERROR` |

## Endpoints protégés

### `GET /api/chats`

| Statut | Réponse |
| --- | --- |
| 200 | `[{ "id": 1, "title": "Comment faire un café ?", "createdAt": 1764280000000 }]` |
| 401 | `INVALID_TOKEN` ou `TOKEN_EXPIRED` |
| 500 | `INTERNAL_ERROR` |

### `POST /api/chats`

Corps : `{ "content": "Bonjour" }` (chaîne non vide).

Déroulé : la Gateway vérifie le token, puis appelle `send_first_message(user_id, content)` via CORBA. Le Model Service génère le titre avec le LLM à partir du premier message, insère le chat, enregistre le message `user`, appelle le LLM pour la réponse, enregistre le message `assistant` et renvoie le chat complet. Le chat n'existe en base qu'à partir de cet appel : une conversation vide n'est jamais persistée. Si la génération du titre échoue, le début du premier message sert de titre afin de ne pas bloquer l'envoi.

| Statut | Réponse |
| --- | --- |
| 201 | `{ "id": 2, "title": "Comment faire un café ?", "createdAt": 1764280000000, "messages": [{ "id": 12, "author": "user", "content": "Bonjour", "createdAt": 1764280001000 }, { "id": 13, "author": "assistant", "content": "Bonjour !", "createdAt": 1764280002000 }] }` |
| 400 | `VALIDATION_ERROR` |
| 401 | `INVALID_TOKEN` ou `TOKEN_EXPIRED` |
| 502 | `LLM_ERROR` |
| 500 | `INTERNAL_ERROR` |

### `GET /api/chats/{chatId}`

| Statut | Réponse |
| --- | --- |
| 200 | `{ "id": 1, "title": "Comment faire un café ?", "createdAt": 1764280000000, "messages": [{ "id": 12, "author": "user", "content": "Bonjour", "createdAt": 1764280001000 }] }` |
| 401 | `INVALID_TOKEN` ou `TOKEN_EXPIRED` |
| 403 | `FORBIDDEN` (le chat n'appartient pas à l'utilisateur) |
| 404 | `CHAT_NOT_FOUND` |
| 500 | `INTERNAL_ERROR` |

### `POST /api/chats/{chatId}/messages`

Corps : `{ "content": "Bonjour" }` (chaîne non vide).

Déroulé : la Gateway vérifie le token, puis appelle `send_message(user_id, chat_id, content)` via CORBA. Le Model Service enregistre le message `user`, appelle le LLM avec le message système et l'historique, enregistre le message `assistant` et le renvoie.

| Statut | Réponse |
| --- | --- |
| 201 | `{ "id": 13, "author": "assistant", "content": "Bonjour !", "createdAt": 1764280002000 }` |
| 400 | `VALIDATION_ERROR` |
| 401 | `INVALID_TOKEN` ou `TOKEN_EXPIRED` |
| 403 | `FORBIDDEN` |
| 404 | `CHAT_NOT_FOUND` |
| 502 | `LLM_ERROR` |
| 500 | `INTERNAL_ERROR` |

Il n'y a pas d'endpoint de streaming ni de polling : la réponse du LLM est renvoyée en une seule fois. L'affichage de « waiting... » côté frontend ne change pas ce contrat.

## CORS

Origine autorisée lue depuis la configuration de la Gateway. Méthodes autorisées : `GET`, `POST`, `OPTIONS`. En-têtes autorisés : `Content-Type`, `Authorization`. `Access-Control-Allow-Credentials: true` est renvoyé pour permettre l'envoi du cookie refresh.
