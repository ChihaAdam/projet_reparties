import logging

import Model
import Model__POA

from .errors import ModelError
from .repository import ChatRecord, MessageRecord
from .service import ChatService

logger = logging.getLogger(__name__)

SERVICE_KEY = b"ModelService"


class ChatServant(Model__POA.ChatService):
    def __init__(self, service: ChatService) -> None:
        self._service = service

    def create_chat(self, user_id: int, title: str) -> Model.ChatData:
        return _chat_struct(self._call(self._service.create_chat, user_id, title))

    def list_chats(self, user_id: int) -> list:
        return [
            _chat_struct(chat)
            for chat in self._call(self._service.list_chats, user_id)
        ]

    def get_chat(self, user_id: int, chat_id: int) -> Model.ChatDetail:
        detail = self._call(self._service.get_chat, user_id, chat_id)
        return Model.ChatDetail(
            _chat_struct(detail.chat),
            [_message_struct(message) for message in detail.messages],
        )

    def send_message(self, user_id: int, chat_id: int, content: str) -> Model.MessageData:
        return _message_struct(
            self._call(self._service.send_message, user_id, chat_id, content)
        )

    def _call(self, operation, *arguments):
        try:
            return operation(*arguments)
        except ModelError as error:
            logger.warning("ModelError in %s: %s - %s", operation.__name__, error.code, error.message)
            raise Model.ModelException(error.code, error.message) from error
        except Exception:
            logger.exception("Unhandled error in %s", operation.__name__)
            raise Model.ModelException(
                "INTERNAL_ERROR", "Erreur interne du Model Service"
            ) from None


def _chat_struct(chat: ChatRecord) -> Model.ChatData:
    return Model.ChatData(chat.id, chat.title, chat.created_at)


def _message_struct(message: MessageRecord) -> Model.MessageData:
    return Model.MessageData(
        message.id, message.author, message.content, message.created_at
    )
