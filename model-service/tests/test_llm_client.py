import unittest

import requests

from src.errors import ModelError
from src.llm_client import NvidiaNimClient


class FakeResponse:
    def __init__(self, payload=None, error=None):
        self._payload = payload
        self._error = error

    def raise_for_status(self):
        if self._error is not None:
            raise self._error

    def json(self):
        return self._payload


def successful_response(content=" Bonjour ! "):
    return FakeResponse({"choices": [{"message": {"content": content}}]})


class NvidiaNimClientTest(unittest.TestCase):
    def test_builds_openai_compatible_request(self):
        calls = []

        def transport(url, **kwargs):
            calls.append((url, kwargs))
            return successful_response()

        client = NvidiaNimClient("cle-fausse", "modele-test", "https://nim.example/v1/", 5, transport)

        answer = client.complete("Systeme", [("user", "Bonjour"), ("assistant", "Salut")])

        self.assertEqual(answer, "Bonjour !")
        self.assertEqual(len(calls), 1)
        url, kwargs = calls[0]
        self.assertEqual(url, "https://nim.example/v1/chat/completions")
        self.assertEqual(kwargs["headers"]["Authorization"], "Bearer cle-fausse")
        self.assertEqual(kwargs["timeout"], 5)
        self.assertEqual(
            kwargs["json"],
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

    def test_http_failure_becomes_llm_error(self):
        def transport(url, **kwargs):
            return FakeResponse(error=requests.HTTPError("500 Server Error"))

        client = NvidiaNimClient("cle-fausse", "modele-test", "https://nim.example/v1", 5, transport)

        with self.assertRaises(ModelError) as raised:
            client.complete("Systeme", [])

        self.assertEqual(raised.exception.code, "LLM_ERROR")

    def test_malformed_response_becomes_llm_error(self):
        for payload in ({}, {"choices": []}, {"choices": [{"message": {}}]}):
            with self.subTest(payload=payload):
                client = NvidiaNimClient(
                    "cle-fausse",
                    "modele-test",
                    "https://nim.example/v1",
                    5,
                    lambda url, **kwargs: FakeResponse(payload),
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
            lambda url, **kwargs: successful_response("   "),
        )

        with self.assertRaises(ModelError) as raised:
            client.complete("Systeme", [])

        self.assertEqual(raised.exception.code, "LLM_ERROR")


if __name__ == "__main__":
    unittest.main()
