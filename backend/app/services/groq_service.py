from dataclasses import dataclass

import httpx

from backend.app.core.config import settings


@dataclass(frozen=True)
class GroqChatMessage:
    role: str
    content: str


class GroqClient:
    def __init__(self, api_key: str, model: str) -> None:
        self._api_key = api_key
        self._model = model
        self._base_url = "https://api.groq.com/openai/v1"

    async def chat_completion(self, messages: list[GroqChatMessage], json_mode: bool = False) -> str:
        payload: dict = {
            "model": self._model,
            "messages": [message.__dict__ for message in messages],
            "temperature": 0.1,
        }
        if json_mode:
            payload["response_format"] = {"type": "json_object"}
        async with httpx.AsyncClient(timeout=60) as client:
            response = await client.post(
                f"{self._base_url}/chat/completions",
                headers={"Authorization": f"Bearer {self._api_key}"},
                json=payload,
            )
            response.raise_for_status()
            data = response.json()
            return str(data["choices"][0]["message"]["content"])


def get_groq_client() -> GroqClient:
    if not settings.groq_api_key:
        raise RuntimeError("Groq is not configured. Set GROQ_API_KEY.")

    return GroqClient(api_key=settings.groq_api_key, model=settings.groq_model)
