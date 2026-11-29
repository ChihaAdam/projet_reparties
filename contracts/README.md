# Contrats d'interface

Ce dossier contient les définitions partagées entre les services. Aucune implémentation n'est présente ici.

| Fichier | Rôle | Consommateurs |
| --- | --- | --- |
| `auth-api/` | Interface RMI Java, `Session`, `AuthException` sous forme d'un jar Maven | `auth-service/` et `gateway/` |
| `model-service.idl` | Interface CORBA du Model Service | `gateway/` (stubs Java) et `model-service/` (stubs Python) |
| `rest-api.md` | Spécification des endpoints REST de la Gateway | `gateway/` et `frontend/` |

## API RMI (Auth Service)

`AuthService` est lié dans le registre RMI sous le nom `AuthService` (`AuthService.RMI_BINDING_NAME`). Le endpoint complet est lu depuis la configuration de la Gateway et de l'Auth Service.

`Session` contient `token`, `userId` et `username`. `verifyToken` renvoie l'`userId` ou lève `AuthException` avec le code `INVALID_TOKEN` ou `TOKEN_EXPIRED`. L'Auth Service est le seul à connaître le secret JWT : il signe les tokens à l'inscription/connexion et les vérifie pour la Gateway.

Pour compiler et installer le jar partagé :

```
mvn -f contracts/auth-api/pom.xml install
```

Java 8 génère les stubs RMI dynamiquement, aucune étape de génération supplémentaire n'est nécessaire.

## API CORBA (Model Service)

Implémentation Python retenue : omniORBpy, car elle génère des stubs directement depuis l'IDL standard et s'interopère avec le CORBA natif du JDK 8 utilisé par la Gateway.

Le serveur enregistre l'objet sous la clé `ModelService`. La Gateway utilise une référence `corbaloc:iiop:<host>:<port>/ModelService` lue depuis son environnement, sans résolution dynamique de nom.

Génération des stubs :

```
idlj -fall -td <dossier-java> contracts/model-service.idl
omniidl -bpython -C<dossier-python> contracts/model-service.idl
```

Le message système et le prompt de génération du titre ne sont pas dans l'IDL ni en base : ils sont définis une seule fois côté Model Service via `SYSTEM_PROMPT` et `TITLE_PROMPT`. Les champs ajoutés au modèle minimal sont `title` et `created_at` sur `chat`, et `created_at` sur `message`.

`user_id` est transmis par la Gateway à chaque opération ; le Model Service vérifie que le chat appartient à cet utilisateur et lève `ModelException` avec `FORBIDDEN` sinon.

## Codes d'erreur

Les codes `AuthException` et `ModelException` sont des chaînes. La Gateway les traduit en réponses JSON et en statuts HTTP selon le tableau de `rest-api.md`. Le format de réponse est `{ "error": { "code": "...", "message": "..." } }` sur toutes les routes.

## Points de relecture croisée

- Les noms d'opérations et de champs de l'IDL correspondent à ceux utilisés dans `rest-api.md`.
- Les codes d'erreur de l'IDL et de l'interface RMI couvrent tous les statuts du contrat REST.
- `author` ne contient que `user` et `assistant`.
- Aucun secret ni valeur d'environnement n'est présent dans ce dossier.
- `contracts/` ne contient aucune implémentation ; les modules `auth-service/`, `gateway/`, `model-service/` et `frontend/` sont implémentés dans les étapes 2 à 7.
