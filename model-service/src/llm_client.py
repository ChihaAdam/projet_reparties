import logging
from collections.abc import Sequence

from openai import OpenAI
from openai import OpenAIError

from .errors import ModelError

logger = logging.getLogger(__name__)


class NvidiaNimClient:
    def __init__(
        self,
        api_key: str,
        model: str,
        base_url: str,
        timeout_seconds: float,
        client: OpenAI | None = None,
    ) -> None:
        self._model = model
        self._client = client or OpenAI(
            api_key=api_key,
            base_url=base_url,
            timeout=timeout_seconds,
        )

    def complete(self, system_prompt: str, history: Sequence[tuple[str, str]]) -> str:
        messages = [{"role": "system", "content": system_prompt}]
        messages.extend({"role": role, "content": content} for role, content in history)
        try:
            response = self._client.chat.completions.create(
                model=self._model,
                messages=messages,
                stream=False,
            )
            content = response.choices[0].message.content
        except (OpenAIError, AttributeError, IndexError, KeyError, TypeError) as error:
            logger.exception("NIM request failed: %s", error)
            raise ModelError("LLM_ERROR", "Le modèle NVIDIA NIM n'a pas pu répondre") from error
        if not isinstance(content, str) or not content.strip():
            logger.error("NIM returned empty/invalid content")
            raise ModelError("LLM_ERROR", "Le modèle NVIDIA NIM a renvoyé une réponse vide")
        return content.strip()
