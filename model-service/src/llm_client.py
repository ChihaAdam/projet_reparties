import logging
from collections.abc import Sequence

import requests

from .errors import ModelError

logger = logging.getLogger(__name__)


class NvidiaNimClient:
    def __init__(
        self,
        api_key: str,
        model: str,
        base_url: str,
        timeout_seconds: float,
        transport=requests.post,
    ) -> None:
        self._model = model
        self._timeout_seconds = timeout_seconds
        self._url = f"{base_url.rstrip('/')}/chat/completions"
        self._headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        }
        self._transport = transport

    def complete(self, system_prompt: str, history: Sequence[tuple[str, str]]) -> str:
        messages = [{"role": "system", "content": system_prompt}]
        messages.extend({"role": role, "content": content} for role, content in history)
        payload = {"model": self._model, "messages": messages, "stream": False}
        try:
            response = self._transport(
                self._url,
                json=payload,
                headers=self._headers,
                timeout=self._timeout_seconds,
            )
            response.raise_for_status()
            content = response.json()["choices"][0]["message"]["content"]
        except (requests.RequestException, ValueError, KeyError, IndexError, TypeError) as error:
            logger.exception("NIM request failed: %s", error)
            raise ModelError("LLM_ERROR", "Le modèle NVIDIA NIM n'a pas pu répondre") from error
        if not isinstance(content, str) or not content.strip():
            logger.error("NIM returned empty/invalid content")
            raise ModelError("LLM_ERROR", "Le modèle NVIDIA NIM a renvoyé une réponse vide")
        return content.strip()
