import base64
import logging

import Model
import Model__POA

from .errors import ModelError
from .repository import ChatDetailRecord, ChatRecord, MessageRecord
from .service import ChatService

logger = logging.getLogger(__name__)

SERVICE_KEY = b"ModelService"


class ChatServant(Model__POA.ChatService):
    def __init__(self, service: ChatService) -> None:
        self._service = service

    def list_chats(self, user_id: int) -> list:
        return [
            _chat_struct(chat)
            for chat in self._call(self._service.list_chats, user_id)
        ]

    def get_chat(self, user_id: int, chat_id: int) -> Model.ChatDetail:
        return _detail_struct(self._call(self._service.get_chat, user_id, chat_id))

    def send_first_message(self, user_id: int, content: str) -> Model.ChatDetail:
        detail = self._call(
            self._service.send_first_message, user_id, _b64_decode(content)
        )
        return _detail_struct(detail)

    def send_message(self, user_id: int, chat_id: int, content: str) -> Model.MessageData:
        return _message_struct(
            self._call(self._service.send_message, user_id, chat_id, _b64_decode(content))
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


def _b64_encode(value: str) -> str:
    return base64.b64encode(value.encode("utf-8")).decode("ascii")


def _b64_decode(value: str) -> str:
    try:
        return base64.b64decode(value.encode("ascii"), validate=True).decode("utf-8")
    except Exception as error:
        raise ModelError("VALIDATION_ERROR", "Texte CORBA invalide (base64 UTF-8 attendu)") from error


def _chat_struct(chat: ChatRecord) -> Model.ChatData:
    return Model.ChatData(chat.id, _b64_encode(chat.title), chat.created_at)


def _detail_struct(detail: ChatDetailRecord) -> Model.ChatDetail:
    return Model.ChatDetail(
        _chat_struct(detail.chat),
        [_message_struct(message) for message in detail.messages],
    )


def _message_struct(message: MessageRecord) -> Model.MessageData:
    return Model.MessageData(
        message.id,
        _b64_encode(message.author),
        _b64_encode(message.content),
        message.created_at,
    )
