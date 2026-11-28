import unittest
from contextlib import contextmanager

from src.errors import ModelError
from src.repository import ChatRecord, MessageRecord
from src.service import ChatService


class FakeStore:
    def __init__(self, chat=None, messages=None, next_id=100):
        self.chat = chat
        self.messages = list(messages or [])
        self.next_id = next_id

    def create_chat(self, user_id, title):
        return ChatRecord(1, user_id, title, 1764280000000)

    def list_chats(self, user_id):
        return [ChatRecord(1, user_id, "Mon chat", 1764280000000)]

    def find_chat(self, chat_id):
        return self.chat

    def list_messages(self, chat_id):
        return list(self.messages)

    def insert_message(self, chat_id, author, content):
        message = MessageRecord(self.next_id, author, content, 1764280001000)
        self.next_id += 1
        self.messages.append(message)
        return message


class FakeRepository:
    def __init__(self, store):
        self.store = store
        self.transactions = 0

    @contextmanager
    def transaction(self):
        self.transactions += 1
        snapshot = list(self.store.messages)
        try:
            yield self.store
        except Exception:
            self.store.messages = snapshot
            raise


class FakeLlmClient:
    def __init__(self, answer="Reponse du modele", error=None):
        self.answer = answer
        self.error = error
        self.calls = []

    def complete(self, system_prompt, history):
        self.calls.append((system_prompt, list(history)))
        if self.error is not None:
            raise self.error
        return self.answer


class ChatServiceTest(unittest.TestCase):
    def setUp(self):
        self.chat = ChatRecord(7, 3, "Mon chat", 1764280000000)
        self.store = FakeStore(chat=self.chat, messages=[MessageRecord(1, "user", "Salut", 1764280000500)])
        self.repository = FakeRepository(self.store)
        self.llm = FakeLlmClient()
        self.service = ChatService(self.repository, self.llm, "Systeme partage")

    def test_create_chat_uses_default_title(self):
        chat = self.service.create_chat(3, "   ")

        self.assertEqual(chat.title, "Nouveau chat")
        self.assertEqual(self.repository.transactions, 1)

    def test_create_chat_rejects_too_long_title(self):
        with self.assertRaises(ModelError) as raised:
            self.service.create_chat(3, "a" * 256)

        self.assertEqual(raised.exception.code, "VALIDATION_ERROR")
        self.assertEqual(self.repository.transactions, 0)

    def test_get_chat_rejects_unknown_chat(self):
        self.store.chat = None

        with self.assertRaises(ModelError) as raised:
            self.service.get_chat(3, 7)

        self.assertEqual(raised.exception.code, "CHAT_NOT_FOUND")

    def test_get_chat_rejects_other_user(self):
        with self.assertRaises(ModelError) as raised:
            self.service.get_chat(4, 7)

        self.assertEqual(raised.exception.code, "FORBIDDEN")

    def test_send_message_calls_llm_with_full_history(self):
        answer = self.service.send_message(3, 7, "  Bonjour  ")

        self.assertEqual(answer.author, "assistant")
        self.assertEqual(answer.content, "Reponse du modele")
        self.assertEqual(len(self.llm.calls), 1)
        system_prompt, history = self.llm.calls[0]
        self.assertEqual(system_prompt, "Systeme partage")
        self.assertEqual(
            history,
            [("user", "Salut"), ("user", "Bonjour")],
        )
        self.assertEqual(
            [(message.author, message.content) for message in self.store.messages],
            [
                ("user", "Salut"),
                ("user", "Bonjour"),
                ("assistant", "Reponse du modele"),
            ],
        )

    def test_send_message_rolls_back_on_llm_error(self):
        self.llm.error = ModelError("LLM_ERROR", "indisponible")
        messages_before = list(self.store.messages)

        with self.assertRaises(ModelError) as raised:
            self.service.send_message(3, 7, "Bonjour")

        self.assertEqual(raised.exception.code, "LLM_ERROR")
        self.assertEqual(self.store.messages, messages_before)

    def test_send_message_rejects_empty_content(self):
        with self.assertRaises(ModelError) as raised:
            self.service.send_message(3, 7, "   ")

        self.assertEqual(raised.exception.code, "VALIDATION_ERROR")
        self.assertEqual(self.llm.calls, [])

    def test_invalid_ids_are_rejected(self):
        for user_id, chat_id in ((0, 7), (3, -1), (True, 7)):
            with self.subTest(user_id=user_id, chat_id=chat_id):
                with self.assertRaises(ModelError) as raised:
                    self.service.send_message(user_id, chat_id, "Bonjour")
                self.assertEqual(raised.exception.code, "VALIDATION_ERROR")


if __name__ == "__main__":
    unittest.main()
