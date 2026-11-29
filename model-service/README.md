# Model Service

Service Python exposant l'interface CORBA définie dans [`contracts/model-service.idl`](../contracts/model-service.idl). Il gère les chats et les messages (tables `chat` et `message`), appelle l'API NVIDIA NIM et renvoie la réponse de l'assistant en une seule fois. Un chat n'est inséré en base qu'avec son premier message : son titre est alors généré par le LLM depuis ce message. Il n'accède ni à la table `"user"` ni au secret JWT : la Gateway lui transmet `user_id` à chaque opération.

Implémentation CORBA retenue : omniORBpy, car elle génère ses stubs depuis le même `.idl` que ceux de la Gateway (JDK 8) et s'interopère avec le CORBA natif de Java.

## Prérequis

- Python 3.11+ et `pip`
- PostgreSQL de développement lancé depuis `database/` (`init.sql` appliqué)
- omniORBpy et son compilateur `omniidl`
- Une clé API NVIDIA NIM

omniORBpy n'est pas distribué sur PyPI. Installer le paquet système `python3-omniorb` (Debian/Ubuntu) ou compiler omniORBpy depuis ses sources, puis vérifier que `omniidl` et le module `omniORB` sont accessibles depuis l'environnement Python utilisé. Les autres dépendances sont dans `requirements.txt`.

## Génération des stubs et lancement

Depuis `model-service/` (de préférence dans un environnement virtuel) :

```
python -m pip install -r requirements.txt
omniidl -bpython -Cgenerated ../contracts/model-service.idl
cp .env.example .env
PYTHONPATH=generated python -m src.server
```

Le dossier `generated/` est ignoré par Git : les stubs sont générés localement, jamais versionnés. La variable `PYTHONPATH` rend le paquet `Model` généré importable ; sur Windows, utiliser la syntaxe équivalente du terminal employé.

Le service lit `.env` sans écraser les variables déjà présentes dans l'environnement. Le fichier `.env` n'est pas versionné.

Le serveur écoute sur `giop:tcp:<CORBA_HOST>:<CORBA_PORT>` et active le servant dans `omniINSPOA` avec l'identifiant `ModelService`. Cet identifiant produit une clé d'objet CORBA simple, donc la Gateway peut utiliser directement `corbaloc:iiop:<CORBA_HOST>:<CORBA_PORT>/ModelService` sans Naming Service. `CORBA_HOST` doit être une adresse joignable par la Gateway (nom du service en conteneur).

## Opérations CORBA

| Opération | Comportement |
| --- | --- |
| `list_chats(user_id)` | Renvoie les chats de l'utilisateur, du plus ancien au plus récent |
| `get_chat(user_id, chat_id)` | Renvoie le chat et son historique de messages, après vérification de propriété |
| `send_first_message(user_id, content)` | Génère le titre avec le LLM, insère le chat, enregistre le message `user`, appelle le LLM avec le message système, enregistre le message `assistant` et renvoie le chat complet |
| `send_message(user_id, chat_id, content)` | Enregistre le message `user`, appelle le LLM avec le message système et l'historique, enregistre le message `assistant` et le renvoie |

Les horodatages `created_at` de l'IDL sont des millisecondes Unix, converties depuis les `TIMESTAMPTZ` de PostgreSQL. `author` ne prend que les valeurs `user` et `assistant`.

Le message système n'est pas stocké en base : il est lu une seule fois depuis `SYSTEM_PROMPT` et transmis à chaque appel NVIDIA NIM. `TITLE_PROMPT` pilote la génération du titre lors du premier message ; en cas d'échec du LLM sur cette étape, le début du premier message est utilisé comme titre. Le chat et les messages `user`/`assistant` d'un premier envoi sont dans la même transaction : si le LLM de réponse échoue, rien n'est persisté.

## Client NVIDIA NIM

Le client envoie `POST <NIM_BASE_URL>/chat/completions` avec l'en-tête `Authorization: Bearer <NIM_API_KEY>`, le corps OpenAI-compatible `{ model, messages, stream: false }` et un délai d'attente de `LLM_TIMEOUT_SECONDS`. Les rôles envoyés sont `system`, puis l'historique enregistré (`user`/`assistant`). La réponse est lue dans `choices[0].message.content`. Aucune clé ni donnée d'authentification n'est journalisée.

## Validation et codes d'erreur

| Situation | Code `ModelException` |
| --- | --- |
| Identifiant non positif ou contenu vide | `VALIDATION_ERROR` |
| Chat inexistant | `CHAT_NOT_FOUND` |
| Chat appartenant à un autre utilisateur | `FORBIDDEN` |
| Échec HTTP, réponse mal formée, réponse vide ou délai dépassé côté NVIDIA NIM | `LLM_ERROR` |
| Erreur d'accès à la base ou erreur inattendue | `INTERNAL_ERROR` |

La Gateway traduit ces codes selon `contracts/rest-api.md`. Les erreurs inattendues sont converties en `INTERNAL_ERROR` à la frontière CORBA sans exposer leur détail.

## Configuration

Voir `.env.example`. `DB_NAME`, `DB_USER`, `DB_PASSWORD` et `NIM_API_KEY` sont obligatoires ; les autres variables (`SYSTEM_PROMPT`, `TITLE_PROMPT`, `LLM_TIMEOUT_SECONDS`, etc.) ont des valeurs par défaut de développement. Le module utilise `psycopg` (driver PostgreSQL), `openai` (appel NIM), `python-dotenv` (lecture de `.env`) et omniORBpy (serveur CORBA).

## Tests

```
python -m unittest discover -s tests -v
```

Les tests couvrent la construction de la requête NVIDIA NIM et ses erreurs, la validation et la propriété des chats, le séquencement d'un envoi de message, ainsi que le mapping SQL et les transactions du dépôt. Ils utilisent des doubles et n'exigent ni PostgreSQL, ni réseau, ni stubs CORBA générés.
