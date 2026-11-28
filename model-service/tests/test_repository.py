import unittest
from decimal import Decimal

from src.errors import ModelError
from src.repository import ChatRepository


class FakeCursor:
    def __init__(self, one=None, all_rows=None):
        self.one = list(one or [])
        self.all_rows = list(all_rows or [])
        self.executed = []

    def execute(self, query, params):
        self.executed.append((query, params))

    def fetchone(self):
        return self.one.pop(0)

    def fetchall(self):
        return self.all_rows.pop(0)

    def __enter__(self):
        return self

    def __exit__(self, *arguments):
        return False


class FakeConnection:
    def __init__(self, cursor):
        self.cursor_instance = cursor
        self.committed = False
        self.rolled_back = False

    def cursor(self):
        return self.cursor_instance

    def __enter__(self):
        return self

    def __exit__(self, error_type, *arguments):
        if error_type is None:
            self.committed = True
        else:
            self.rolled_back = True
        return False


class ChatRepositoryTest(unittest.TestCase):
    def test_create_chat_converts_timestamp_to_milliseconds(self):
        cursor = FakeCursor(one=[(11, Decimal("1764280000000.123"))])
        connection = FakeConnection(cursor)
        repository = ChatRepository(lambda: connection)

        with repository.transaction() as store:
            chat = store.create_chat(3, "Mon chat")

        self.assertEqual((chat.id, chat.user_id, chat.title, chat.created_at), (11, 3, "Mon chat", 1764280000000))
        self.assertIn((3, "Mon chat"), [params for _, params in cursor.executed])
        self.assertTrue(connection.committed)

    def test_list_chats_keeps_only_requested_user(self):
        cursor = FakeCursor(all_rows=[[(5, "A", 1000), (6, "B", 2000)]])
        repository = ChatRepository(lambda: FakeConnection(cursor))

        with repository.transaction() as store:
            chats = store.list_chats(3)

        self.assertEqual([chat.title for chat in chats], ["A", "B"])
        self.assertEqual(cursor.executed[0][1], (3,))
        self.assertIn("WHERE user_id = %s", cursor.executed[0][0])

    def test_find_chat_returns_none_when_missing(self):
        cursor = FakeCursor(one=[None])
        repository = ChatRepository(lambda: FakeConnection(cursor))

        with repository.transaction() as store:
            chat = store.find_chat(9)

        self.assertIsNone(chat)

    def test_insert_message_returns_persisted_record(self):
        cursor = FakeCursor(one=[(42, Decimal("1764280002000"))])
        repository = ChatRepository(lambda: FakeConnection(cursor))

        with repository.transaction() as store:
            message = store.insert_message(7, "assistant", " Bonjour ")

        self.assertEqual((message.id, message.author, message.content, message.created_at), (42, "assistant", " Bonjour ", 1764280002000))
        self.assertEqual(cursor.executed[0][1], (7, "assistant", " Bonjour "))

    def test_error_rolls_back_transaction(self):
        connection = FakeConnection(FakeCursor())
        repository = ChatRepository(lambda: connection)

        with self.assertRaises(ModelError):
            with repository.transaction():
                raise ModelError("FORBIDDEN", "accès refusé")

        self.assertTrue(connection.rolled_back)
        self.assertFalse(connection.committed)


if __name__ == "__main__":
    unittest.main()
