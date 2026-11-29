import logging

from .errors import ModelError
from .llm_client import NvidiaNimClient
from .repository import ChatDetailRecord, ChatRecord, ChatRepository, MessageRecord

logger = logging.getLogger(__name__)

MAX_TITLE_LENGTH = 255
DEFAULT_TITLE = "Nouveau chat"


def _sanitize_corba_text(value: str) -> str:
    # CORBA IDL string is codeset-dependent; normalize to UTF-8-safe bytes for interop.
    return value.encode("utf-8", errors="replace").decode("utf-8")


class ChatService:
    def __init__(
        self,
        repository: ChatRepository,
        llm_client: NvidiaNimClient,
        system_prompt: str,
        title_prompt: str,
    ) -> None:
        self._repository = repository
        self._llm_client = llm_client
        self._system_prompt = system_prompt
        self._title_prompt = title_prompt

    def list_chats(self, user_id: int) -> list[ChatRecord]:
        self._validate_id(user_id, "user_id")
        with self._repository.transaction() as store:
            return store.list_chats(user_id)

    def get_chat(self, user_id: int, chat_id: int) -> ChatDetailRecord:
        self._validate_id(user_id, "user_id")
        self._validate_id(chat_id, "chat_id")
        with self._repository.transaction() as store:
            chat = store.find_chat(chat_id)
            self._check_ownership(chat, user_id)
            return ChatDetailRecord(chat, store.list_messages(chat_id))

    def send_first_message(self, user_id: int, content: str) -> ChatDetailRecord:
        self._validate_id(user_id, "user_id")
        clean_content = self._validate_content(content)
        title = self._generate_title(clean_content)
        with self._repository.transaction() as store:
            chat = store.create_chat(user_id, title)
            history = [("user", clean_content)]
            store.insert_message(chat.id, "user", clean_content)
            answer = self._llm_client.complete(self._system_prompt, history)
            store.insert_message(chat.id, "assistant", _sanitize_corba_text(answer))
            return ChatDetailRecord(chat, store.list_messages(chat.id))

    def send_message(self, user_id: int, chat_id: int, content: str) -> MessageRecord:
        self._validate_id(user_id, "user_id")
        self._validate_id(chat_id, "chat_id")
        clean_content = self._validate_content(content)
        with self._repository.transaction() as store:
            chat = store.find_chat(chat_id)
            self._check_ownership(chat, user_id)
            history = [
                (message.author, message.content)
                for message in store.list_messages(chat_id)
            ]
            store.insert_message(chat_id, "user", clean_content)
            history.append(("user", clean_content))
            answer = self._llm_client.complete(self._system_prompt, history)
            return store.insert_message(chat_id, "assistant", _sanitize_corba_text(answer))

    def _generate_title(self, content: str) -> str:
        try:
            generated = self._llm_client.complete(
                self._title_prompt, [("user", content)]
            )
        except ModelError as error:
            logger.warning(
                "Title generation failed (%s); falling back to the first message", error.code
            )
            generated = content
        clean_title = " ".join(generated.strip().strip("\"'").split())
        if not clean_title:
            clean_title = DEFAULT_TITLE
        return _sanitize_corba_text(clean_title[:MAX_TITLE_LENGTH])

    @staticmethod
    def _validate_id(value: int, name: str) -> None:
        if not isinstance(value, int) or isinstance(value, bool) or value <= 0:
            raise ModelError("VALIDATION_ERROR", f"{name} doit être un entier positif")

    @staticmethod
    def _validate_content(content: str) -> str:
        if not isinstance(content, str) or not content.strip():
            raise ModelError("VALIDATION_ERROR", "Le contenu du message ne peut pas être vide")
        return _sanitize_corba_text(content.strip())

    @staticmethod
    def _check_ownership(chat: ChatRecord | None, user_id: int) -> None:
        if chat is None:
            raise ModelError("CHAT_NOT_FOUND", "Chat introuvable")
        if chat.user_id != user_id:
            raise ModelError("FORBIDDEN", "Ce chat n'appartient pas à cet utilisateur")
