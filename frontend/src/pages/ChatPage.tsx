import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ChatConversation } from '../components/ChatConversation';
import { ChatSidebar } from '../components/ChatSidebar';
import { useAuth } from '../hooks/useAuth';
import { useChats } from '../hooks/useChats';
import { useMessages } from '../hooks/useMessages';
import type { ChatDetail } from '../services/chatService';

export function ChatPage() {
  const { chatId: chatIdParam } = useParams();
  const isDraft = chatIdParam === 'new';
  const chatId = isDraft ? null : parseChatId(chatIdParam);
  const navigate = useNavigate();
  const { session, logout } = useAuth();
  const { chats, isFetched: chatsFetched } = useChats();

  const handleChatCreated = (chat: ChatDetail) => {
    navigate(`/app/chats/${chat.id}`, { replace: true });
  };

  const { messages, pendingContent, waiting, error: chatError, sendMessage } =
    useMessages(chatId, handleChatCreated);

  const activeChat = chats.find((chat) => chat.id === chatId);

  useEffect(() => {
    if (chatIdParam !== undefined || !chatsFetched) {
      return;
    }

    navigate(chats.length > 0 ? `/app/chats/${chats[0].id}` : '/app/chats/new', {
      replace: true,
    });
  }, [chatIdParam, chats, chatsFetched, navigate]);

  const canCreateChat = !isDraft && !waiting && pendingContent === null;

  const handleCreateChat = () => {
    navigate('/app/chats/new');
  };

  const handleLogout = async () => {
    await logout();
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
        canCreateChat={canCreateChat}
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
