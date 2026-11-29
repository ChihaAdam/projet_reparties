import { useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ChatConversation } from '../components/ChatConversation';
import { ChatSidebar } from '../components/ChatSidebar';
import { useAuth } from '../hooks/useAuth';
import { useChats } from '../hooks/useChats';
import { useMessages } from '../hooks/useMessages';

export function ChatPage() {
  const { chatId: chatIdParam } = useParams();
  const chatId = parseChatId(chatIdParam);
  const navigate = useNavigate();
  const { session, logout } = useAuth();
  const { chats, isLoading: chatsLoading, isFetched: chatsFetched, createChat, isCreating, error: createError } = useChats();
  const { messages, isLoading: messagesLoading, pendingContent, waiting, error: chatError, sendMessage } = useMessages(chatId);
  const activeChat = chats.find((chat) => chat.id === chatId);
  const autoCreateStarted = useRef(false);

  useEffect(() => {
    if (!chatsFetched || chatId !== null) {
      return;
    }

    if (chats.length > 0) {
      navigate(`/app/chats/${chats[0].id}`, { replace: true });
      return;
    }

    if (autoCreateStarted.current || isCreating) {
      return;
    }

    autoCreateStarted.current = true;
    void createChat()
      .then((chat) => {
        navigate(`/app/chats/${chat.id}`, { replace: true });
      })
      .catch(() => {
        autoCreateStarted.current = false;
      });
  }, [chatId, chats, chatsFetched, createChat, isCreating, navigate]);

  const isCurrentChatEmpty =
    chatId !== null &&
    !messagesLoading &&
    !waiting &&
    pendingContent === null &&
    messages.length === 0;

  const canCreateChat = !chatsLoading && !isCreating && !isCurrentChatEmpty;

  const handleCreateChat = async () => {
    if (!canCreateChat) {
      return;
    }

    const chat = await createChat().catch(() => null);

    if (chat) {
      navigate(`/app/chats/${chat.id}`);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <main className="flex h-screen overflow-hidden bg-cream dark:bg-navy">
      <ChatSidebar
        chats={chats}
        activeChatId={chatId}
        username={session?.username}
        onCreateChat={handleCreateChat}
        onLogout={handleLogout}
        isCreating={isCreating}
        canCreateChat={canCreateChat}
        error={createError}
      />
      <ChatConversation
        title={activeChat?.title ?? null}
        messages={messages}
        pendingContent={pendingContent}
        waiting={waiting}
        error={chatError}
        onSubmit={sendMessage}
      />
    </main>
  );
}

function parseChatId(value: string | undefined): number | null {
  if (value === undefined) {
    return null;
  }

  const parsed = Number(value);

  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}
