# Frontend

Application React + TypeScript pour l'interface de chat. Le projet fournit la page d'accueil, le thème clair/sombre, le routeur et l'authentification (inscription, connexion, session, déconnexion), ainsi que l'espace de conversation : liste des chats, création d'un chat, lecture des messages et envoi d'un message avec affichage de « waiting... » jusqu'à la réponse du modèle.

## Dépendances contractuelles

Le frontend ne parle qu'à l'API Gateway via REST. Les endpoints utilisés sont définis dans [`../contracts/rest-api.md`](../contracts/rest-api.md) :

- `POST /api/auth/register` ;
- `POST /api/auth/login` ;
- `GET /api/chats` ;
- `POST /api/chats` ;
- `GET /api/chats/{chatId}` ;
- `POST /api/chats/{chatId}/messages`.

La Gateway doit être démarrée avant de tester l'authentification. Son origine CORS autorisée doit inclure `http://localhost:5173` (port par défaut de Vite).

## Prérequis

- Node.js 20.19+ et npm
- API Gateway démarrée (voir [`../gateway/README.md`](../gateway/README.md))

## Installation et lancement

```
cd frontend
npm install
cp .env.example .env
npm run dev
```

Le fichier `.env` n'est pas versionné. Les variables préfixées `VITE_` sont exposées au navigateur : elles ne doivent jamais contenir de secret.

## Variables d'environnement

| Variable | Rôle | Valeur par défaut |
| --- | --- | --- |
| `VITE_API_BASE_URL` | URL de base de la Gateway, sans slash final | `http://localhost:8080` |

Voir `.env.example` pour la description courte de la variable.

## Scripts

| Commande | Effet |
| --- | --- |
| `npm run dev` | Serveur de développement sur `http://localhost:5173` |
| `npm run build` | Vérification TypeScript puis build de production dans `dist/` |
| `npm run preview` | Sert le build de production localement |
| `npm test` | Exécute les tests Vitest une fois |
| `npm run test:watch` | Exécute les tests en mode watch |
| `npm run typecheck` | Vérifie uniquement les types |

## Structure

| Dossier / fichier | Rôle |
| --- | --- |
| `src/api/client.ts` | Instance Axios, en-tête `Authorization` et gestion des 401 |
| `src/api/errors.ts` | Traduction du format d'erreur de la Gateway en `ApiError` |
| `src/auth/session.ts` | Lecture, écriture et validation de la session dans `localStorage` |
| `src/services/authService.ts` | Appels aux endpoints d'inscription et de connexion |
| `src/services/chatService.ts` | Appels aux endpoints REST des chats et messages |
| `src/hooks/useAuth.tsx` | Contexte d'authentification et hook `useAuth` |
| `src/hooks/useTheme.tsx` | Thème clair/sombre persisté dans `localStorage` |
| `src/hooks/useChats.ts` | Liste des chats et création d'un chat (TanStack Query) |
| `src/hooks/useMessages.ts` | Messages d'un chat, message en attente et état « waiting... » |
| `src/components/ProtectedRoute.tsx` | Redirection vers `/login` si aucune session |
| `src/components/ThemeToggle.tsx` | Bouton de bascule de thème (icônes Lucide) |
| `src/components/ChatSidebar.tsx` | Barre latérale : nouveau chat, liste des chats, déconnexion |
| `src/components/ChatConversation.tsx` | Zone de conversation et bulles de messages |
| `src/components/MessageComposer.tsx` | Champ de saisie fixé en bas et bouton d'envoi |
| `src/styles.ts` | Classes partagées des champs et boutons primaires |
| `src/pages/HomePage.tsx` | Page d'accueil avec identité visuelle et accès à l'application |
| `src/pages/ChatPage.tsx` | Espace de chat : barre latérale et conversation |
| `src/pages/` | Pages d'inscription et de connexion |
| `public/logo-lightmode.png` | Logo utilisé en mode clair |
| `public/logo-darkmode.png` | Logo utilisé en mode sombre |
| `public/illustration.png` | Illustration affichée à droite du hero |

## Routes

| Chemin | Comportement |
| --- | --- |
| `/` | Page d'accueil ; le bouton principal mène vers `/app` si connecté, sinon vers `/register` |
| `/login` | Connexion ; redirige vers `/app` après succès |
| `/register` | Inscription ; redirige vers `/app` après succès |
| `/app` | Route protégée, espace de chat sans conversation sélectionnée |
| `/app/chats/:chatId` | Route protégée, conversation correspondant au chat sélectionné |

La liste des chats est mise en cache sous la clé `['chats', userId]` et les messages sous `['chats', userId, chatId, 'messages']` : les clés sont ainsi isolées par utilisateur. Le cache React Query est vidé à chaque changement d'identité (connexion, inscription, déconnexion et réponse 401) pour éviter d'afficher les conversations d'un compte précédent. La création d'un chat ajoute le chat renvoyé par la Gateway à la fin de la liste (ordre du plus ancien au plus récent, identique à celui du Model Service) puis navigue vers sa conversation. L'envoi d'un message ajoute localement le message utilisateur en attente, remplace la réponse de l'assistant par le texte « waiting... » pendant la requête, puis recharge la conversation : la Gateway ne renvoie que le message de l'assistant dans sa réponse. Aucun spinner, skeleton ni polling n'est utilisé.

Une session valide contient `token`, `userId` et `username` dans `localStorage`. Il n'existe pas d'endpoint de vérification de token dans le contrat REST : la session est donc considérée valide jusqu'à ce que la Gateway réponde `401` (`INVALID_TOKEN` ou `TOKEN_EXPIRED`). Dans ce cas (`INVALID_TOKEN` ou `TOKEN_EXPIRED`), le client Axios efface la session et le hook `useAuth` bascule en mode non connecté. Un `401 INVALID_CREDENTIALS` lors d'une connexion n'efface pas la session : seuls les codes de token invalident la session.

## Style

La direction visuelle suit les logos fournis : blanc chaud `#FEFEFE`, encre sombre `#141515`, bleu nuit `#10151E` en mode sombre et dégradé rouge/orange/jaune (`#E52003`, `#FD6503`, `#FD9A04`, `#FDD10A`). Tailwind CSS 4 est utilisé en configuration CSS-first : la palette, la police et le dégradé sont définis dans `src/index.css` avec `@theme`, et le plugin `@tailwindcss/vite` est enregistré dans `vite.config.ts` (aucun `tailwind.config.js` ni `postcss.config.js`). La police Manrope est embarquée localement, les icônes viennent de Lucide et les composants utilisent des coins arrondis. Le thème est choisi au premier lancement selon les préférences système, puis persisté dans `localStorage` sous `chat-llm-theme` ; un script inline applique la classe `dark` avant le rendu pour éviter tout flash. Framer Motion anime l'apparition des cartes, l'entrée échelonnée des champs, les transitions entre routes et les messages d'erreur ; les animations sont désactivées automatiquement si le système demande une réduction des mouvements. L'espace de chat utilise une mise en page sobre (barre latérale à gauche, conversation au centre, saisie en bas) sans animation propre ni markdown. Aucun spinner ni skeleton n'est utilisé.
