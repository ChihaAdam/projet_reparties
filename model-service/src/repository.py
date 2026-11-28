from contextlib import contextmanager
from dataclasses import dataclass
from typing import Callable, Iterator, Sequence

_TIMESTAMP_SQL = "CAST(EXTRACT(EPOCH FROM created_at) * 1000 AS BIGINT)"


@dataclass(frozen=True)
class ChatRecord:
    id: int
    user_id: int
    title: str
    created_at: int


@dataclass(frozen=True)
class MessageRecord:
    id: int
    author: str
    content: str
    created_at: int


@dataclass(frozen=True)
class ChatDetailRecord:
    chat: ChatRecord
    messages: Sequence[MessageRecord]


class ChatStore:
    def __init__(self, cursor) -> None:
        self._cursor = cursor

    def create_chat(self, user_id: int, title: str) -> ChatRecord:
        self._cursor.execute(
            f"INSERT INTO chat (user_id, title) VALUES (%s, %s) RETURNING id, {_TIMESTAMP_SQL}",
            (user_id, title),
        )
        row = self._cursor.fetchone()
        return ChatRecord(int(row[0]), user_id, title, int(row[1]))

    def list_chats(self, user_id: int) -> list[ChatRecord]:
        self._cursor.execute(
            f"SELECT id, title, {_TIMESTAMP_SQL} FROM chat WHERE user_id = %s ORDER BY created_at, id",
            (user_id,),
        )
        return [
            ChatRecord(int(row[0]), user_id, row[1], int(row[2]))
            for row in self._cursor.fetchall()
        ]

    def find_chat(self, chat_id: int) -> ChatRecord | None:
        self._cursor.execute(
            f"SELECT id, user_id, title, {_TIMESTAMP_SQL} FROM chat WHERE id = %s",
            (chat_id,),
        )
        row = self._cursor.fetchone()
        if row is None:
            return None
        return ChatRecord(int(row[0]), int(row[1]), row[2], int(row[3]))

    def list_messages(self, chat_id: int) -> list[MessageRecord]:
        self._cursor.execute(
            f"SELECT id, author, content, {_TIMESTAMP_SQL} FROM message WHERE chat_id = %s ORDER BY created_at, id",
            (chat_id,),
        )
        return [
            MessageRecord(int(row[0]), row[1], row[2], int(row[3]))
            for row in self._cursor.fetchall()
        ]

    def insert_message(self, chat_id: int, author: str, content: str) -> MessageRecord:
        self._cursor.execute(
            "INSERT INTO message (chat_id, author, content) "
            f"VALUES (%s, %s, %s) RETURNING id, {_TIMESTAMP_SQL}",
            (chat_id, author, content),
        )
        row = self._cursor.fetchone()
        return MessageRecord(int(row[0]), author, content, int(row[1]))


class ChatRepository:
    def __init__(self, connect: Callable[[], object]) -> None:
        self._connect = connect

    @contextmanager
    def transaction(self) -> Iterator[ChatStore]:
        with self._connect() as connection:
            with connection.cursor() as cursor:
                yield ChatStore(cursor)
