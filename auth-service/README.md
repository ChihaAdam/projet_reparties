# Auth Service

Service Java 8 exposant l'API RMI définie dans [`contracts/auth-api`](../contracts/README.md). Il est le seul à connaître le secret JWT : il signe les tokens à l'inscription et à la connexion, et les vérifie pour la Gateway. Il accède uniquement à la table `"user"` (le mot `user` est réservé en PostgreSQL, donc les requêtes sont quotées).

## Prérequis

- JDK 1.8 et Maven
- PostgreSQL de développement lancé depuis `database/` (`init.sql` appliqué)

## Build et lancement

Depuis la racine du dépôt :

```
mvn -f contracts/auth-api/pom.xml install
```

Depuis `auth-service/` :

```
cp .env.example .env
mvn package
java -jar target/auth-service-0.1.0-SNAPSHOT.jar
```

Le service lit le fichier `.env` du répertoire courant sans écraser les variables déjà présentes dans l'environnement. Le fichier `.env` n'est pas versionné. Le jar produit est exécutable (dépendances incluses).

Le service crée le registre RMI sur `RMI_PORT` et y lie l'implémentation sous `AuthService` (`AuthService.RMI_BINDING_NAME`). La propriété `java.rmi.server.hostname` est positionnée avec `RMI_HOST` avant l'export de l'objet : en conteneur, utiliser le nom du service plutôt que `127.0.0.1`.

## Opérations RMI

| Opération | Comportement |
| --- | --- |
| `register(username, email, password)` | Valide les champs, hache le mot de passe avec bcrypt, insère l'utilisateur et renvoie un `Session` |
| `login(email, password)` | Vérifie le hash bcrypt et renvoie un `Session` |
| `refresh(refreshToken)` | Vérifie le refresh token et renvoie un nouveau `Session` avec un nouvel access token |
| `verifyToken(token)` | Vérifie la signature HS256, l'expiration et le type `access`, renvoie l'`userId` |

Le `Session` contient `accessToken`, `refreshToken`, `userId` et `username`. Les tokens JWT contiennent `sub`, `type` (`access` ou `refresh`), `username`, `iat` et `exp`; ils sont signés en HS256 avec `JWT_SECRET`. Les tokens sont stateless (aucun stockage en base). Aucun secret n'est journalisé.

## Validation et codes d'erreur

| Situation | Code `AuthException` |
| --- | --- |
| Nom d'utilisateur hors de 3-50 caractères, email mal formé, mot de passe d'inscription de moins de 8 caractères | `VALIDATION_ERROR` |
| Email déjà inscrit | `EMAIL_ALREADY_EXISTS` |
| Email inconnu ou mot de passe incorrect (réponse identique dans les deux cas) | `INVALID_CREDENTIALS` |
| Signature invalide, token mal formé ou claim `sub` invalide | `INVALID_TOKEN` |
| Token expiré | `TOKEN_EXPIRED` |
| Erreur d'accès à la base | `INTERNAL_ERROR` |

Les entrées sont normalisées : username et email sont débarrassés des espaces, l'email est mis en minuscules. La Gateway traduit ces codes selon `contracts/rest-api.md` ; `VALIDATION_ERROR` correspond à un statut 400.

## Configuration

Voir `.env.example`. `DB_NAME`, `DB_USER`, `DB_PASSWORD` et `JWT_SECRET` sont obligatoires ; les autres variables ont des valeurs par défaut de développement. `JWT_SECRET` doit contenir au moins 32 octets pour HS256. `BCRYPT_ROUNDS` est compris entre 4 et 31 (12 par défaut). Le hachage et la vérification bcrypt utilisent `jbcrypt` ; JWT utilise `jjwt` 0.11.5.

## Tests

```
mvn test
```

Les tests couvrent la validation et le cycle d'inscription/connexion avec un dépôt en mémoire, le hachage bcrypt, la signature et l'expiration des tokens, ainsi que le dépôt JDBC avec une base H2 en mode PostgreSQL.
