import unittest
from types import SimpleNamespace

from openai import APIConnectionError

from src.errors import ModelError
from src.llm_client import NvidiaNimClient


class FakeCompletions:
    def __init__(self, response=None, error=None):
        self._response = response
        self._error = error
        self.calls = []

    def create(self, **kwargs):
        self.calls.append(kwargs)
        if self._error is not None:
            raise self._error
        return self._response


class FakeClient:
    def __init__(self, response=None, error=None):
        self.completions = FakeCompletions(response=response, error=error)
        self.chat = SimpleNamespace(completions=self.completions)


def completion_response(content=" Bonjour ! "):
    return SimpleNamespace(
        choices=[SimpleNamespace(message=SimpleNamespace(content=content))]
    )


class NvidiaNimClientTest(unittest.TestCase):
    def test_builds_openai_compatible_request(self):
        fake = FakeClient(response=completion_response())
        client = NvidiaNimClient("cle-fausse", "modele-test", "https://nim.example/v1/", 5, client=fake)

        answer = client.complete("Systeme", [("user", "Bonjour"), ("assistant", "Salut")])

        self.assertEqual(answer, "Bonjour !")
        self.assertEqual(len(fake.completions.calls), 1)
        self.assertEqual(
            fake.completions.calls[0],
            {
                "model": "modele-test",
                "messages": [
                    {"role": "system", "content": "Systeme"},
                    {"role": "user", "content": "Bonjour"},
                    {"role": "assistant", "content": "Salut"},
                ],
                "stream": False,
            },
        )

    def test_openai_failure_becomes_llm_error(self):
        error = APIConnectionError(request=None)
        client = NvidiaNimClient("cle-fausse", "modele-test", "https://nim.example/v1", 5, client=FakeClient(error=error))

        with self.assertRaises(ModelError) as raised:
            client.complete("Systeme", [])

        self.assertEqual(raised.exception.code, "LLM_ERROR")

    def test_malformed_response_becomes_llm_error(self):
        for response in (
            SimpleNamespace(choices=[]),
            SimpleNamespace(choices=[SimpleNamespace(message=SimpleNamespace(content=None))]),
            SimpleNamespace(choices=[SimpleNamespace(message=SimpleNamespace())]),
        ):
            with self.subTest(response=response):
                client = NvidiaNimClient(
                    "cle-fausse",
                    "modele-test",
                    "https://nim.example/v1",
                    5,
                    client=FakeClient(response=response),
                )
                with self.assertRaises(ModelError) as raised:
                    client.complete("Systeme", [])
                self.assertEqual(raised.exception.code, "LLM_ERROR")

    def test_empty_answer_becomes_llm_error(self):
        client = NvidiaNimClient(
            "cle-fausse",
            "modele-test",
            "https://nim.example/v1",
            5,
            client=FakeClient(response=completion_response("   ")),
        )

        with self.assertRaises(ModelError) as raised:
            client.complete("Systeme", [])

        self.assertEqual(raised.exception.code, "LLM_ERROR")


if __name__ == "__main__":
    unittest.main()
