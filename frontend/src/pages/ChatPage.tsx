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
  const { chats, createChat, isCreating, error: createError } = useChats();
  const { messages, pendingContent, waiting, error: chatError, sendMessage } = useMessages(chatId);
  const activeChat = chats.find((chat) => chat.id === chatId);

  const handleCreateChat = async () => {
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
